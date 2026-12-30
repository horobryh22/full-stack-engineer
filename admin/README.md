# Админка бота

Веб-приложение для владельца бота: список диалогов и сообщения, только просмотр. Требования: [`docs/specs/06-admin-chat-history.md`](../docs/specs/06-admin-chat-history.md).

Данные отдаёт функция `admin-api` из [`supabase/`](../supabase/README.md). Входа по паролю пока нет: переписку видит любой, кто знает адрес.

## Локальный запуск

Нужен Node.js 22.12 или новее (до 25). Команды запускаются из папки `admin/`.

```bash
cp .env.example .env   # один раз, затем вписать VITE_ADMIN_API_URL (адрес локального стека есть в комментарии)
npm install
npm run dev
```

Бэкенд запускается отдельно, из корня репозитория: `deno task sb:start`, затем `deno task sb:serve`. Если уже работает `deno task dev:start`, больше ничего не нужно.

| Команда | Что делает |
|---|---|
| `npm run dev` | Dev-сервер с hot reload |
| `npm run check` | Проверка типов и линтер; запускать перед коммитом |
| `npm run build` | Сборка в `dist/` |
| `npm run preview` | Локальный просмотр сборки |

## Деплой

Render, Static Site, подключённый к этому репозиторию:

| Настройка | Значение |
|---|---|
| Root Directory | `admin` |
| Build Command | `npm ci && npm run build` |
| Publish Directory | `dist` |
| `VITE_ADMIN_API_URL` | `https://rmqdjtbpgplxettvslbu.supabase.co/functions/v1/admin-api` |

Render пересобирает админку, только если изменились файлы в `admin/`. Адрес бэкенда подставляется при сборке: после его смены нужен новый деплой.
