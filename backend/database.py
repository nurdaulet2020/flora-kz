import os
import secrets
import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).parent / "static" / "db" / "plants.db"


def get_connection():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH, timeout=30, isolation_level=None)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")       # параллельные биологи не блокируют друг друга
    conn.execute("PRAGMA foreign_keys=ON")
    return conn


def init_db():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        CREATE TABLE IF NOT EXISTS observations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            client_uuid TEXT UNIQUE NOT NULL,     -- идемпотентность: повторная отправка не создаёт дубль
            photo_filename TEXT NOT NULL,
            photo_sha256 TEXT,                    -- защита от одинаковых снимков
            latitude REAL,
            longitude REAL,
            location_name TEXT,
            user_email TEXT,
            captured_at TEXT NOT NULL,
            uploaded_at TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'pending',  -- pending | assigned | reviewed | skipped
            model_predictions TEXT,
            assigned_to TEXT,                     -- арбитраж: кому выдан снимок
            lease_token TEXT,                     -- одноразовый токен владения
            lease_expires_at TEXT,                -- аренда истекает — снимок вернётся в очередь
            reviewed_species TEXT,
            reviewer_name TEXT,
            reviewed_at TEXT
        )
    """)
    cur.execute("CREATE INDEX IF NOT EXISTS idx_status ON observations(status)")
    cur.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_sha ON observations(photo_sha256)")

    # Доступ к панели биолога: персональный токен + роль.
    cur.execute("""
        CREATE TABLE IF NOT EXISTS reviewers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            token TEXT UNIQUE NOT NULL,
            role TEXT NOT NULL DEFAULT 'biologist',  -- biologist | admin
            active INTEGER NOT NULL DEFAULT 1,
            created_at TEXT NOT NULL DEFAULT (datetime('now'))
        )
    """)
    conn.commit()

    # Первый запуск: создаём администратора. Токен берём из ADMIN_TOKEN или генерируем.
    has_admin = cur.execute("SELECT COUNT(*) c FROM reviewers WHERE role='admin'").fetchone()["c"]
    if not has_admin:
        token = os.getenv("ADMIN_TOKEN") or secrets.token_urlsafe(24)
        cur.execute(
            "INSERT INTO reviewers (name, token, role) VALUES (?,?,'admin')",
            (os.getenv("ADMIN_NAME", "Администратор"), token),
        )
        conn.commit()
        print("\n" + "=" * 60)
        print("  ТОКЕН АДМИНИСТРАТОРА (введите его в панели биолога):")
        print(f"  {token}")
        print("  Он показывается один раз. Сохраните его.")
        print("=" * 60 + "\n")

    conn.close()
