# Telegram-бот

Отвечает на команды:

- `/start` — приветствие с примерами команд
- `/convert <сумма> <из валюты> <в валюту>` — конвертация по курсу Frankfurter
- `/weather <город>` — текущая погода в городе (WeatherAPI.com)
- `/joke [категория]` — случайная шутка, при желании из выбранной категории (JokeAPI)
- `/dog` — случайное фото собаки (Dog CEO)

На любое другое сообщение бот предлагает выбрать команду.

Код бота — Supabase Edge Function в `supabase/functions/bot/`, запуск, деплой и регистрация вебхука описаны в `supabase/functions/bot/AGENTS.md`. C4-диаграммы — в `docs/c4/`.

## Диалог с ботом

![Диалог с ботом: /start, /weather и /convert](docs/screenshots/dialog.png)
