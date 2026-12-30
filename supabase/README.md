# Telegram-бот

Отвечает на команды:

- `/start` — приветствие с примерами команд
- `/convert <сумма> <из валюты> <в валюту>` — конвертация по курсу Frankfurter
- `/weather <город>` — текущая погода в городе (WeatherAPI.com)
- `/joke [категория]` — случайная шутка, при желании из выбранной категории (JokeAPI)
- `/dog` — случайное фото собаки (Dog CEO)

На любое другое сообщение бот предлагает выбрать команду.

Код бота — в `supabase/`: точка входа Supabase Edge Function `supabase/functions/bot/`, функция админки `supabase/functions/admin-api/` (контракт: `docs/api/admin-api/`), код приложения `supabase/src/`, скрипты `supabase/scripts/`. Подробности об архитектуре и правилах — в [`AGENTS.md`](AGENTS.md), C4-диаграммы — в [`docs/c4/`](../docs/c4/).

Пути в этом файле указаны от корня репозитория.

## Диалог с ботом

![Диалог с ботом: /start, /weather и /convert](../docs/screenshots/dialog.png)

## Что нужно

- [Docker](https://www.docker.com/) — для локального стека Supabase
- [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started)
- [Deno](https://docs.deno.com/runtime/getting_started/installation/) 2
- [ngrok](https://ngrok.com/download) — туннель, через который Telegram достаёт до локального бота; нужен бесплатный аккаунт
- Отдельный dev-бот в [@BotFather](https://t.me/BotFather), чтобы не трогать прод

## Настройка (один раз)

1. Скопировать `supabase/functions/.env.example` в `supabase/functions/.env` и заполнить: токен dev-бота, `TELEGRAM_WEBHOOK_SECRET` (`openssl rand -hex 32`), ключ [WeatherAPI.com](https://www.weatherapi.com).
2. Поставить ngrok (`brew install --cask ngrok`), [зарегистрироваться](https://dashboard.ngrok.com/signup) и сохранить [токен](https://dashboard.ngrok.com/get-started/your-authtoken): `ngrok config add-authtoken <токен>`. Токен хранится в настройках ngrok, не в проекте.
3. Для деплоя: `supabase login` и `supabase link --project-ref rmqdjtbpgplxettvslbu`.

## Локальный запуск

Из корня репозитория:

```bash
deno task dev:start
```

Команда поднимает стек Supabase, запускает функцию с hot reload, открывает туннель ngrok и регистрирует на нём вебхук dev-бота. Когда в консоли появится `Ready`, можно писать боту. Обычно это занимает меньше минуты.

`Ctrl+C` останавливает функцию и туннель, стек остаётся работать, чтобы следующий запуск был быстрым. Остановить всё, в том числе из другого терминала: `deno task dev:stop`.

## Команды

Все команды — из корня репозитория.

| Команда | Что делает |
|---|---|
| `deno task dev:start` | Полный локальный запуск: стек, функция, туннель, вебхук |
| `deno task dev:stop` | Останавливает `dev:start` (или отдельно запущенный туннель) и стек |
| `deno task sb:start` / `sb:stop` | Только стек Supabase: db, kong, edge-runtime и studio, без ненужных боту сервисов |
| `deno task sb:reset` | Пересоздаёт локальную базу по миграциям на работающем стеке; запускать после новой или изменённой миграции. Локальные данные удаляются |
| `deno task sb:types` | Обновляет типы таблиц (`supabase/src/adapters/supabase/database.types.ts`) по локальной базе; запускать после `sb:reset` с новой или изменённой миграцией |
| `deno task sb:serve` | Функции с hot reload, без туннеля и вебхука |
| `deno task sb:serve:debug` | То же с отладчиком на порту 8083 (Chrome DevTools, WebStorm) |
| `deno task tunnel` / `tunnel:stop` | Только туннель ngrok; адрес постоянный, свой у каждого аккаунта |
| `deno task register` | Регистрирует вебхук и меню dev-бота: `WEBHOOK_URL=https://<домен>.ngrok-free.dev/functions/v1 deno task register` |
| `deno task check` | Проверка типов и линтер; запускать перед коммитом |

## Деплой

```bash
supabase secrets set --env-file supabase/functions/.env.production.local  # при смене секретов
supabase db push --remote  # при новой миграции, до деплоя функций; без --remote применится к локальной базе
supabase functions deploy bot
supabase functions deploy admin-api
supabase functions deploy health
```

Проверка, что сервис работает: `curl https://rmqdjtbpgplxettvslbu.supabase.co/functions/v1/health` отвечает `{"status":"ok"}`.

Адрес функции при деплое не меняется, поэтому вебхук перерегистрировать не нужно. Регистрация нужна только при смене токена, секрета или меню команд: `WEBHOOK_URL=https://rmqdjtbpgplxettvslbu.supabase.co/functions/v1 deno task register:prod`. Откат — `supabase functions deploy bot` с предыдущего коммита.
