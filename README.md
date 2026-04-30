# CityPulse — Гид по городским событиям

Веб-приложение для поиска, фильтрации и покупки билетов на городские события: концерты, выставки, лекции, фестивали.

## Стек

- **Фронтенд:** React 18, Vite, Tailwind CSS, SCSS, Axios
- **Бэкенд:** Node.js, Express, SQLite
- **Аутентификация:** JWT (access + refresh), HttpOnly cookies
- **Безопасность:** helmet, hpp, express-rate-limit, express-validator, bcryptjs

## Запуск

```bash
# Сервер (порт 5000)
cd server
npm install
node db/seed.js
node index.js

# Клиент (порт 5173) — в другом терминале
cd client
npm install
npm run dev
```

Открыть: http://localhost:5173

Демо-аккаунт: `demo@citypulse.ru` / `demo1234`
