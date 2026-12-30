# full-stack-engineer

Telegram-бот с журналом переписки и админка, в которой владелец бота читает эту переписку.

| Папка | Что это | Как запустить и выложить |
|---|---|---|
| `supabase/` | Telegram-бот и бэкенд админки: Supabase Edge Functions и база данных | [supabase/README.md](supabase/README.md) |
| `admin/` | Админка: статическое веб-приложение на React | [admin/README.md](admin/README.md) |
| `docs/` | Общая документация: требования (`specs/`), контракт API (`api/`), сценарии (`use-cases/`), C4-диаграммы (`c4/`) | |

Приложения связаны только через HTTP: админка обращается к функции `admin-api` по контракту `docs/api/admin-api/`.
