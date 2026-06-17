# Этап 2 — Внутренняя CRM для дизайнеров

Что добавлено поверх MVP:

**Бэкенд (`backend/src/crm/`)**
- `models.js` — таблицы `designers`, `clients`, `orders_crm` (Канбан-статусы).
- `auth.js` — JWT-авторизация дизайнеров.
- `controllers.js` + `routes.js` — API:
  - `POST /api/crm/auth/login` — вход дизайнера.
  - `GET  /api/crm/orders` — доска: **только свои** заказы, по колонкам.
  - `PATCH /api/crm/orders/:id/status` — перенос между колонками (только свои).
  - `GET  /api/crm/clients` — мои клиенты.
  - `PATCH /api/crm/clients/:id/discount` — персональная скидка (задел Этапа 3).
  - `POST /api/crm/orders` — **приём заявки от Telegram-бота** (точка интеграции с Этапом 1).
- `seed.js` — тестовые дизайнеры/клиенты/заказы.

**Фронтенд (`frontend/src/views/crm/`)**
- `/crm/login` — экран входа.
- `/crm` — Канбан-доска (drag-and-drop + кнопки ←/→, автообновление каждые 7 сек).
- `/crm/clients` — «Мои клиенты» + поле скидки.

**База данных**
- `config/database.js` подключается к **PostgreSQL** (если задан `DATABASE_URL`) или к локальному **SQLite** (если не задан).
- `database/crm_schema.sql` — каноническая схема для Postgres.

---

## Запуск ЛОКАЛЬНО (быстрый тест, SQLite)

```bash
# 1. Бэкенд
cd backend
npm install
npm run seed:crm      # создаёт тестовые данные
npm start             # сервер на http://localhost:3000

# 2. Фронтенд (в другом терминале)
cd frontend
npm install
npm run dev           # откроется http://localhost:5173
```

Откройте `http://localhost:5173/crm/login`, войдите как **aigerim / 12345678**.

---

## Запуск с облачной базой (всегда онлайн)

1. Создайте бесплатную БД на **Neon** (https://neon.tech) → скопируйте Connection String.
2. В `backend/.env` пропишите:
   ```
   DATABASE_URL=postgresql://...   # из Neon
   JWT_SECRET=любая-длинная-строка
   ```
3. `npm run seed:crm` → `npm start`. Теперь данные живут в облаке.

---

## Деплой на бесплатные платформы

- **БД** → Neon (free).
- **Бэкенд** → Render (free): репозиторий + `render.yaml`, вставить `DATABASE_URL`.
- **Фронтенд** → Netlify/Vercel (free): билд `npm run build`, переменная `VITE_API_BASE` = URL бэкенда с Render.

Подробные шаги — в ответе ассистента / README деплоя.

---

## Связь с Этапом 1 (бот)

Бот после опроса клиента шлёт POST на `/api/crm/orders`:
```json
{
  "designer_code": "aigerim",
  "client": { "full_name": "Иван", "phone": "+7700...", "telegram_id": "12345" },
  "title": "Покраска квартиры",
  "details": "тёплый бежевый",
  "reference_url": "https://..."
}
```
`designer_code` бот берёт из deep-link `t.me/ВашБот?start=aigerim`.
Заказ сразу появляется в колонке «Новые» у нужного дизайнера.
