"""
Flora KZ API — сбор сырых фото и арбитражная выдача их биологам.
Запуск:  pip install -r requirements.txt  &&  uvicorn main:app --reload --port 8000
"""
import hashlib
import json
import secrets
import shutil
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path

from fastapi import Depends, FastAPI, File, Form, Header, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from database import get_connection, init_db
from model_service import model_is_ready, predict

BASE_DIR = Path(__file__).parent
UPLOAD_DIR = BASE_DIR / "static" / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

LEASE_MINUTES = 15          # столько снимок закреплён за биологом
MAX_BATCH = 200             # лимит фото в одной пачке от фотографа

app = FastAPI(title="Flora KZ API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")


@app.on_event("startup")
def startup():
    init_db()


def now() -> str:
    return datetime.now(timezone.utc).isoformat()


# ---------------------------------------------------------------- авторизация
def current_reviewer(x_reviewer_token: str | None = Header(default=None)):
    """Панель биолога доступна только по персональному токену из таблицы reviewers."""
    if not x_reviewer_token:
        raise HTTPException(401, "Требуется токен биолога")
    conn = get_connection()
    row = conn.execute(
        "SELECT id, name, role, active FROM reviewers WHERE token = ?", (x_reviewer_token,)
    ).fetchone()
    conn.close()
    if row is None:
        raise HTTPException(401, "Неизвестный токен")
    if not row["active"]:
        raise HTTPException(403, "Доступ отключён")
    return dict(row)


def require_admin(reviewer: dict = Depends(current_reviewer)):
    if reviewer["role"] != "admin":
        raise HTTPException(403, "Нужны права администратора")
    return reviewer


@app.get("/api/auth/me")
def auth_me(reviewer: dict = Depends(current_reviewer)):
    return {"name": reviewer["name"], "role": reviewer["role"]}


class ReviewerIn(BaseModel):
    name: str
    role: str = "biologist"


@app.post("/api/reviewers")
def create_reviewer(body: ReviewerIn, _: dict = Depends(require_admin)):
    """Администратор заводит биолога и получает его токен (показывается один раз)."""
    if body.role not in ("biologist", "admin"):
        raise HTTPException(422, "Неизвестная роль")
    token = secrets.token_urlsafe(24)
    conn = get_connection()
    conn.execute(
        "INSERT INTO reviewers (name, token, role) VALUES (?,?,?)",
        (body.name.strip()[:80], token, body.role),
    )
    conn.commit()
    conn.close()
    return {"name": body.name.strip()[:80], "role": body.role, "token": token}


@app.get("/api/reviewers")
def list_reviewers(_: dict = Depends(require_admin)):
    conn = get_connection()
    rows = conn.execute("SELECT id, name, role, active, created_at FROM reviewers").fetchall()
    conn.close()
    return {"items": [dict(r) for r in rows]}


@app.post("/api/reviewers/{reviewer_id}/disable")
def disable_reviewer(reviewer_id: int, _: dict = Depends(require_admin)):
    conn = get_connection()
    conn.execute("UPDATE reviewers SET active = 0 WHERE id = ?", (reviewer_id,))
    conn.commit()
    conn.close()
    return {"ok": True}


# ------------------------------------------------------------------- публично
@app.get("/api/model-status")
def model_status():
    return {"ready": model_is_ready()}


@app.post("/api/classify")
async def classify(photo: UploadFile = File(...)):
    """Разовый вопрос модели — ничего не пишем в базу."""
    tmp = UPLOAD_DIR / f"_tmp_{uuid.uuid4().hex}.jpg"
    with tmp.open("wb") as f:
        shutil.copyfileobj(photo.file, f)
    try:
        preds = predict(tmp)
    finally:
        tmp.unlink(missing_ok=True)
    return {"ready": model_is_ready(), "predictions": preds}


@app.post("/api/observations")
async def create_observation(
    request: Request,
    photo: UploadFile = File(...),
    client_uuid: str = Form(...),
    captured_at: str = Form(...),
    latitude: float | None = Form(None),
    longitude: float | None = Form(None),
    location_name: str = Form(""),
    user_email: str = Form(""),
):
    """
    Приём одного снимка из офлайн-очереди приложения.
    Дубли отсекаются дважды: по client_uuid и по sha256 самого файла.
    """
    data = await photo.read()
    if len(data) > 15 * 1024 * 1024:
        raise HTTPException(413, "Файл больше 15 МБ")
    sha = hashlib.sha256(data).hexdigest()

    conn = get_connection()
    cur = conn.cursor()
    row = cur.execute(
        "SELECT id FROM observations WHERE client_uuid = ? OR photo_sha256 = ?",
        (client_uuid, sha),
    ).fetchone()
    if row:
        conn.close()
        raise HTTPException(409, "Уже загружено")  # фронт считает это успехом

    filename = f"{sha[:16]}_{uuid.uuid4().hex[:8]}.jpg"
    (UPLOAD_DIR / filename).write_bytes(data)

    preds = predict(UPLOAD_DIR / filename) if model_is_ready() else []

    cur.execute(
        """INSERT INTO observations
           (client_uuid, photo_filename, photo_sha256, latitude, longitude, location_name,
            user_email, captured_at, uploaded_at, status, model_predictions)
           VALUES (?,?,?,?,?,?,?,?,?,'pending',?)""",
        (client_uuid, filename, sha, latitude, longitude, location_name, user_email,
         captured_at, now(), json.dumps(preds, ensure_ascii=False)),
    )
    conn.commit()
    conn.close()
    return {"ok": True, "predictions": preds}


# ------------------------------------------------------- панель биолога (auth)
@app.get("/api/stats")
def stats(_: dict = Depends(current_reviewer)):
    conn = get_connection()
    total = conn.execute("SELECT COUNT(*) c FROM observations").fetchone()["c"]
    reviewed = conn.execute("SELECT COUNT(*) c FROM observations WHERE status='reviewed'").fetchone()["c"]
    conn.close()
    return {"total": total, "reviewed": reviewed, "pending": total - reviewed}


@app.get("/api/review/next")
def next_task(request: Request, reviewer: dict = Depends(current_reviewer)):
    """
    Арбитраж: в одной транзакции берём свободный снимок и сразу закрепляем
    его за биологом на LEASE_MINUTES. Два биолога один и тот же кадр не получат;
    если кто-то закрыл вкладку — аренда истечёт и снимок вернётся в очередь.
    """
    conn = get_connection()
    cur = conn.cursor()
    token = uuid.uuid4().hex
    expires = (datetime.now(timezone.utc) + timedelta(minutes=LEASE_MINUTES)).isoformat()

    cur.execute("BEGIN IMMEDIATE")
    row = cur.execute(
        """SELECT * FROM observations
           WHERE status = 'pending'
              OR (status = 'assigned' AND lease_expires_at < ?)
           ORDER BY uploaded_at LIMIT 1""",
        (now(),),
    ).fetchone()

    if row is None:
        conn.execute("COMMIT")
        conn.close()
        return Response(status_code=204)

    cur.execute(
        """UPDATE observations
           SET status='assigned', assigned_to=?, lease_token=?, lease_expires_at=?
           WHERE id=? AND (status='pending' OR lease_expires_at < ?)""",
        (reviewer["name"], token, expires, row["id"], now()),
    )
    if cur.rowcount == 0:                 # кто-то опередил на миллисекунду
        conn.execute("COMMIT")
        conn.close()
        raise HTTPException(409, "Снимок только что забрали, повторите")
    conn.execute("COMMIT")
    conn.close()

    base = str(request.base_url).rstrip("/")
    return {
        "id": row["id"],
        "photo_url": f"{base}/static/uploads/{row['photo_filename']}",
        "location_name": row["location_name"],
        "captured_at": row["captured_at"],
        "latitude": row["latitude"],
        "longitude": row["longitude"],
        "predictions": json.loads(row["model_predictions"] or "[]"),
        "lease_token": token,
    }


class ReviewIn(BaseModel):
    lease_token: str
    species: str | None = None
    action: str = "submit"          # submit | skip


@app.post("/api/review/{obs_id}")
def submit_review(obs_id: int, body: ReviewIn, reviewer: dict = Depends(current_reviewer)):
    """Записать разметку может только владелец действующей аренды."""
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("BEGIN IMMEDIATE")
    row = cur.execute("SELECT * FROM observations WHERE id=?", (obs_id,)).fetchone()
    if row is None or row["lease_token"] != body.lease_token:
        conn.execute("COMMIT"); conn.close()
        raise HTTPException(403, "Аренда снимка недействительна")
    if row["status"] == "reviewed":
        conn.execute("COMMIT"); conn.close()
        return {"ok": True, "already": True}

    if body.action == "skip":
        cur.execute(
            "UPDATE observations SET status='pending', assigned_to=NULL, lease_token=NULL, lease_expires_at=NULL WHERE id=?",
            (obs_id,),
        )
    else:
        species = (body.species or "").strip()
        if not species:
            conn.execute("COMMIT"); conn.close()
            raise HTTPException(422, "Не указан вид")
        cur.execute(
            """UPDATE observations
               SET status='reviewed', reviewed_species=?, reviewer_name=?, reviewed_at=?,
                   lease_token=NULL, lease_expires_at=NULL
               WHERE id=?""",
            (species, reviewer["name"], now(), obs_id),
        )
    conn.execute("COMMIT")
    conn.close()
    return {"ok": True}


@app.get("/api/export")
def export_dataset(_: dict = Depends(require_admin)):
    """Готовый размеченный датасет — файл + вид, для дообучения модели."""
    conn = get_connection()
    rows = conn.execute(
        "SELECT photo_filename, reviewed_species, latitude, longitude, reviewed_at FROM observations WHERE status='reviewed'"
    ).fetchall()
    conn.close()
    return {"count": len(rows), "items": [dict(r) for r in rows]}
