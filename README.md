# CityPulse — городской гид по событиям

CityPulse — это полнофункциональное SPA-проект для поиска, фильтрации, просмотра и покупки билетов на городские мероприятия: концерты, выставки, лекции и фестивали.

## Что внутри

- Поиск и фильтрация событий
- Просмотр детальной страницы события
- Работа с избранным и билетами
- Авторизация и демо-пользователь
- Простая собственная база данных на SQLite
- API на Express + полноценный frontend на React

## Технологии

- **Frontend:** React 18, Vite, Tailwind CSS, SCSS, Axios
- **Backend:** Node.js, Express, SQLite
- **Безопасность:** helmet, hpp, express-rate-limit, express-validator, bcryptjs
- **Компрессия:** gzip и brotli для продакшн-сборки

## Структура проекта

- `/server` — backend с API, базой данных и логикой seed
- `/client` — React SPA на Vite
- `/server/db` — SQLite-схема и seed-скрипт
- `/server/routes` — маршруты `auth`, `events`, `favorites`, `profile`, `tickets`
- `/client/src` — компоненты, страницы, контекст и стили

## Быстрый старт

1. Открой терминал в корне репозитория:

```powershell
cd "C:\Users\Administrator\Downloads\citypulse (1)\citypulse1"
```

2. Установи зависимости для сервера:

```powershell
cd server
npm install
```

3. Подготовь базу данных и заполни демоданными:

```powershell
node db/seed.js
```

4. Запусти backend:

```powershell
node index.js
```

5. В новом терминале запусти frontend:

```powershell
cd "C:\Users\Administrator\Downloads\citypulse (1)\citypulse1\client"
npm install
npm run dev
```

6. Открой приложение:

```text
http://localhost:5173
```

## Демо-пользователь

- Email: `demo@citypulse.ru`
- Пароль: `demo1234`

## Команды

- `cd server && npm install` — установить зависимости сервера
- `node db/seed.js` — очистить и заполнить SQLite демоданными
- `node index.js` — запустить backend
- `cd client && npm install` — установить зависимости frontend
- `npm run dev` — запустить Vite dev-сервер
- `npm run build` — собрать production-версию фронтенда

## Полезные заметки

- API слушает на `http://localhost:5000`
- Frontend проксирует `/api` и `/images` на backend
- Если у тебя Windows и пути содержат пробелы, используй кавычки при `cd`
- После правки `vite.config.js` приложение должно запускаться без ошибок `react`/`react-dom`

## Возможные улучшения

- добавление авторизации через социальные сети
- динамическая фильтрация по городу и дате
- онлайн-оплата билетов
- unit / e2e тесты для frontend и backend
