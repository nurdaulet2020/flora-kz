# Flora KZ — backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Модель: положите `model.pt` в `backend/ml/` (см. `ml/README.md`) — перезапуск не требуется при первом обращении.

Во фронтенде откройте страницу **Настройки** и укажите адрес API (по умолчанию `http://localhost:8000`).

## Что защищает базу
- `client_uuid UNIQUE` — повторная отправка из офлайн-очереди не создаёт дубль.
- `photo_sha256 UNIQUE` — один и тот же кадр не попадёт в датасет дважды.
- Арбитраж выдачи: `BEGIN IMMEDIATE` + аренда (`lease_token`, 15 мин) — двум биологам один снимок не достанется, а брошенные снимки возвращаются в очередь.
- Запись разметки принимается только с действующим `lease_token`.
