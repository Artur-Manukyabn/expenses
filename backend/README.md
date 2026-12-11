# ECommeer API

Node.js ESM + Express API. Запуск из этой папки: `cp .env.example .env`, `npm install`, `npm run dev`. Сервер по умолчанию слушает порт 4000; файл данных — `src/data/db.json`.

Операции хранятся в `users[].transactions`; API: `GET/POST /api/users/:id/transactions`. При первой миграции прежние накопленные суммы расходов переносятся на текущую дату. Настройки пользователя включают `monthlyBudget`, `dailyBudget` и `currency`.
