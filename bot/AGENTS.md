# Telegram echo bot

Node.js (ESM, no build step) with [Hono](https://hono.dev) on `@hono/node-server` for the webhook HTTP server. Run: `npm start`; `npm run dev` restarts on file changes (`node --watch`). Env vars are listed in `.env.example` (copy it to `.env`): `TELEGRAM_BOT_TOKEN`, `WEBHOOK_URL` (public HTTPS base URL, e.g. a cloudflared tunnel to the local port), `TELEGRAM_WEBHOOK_SECRET` (generate once: `openssl rand -hex 32`), optional `PORT` (default 3000). On start the bot calls `setWebhook` with `${WEBHOOK_URL}/webhook/telegram` and the secret; requests without the matching `X-Telegram-Bot-Api-Secret-Token` header get 401.

## Architecture: simplified Clean Architecture

We follow separation of concerns with Clean Architecture naming, cut down to three layers. Keep this approach when adding features.

| Folder | Layer | Responsibility |
|---|---|---|
| `presentation/` | Presentation | Entry from the outside world: receiving Telegram updates (Hono webhook route group, exported as a Hono app), parsing and filtering them, mapping to plain input (`{ chatId, text }`), calling application |
| `application/` | Application | Use cases: what the bot does in response to input. Knows nothing about Telegram's update format |
| `adapters/` | Adapters | Talking to external systems: Telegram HTTP API (`telegram.js`), Open-Meteo weather and geocoding API (`open-meteo.js`, no key needed), Frankfurter currency rates API (`frankfurter.js`, no key needed), request/response formats. Provider codes are mapped to provider-neutral values here (WMO weather code `3` -> `overcast`); user-facing text in Russian is built in application, never in adapters |

`index.js` is the composition root, not a layer: it creates the root Hono app, mounts each presentation module's sub-app at its prefix (`app.route('/webhook', webhook)`), starts the HTTP server (`serve` from `@hono/node-server`) and runs startup actions (`setWebhook` via the adapter, `commandsUseCase.register()` to publish the bot's command menu via `setMyCommands`). The command catalogue (name, description) lives only in `application/commands-use-case.js`; a new command is an entry there plus a method (in its own use case module when it is a separate feature, e.g. `weatherUseCase.current` for `/weather <city>`), routed by name in presentation, which also splits off the command argument. It may import from any layer. Each presentation module is one route group: it exports its own Hono app under the file's name, with no wrapper object (`export const webhook = new Hono()`), and declares routes relative to its prefix. It never starts the server or knows its prefix, so routes can be tested with `webhook.request()` without a port or network. A new route group gets its own file in `presentation/` and one `.route()` line in `index.js`; new routes of an existing group go into its app. `env.js` is the single source of configuration, not a layer.

## Rules

- No classes. Each application and adapter module exports an object literal with methods, named after its file in camelCase (`application/weather-use-case.js` -> `export const weatherUseCase = { ... }`, `adapters/telegram.js` -> `telegram`), not after the layer: generic names like `application` or `adapter` would collide once a layer has several modules.
- Use case modules in `application/` carry the `-use-case` suffix in the file name and `UseCase` in the export (`commands-use-case.js` -> `commandsUseCase`), so call sites show at a glance that they invoke a use case.
- A use case that takes user input validates it in a separate `isValid` method (same input as the main method, returns a boolean); the main method calls it first and replies with a hint on `false`, so validation is not mixed with the logic. Checks that need an external call (unknown currency, city not found) are not input validation and stay in the main method.
- No dependency inversion and no dependency injection: modules import what they need directly.
- Allowed imports: presentation -> application, adapters; application -> adapters. Adapters import nothing from other layers. Application never imports presentation.
- Telegram-specific shapes (`update`, `message.chat.id`, `chat_id`) stay in presentation (incoming) or adapters (outgoing); application works with plain values.
- Environment variables: read `process.env` only in `env.js`. It validates them with a zod schema at startup, exits with a readable error if any is missing or invalid, and exports a frozen, typed `env` object. Presentation and adapters import `env` from `env.js`; application gets values as arguments, not from `env`.
- `.env` is loaded by Node itself (`--env-file-if-exists=.env` in npm scripts), not in code, so in production real environment variables are used and win over the file. `.env` is gitignored; `.env.example` is committed.
- New env var: add it to the schema in `env.js` and to `.env.example` (with a comment). Constants that are not environment-specific (webhook path, API base URL) stay as constants in the module that uses them.
- New feature: add a use case method to an application module, an adapter method if a new external call is needed, and wire it in presentation. A new external system gets its own file in `adapters/`.
- Keep it minimal: no extra layers (entities, gateways, controllers), no abstractions for one-off code.
