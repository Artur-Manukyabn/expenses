# ECommeer

Фронтенд: React 19 + Vite. Backend: Node.js (ESM) + Express, данные хранятся в JSON-файле `backend/src/data/db.json`.

## Запуск

В первом терминале запустите API:

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Сервер доступен на `http://localhost:4000`. Во втором терминале из корня проекта запустите фронтенд:

```bash
npm install
npm run dev
```

По умолчанию Vite использует `http://localhost:4000` для API. При необходимости задайте `VITE_API_URL` в корневом `.env`; разрешённый origin настраивается через `CLIENT_ORIGIN` в `backend/.env`.

## API

- `POST /api/auth/login`, `POST /api/auth/signup`, `GET /api/auth/me/:id`
- `GET/POST /api/users`, `GET/PUT/PATCH/DELETE /api/users/:id`
- `GET/POST /api/users/:id/expenses` и `PUT/PATCH/DELETE /api/users/:id/expenses/:itemId`
- `GET/POST /api/users/:id/transactions` — журнал операций с датой, суммой и категорией
- Аналогичные CRUD маршруты для `/projects`

Для существующих пользователей backend при первом запуске переносит накопленные `currentAmount` в операции, датированные текущим днём. Новые расходы и пополнения дальше записываются в `transactions` отдельно от бюджетных записей.

Пароль хранится в JSON как в исходных данных, но API никогда не возвращает поле `password`. Изменения сохраняются атомарной заменой файла.
