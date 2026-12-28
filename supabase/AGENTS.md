# Telegram assistant bot (Supabase Edge Functions): `supabase/`

One Supabase project for the repo (linked with `supabase link`, settings in `config.jsonc`) with two Edge Functions: `bot` and `health`. Repo-wide rules (docs layout, diagrams, shared root files): root `AGENTS.md`.

`health` (`functions/health/index.ts`) is a public liveness check: `verify_jwt: false`, answers every request with 200 and `{"status":"ok"}`, imports nothing, reads no secrets and calls no other service, so it shows the platform runs our code even when the bot's secrets are broken. URL: `https://<project-ref>.supabase.co/functions/v1/health`.

The bot is the [Supabase Edge Function](https://supabase.com/docs/guides/functions) `bot`: TypeScript (strict, run by Deno as is, no build step) on the Supabase Edge Runtime (Deno 2), with no web framework: a `fetch` handler (`export default { fetch }`) on web standard `Request`/`Response`. Public URL: `https://<project-ref>.supabase.co/functions/v1/bot/webhook/telegram`; requests without the matching `X-Telegram-Bot-Api-Secret-Token` header get 401. Paths in this file are relative to `supabase/` unless they start with `supabase/`.

## Layout

```
supabase/
├── config.jsonc            functions.bot and functions.health: verify_jwt false, import_map ../deno.json
├── functions/
│   ├── .env                secrets of the local dev bot (gitignored)
│   ├── .env.production.local  production secrets (gitignored)
│   ├── .env.example        committed template
│   ├── bot/index.ts        the bot function: entry point only (composition root)
│   └── health/index.ts     liveness check, no imports
├── src/                    application code, reusable by future functions
│   ├── env.ts
│   ├── presentation/
│   ├── application/
│   └── adapters/
├── migrations/             database schema, one SQL file per change (diagram: docs/c4/er-diagram.puml)
└── scripts/               not deployed
    ├── register.ts         one-off webhook and menu registration
    └── dev.ts              local run in one command (deno task dev:start)
```

The Deno config lives in the repo root, next to `supabase/`: `deno.json` (the only Deno config: imports (zod, @supabase/server, @supabase/supabase-js), lint, tasks check / sb:* / tunnel* / dev:start / dev:stop / register / register:prod), `deno.lock` and `.npmrc` (pins the public npm registry so the lock never points at a private one). Every `deno task` runs from the repo root.

The function folder holds only its entry point. Supabase documents `functions/_shared/` for shared code and a `deno.json` per function; we deviate on purpose (the user's choice, so `functions/` holds only entry points):
- Shared code lives in `src/`. The CLI walks static imports from the entrypoint and bundles any file inside the repo; this is not described in the Supabase docs. Checked with `supabase functions serve` (CLI 3.6.0, including hot reload of `src/` edits); `supabase functions deploy bot` with this layout works too (CLI 3.6.0, 2026-12-20). If a deploy ever misses a `src/` file, the fallback is moving `src/` to `functions/_shared/` (paths only, no code changes).
- One `deno.json` in the repo root, wired to the function by the documented `functions.bot.import_map: "../deno.json"` in `config.jsonc` (the path is relative to `supabase/`; without it deploy looks for `deno.json` next to the entrypoint). Deno finds the same file from every folder of the repo, so `src/`, `scripts/`, editors and tests resolve `zod` too. A new function gets the same `import_map` line. Checked with `supabase functions serve` and `supabase functions deploy` (CLI 3.6.0, 2026-12-20). The deploy prints "Specifying import_map through flags is no longer supported" but still uses the root `deno.json`; if a later CLI drops `import_map`, the fallback is moving the three files back to `supabase/` with `import_map: "./deno.json"`.
- Import only with static relative paths (no computed dynamic `import()`, the CLI would not find the file) and never import code from above `supabase/` (server-side bundling with `--use-api` rejects `..` outside the workdir).

## Develop, run, deploy

After every code change and before committing, run `deno task check` from the repo root (`deno check`, then `deno lint`, both over the whole `supabase/` folder, so new functions and modules are covered without editing the task). Editors must use the Deno language service, not the plain TypeScript one (which reports TS5097 on `.ts` imports and cannot resolve `zod`): in WebStorm enable Deno for the project, in VS Code the Deno extension; both pick up the root `deno.json`.

Secrets are listed in `functions/.env.example`: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET` (generate once: `openssl rand -hex 32`), `WEATHER_API_KEY` (key from weatherapi.com). Local values (a separate dev bot) live in `functions/.env`, production values in `functions/.env.production.local`. Production secrets are uploaded from the repo root with `supabase secrets set --env-file supabase/functions/.env.production.local` and apply without a redeploy. Supabase does not return secret values, so that file is the source of truth.

Local run (Docker required), from the repo root: `deno task dev:start` (`scripts/dev.ts`) runs the steps below in order, waits for the tunnel connection, registers the webhook on the new address and keeps serve and the tunnel in the foreground; Ctrl+C stops both, the stack keeps running; `deno task dev:stop` (from any terminal) stops `dev:start` or a tunnel started by hand with SIGINT (`tunnel:stop`), then the stack. Startup takes up to about a minute: a new trycloudflare.com host appears in DNS 15-60 s after the tunnel connects, resolvers cache a miss (Telegram's for minutes), and a failed `setWebhook` clears the current webhook. So the script calls `register` only after Google DNS-over-HTTPS resolves the host (`--allow-net=dns.google`), then retries a resolve failure twice. It only calls the tasks below, so change a step there, not in the script. The steps by hand, each long-running one in its own terminal:
1. `deno task sb:start` (local Supabase stack; `deno task sb:stop` to shut it down). It skips the containers the bot does not use; db cannot be skipped, and kong (gateway on 54321) and edge-runtime are required. Studio stays for logs, but without postgres-meta its table and SQL views do not work. On a running stack it changes nothing and exits 0: stop it first to apply another container set.
2. `deno task sb:serve` (hot reload, also for `src/`; serves every function, a name argument is ignored; restart it after editing `supabase/functions/.env` or restarting the stack). `deno task sb:serve:debug` is the same with `--inspect-mode run`: the bot runs as usual and a debugger (Chrome DevTools, WebStorm) attaches to the inspector on port 8083 (`edge_runtime.inspector_port` in `config.jsonc`).
3. `deno task tunnel` and copy the `https://*.trycloudflare.com` address (new on every tunnel start, but it survives a stack restart). The tunnel exposes the whole local API gateway, not only functions: stop it when done.
4. `WEBHOOK_URL=https://<tunnel>/functions/v1 deno task register` (again only after a new tunnel address).

Local database from scratch by `migrations/` (deletes all local data): `deno task sb:reset` (`supabase db reset`) recreates it on the running stack, use it after adding or editing a migration, since `sb:start` on an existing data volume does not apply new ones; then run `deno task sb:types`, which regenerates `src/adapters/database.types.ts` from the local database (never edit that file by hand); `dev:stop` keeps the data. If the stack itself is broken and does not start, run `supabase stop --no-backup` (deletes the data volumes too), then `dev:start`. Never pass `--remote` to `sb:reset`: it would wipe the linked production database.

Once per machine, from the repo root: `supabase login` and `supabase link --project-ref rmqdjtbpgplxettvslbu`.

Deploy, from the repo root: `supabase functions deploy bot` (or `health`; without a name every function in `config.jsonc` is deployed); there is no automatic deploy yet. A deploy does not change the URL, so it needs no re-registration. Rollback: check out the previous commit and deploy again. Every function must be listed in `config.jsonc` under `functions.<name>` with `verify_jwt` and `import_map: "../deno.json"`: Telegram and the health check send no Supabase JWT (the bot checks its own secret header), and a function missing there is not deployed by Supabase's GitHub integration. Functions use the default entrypoint `index.ts`, so `entrypoint` is not set. Secret names starting with `SUPABASE_` are reserved. Supabase recommends a few larger functions over one function per route, so bot routes stay inside `bot`; `health` is separate because it must not depend on the bot's code or secrets.

Webhook and command menu: Telegram stores the webhook URL, its secret and the command menu on its side, so they are set once by `scripts/register.ts`, not by the function. From the repo root: `deno task register` (dev bot, `functions/.env`) or `deno task register:prod` (`functions/.env.production.local`), with `WEBHOOK_URL` set to the functions base URL (`https://<project-ref>.supabase.co/functions/v1` or the tunnel). Run it again only when the URL, the token or secret, or the command catalogue changes. The secret in the file must match the function's secret, or every update gets 401. The function has no startup hook and must never call `setWebhook` or `setMyCommands` itself: a worker boots on every cold start. This matches the official Supabase Telegram example, which registers the webhook manually.

## Architecture: simplified Clean Architecture

We follow separation of concerns with Clean Architecture naming, cut down to three layers. Keep this approach when adding features.

| Folder | Layer | Responsibility |
|---|---|---|
| `src/presentation/` | Presentation | Entry from the outside world: receiving Telegram updates (the webhook handler `webhook(req)`, web standard `Request` -> `Response`), parsing and filtering them, mapping to plain input (`{ chatId, text }`), calling application. Also presenters (`src/presentation/presenters/`): how a reply looks to the user |
| `src/application/` | Application | Use cases: what the bot does in response to input. Knows nothing about Telegram's update format |
| `src/adapters/` | Adapters | Talking to external systems: Telegram HTTP API (`telegram.ts`), WeatherAPI.com current weather API (`weather-api.ts`, key in `WEATHER_API_KEY`), Frankfurter currency rates API (`frankfurter.ts`, no key needed), JokeAPI jokes (`joke-api.ts`, no key needed, always requested with `safe-mode`), Dog CEO random dog photo (`dog-api.ts`, no key needed), the bot's own database (`supabase.ts`, tables `chats` and `messages`, not called by use cases yet), request/response formats. `telegram.ts` also sends photos (`sendPhoto`). Provider codes are mapped to provider-neutral values here (WeatherAPI condition code `1009` -> `overcast`); user-facing text in Russian is built in presenters, never in adapters or application |

`functions/bot/index.ts` is the composition root, not a layer, and may import from any layer. It exports `{ fetch }`, which the Edge Runtime calls for every request (no framework: one route, routed by hand as in the Supabase guide on HTTP methods): a request whose `pathname` is not `WEBHOOK_PATH` gets 404, a non-POST gets 405, otherwise it is passed to `webhook(req)` from `src/presentation/webhook.ts`. Paths inside a function start with the function name, so `WEBHOOK_PATH` is `/bot/webhook/telegram`. It starts no server on import (no `Deno.serve`), so it can be imported and its `fetch` called in a test, but importing it loads `src/env.ts`, so the three secrets must be set first. `scripts/register.ts` takes `WEBHOOK_PATH` from `src/presentation/webhook.ts` too, so the route and the registered URL come from one source.

Database access goes only through `src/adapters/supabase.ts`. It takes the admin client (secret key, bypasses RLS) from `createAdminClient()` of `@supabase/server/core`, the same client that the documented `withSupabase({ auth: 'none' }, ...)` wrapper passes as `ctx.supabaseAdmin`. We skip the wrapper on purpose: adapters are imported directly, so `ctx` would have to be passed through every layer. The client is created on each call, not on import, so a missing key fails only the save and `scripts/register.ts` can import the module without the `SUPABASE_*` variables. The adapter's methods take table rows typed by the generated `database.types.ts` (column names as in the database) and throw on a database error; the caller decides what to do with it. `saveChat` takes a full row (`Tables<'chats'>`, not `TablesInsert`): the upsert leaves an omitted column unchanged, so a removed last name or username must come as `null`.

The command catalogue (name, description, usage) lives only in `src/presentation/presenters/commands-presenter.ts`; a new command is an entry there plus a method (in its own use case module when it is a separate feature, e.g. `weatherUseCase.current` for `/weather <city>`), routed by name in presentation, which also splits off the command argument.

Each presentation entry point is a plain handler `(req: Request) => Promise<Response>` exported under the file's name (`export async function webhook(req)`) together with its path constant; it uses only web standard `Request`/`Response`, so it can be tested by calling it with a `new Request(...)` without a port or network. Outside the Supabase runtime `EdgeRuntime` is absent, which is why the webhook guards it with `typeof EdgeRuntime !== 'undefined'`; its type is declared in `webhook.ts`, because the documented `jsr:@supabase/functions-js/edge-runtime.d.ts` does not expose its globals to `deno check` (Deno 2.9). A new entry point gets its own file in `src/presentation/` and one path check in `functions/bot/index.ts`; once there are several routes, revisit a router. `src/env.ts` is the single source of configuration, not a layer.

## Rules

- No classes. Each application and adapter module exports an object literal with methods, named after its file in camelCase (`application/weather-use-case.ts` -> `export const weatherUseCase = { ... }`, `adapters/telegram.ts` -> `telegram`), not after the layer: generic names like `application` or `adapter` would collide once a layer has several modules.
- Use case modules in `application/` carry the `-use-case` suffix in the file name and `UseCase` in the export (`commands-use-case.ts` -> `commandsUseCase`), so call sites show at a glance that they invoke a use case.
- A use case that takes user input validates it in a separate `isValid` method (same input as the main method, returns a boolean); the main method calls it first and replies with a hint on `false`, so validation is not mixed with the logic. Checks that need an external call (unknown currency, city not found) are not input validation and stay in the main method.
- No dependency inversion and no dependency injection for now: modules import what they need directly.
- Allowed imports: presentation -> application, adapters; application -> adapters. Adapters import nothing from other layers. Application never imports presentation, with one temporary exception: use cases import presenters from `presentation/presenters/`.
- Separation of concerns: a use case decides what happened (validate input, call adapters, compute the result) and a presenter decides how it looks (text, emoji, hints, number formatting, mapping provider-neutral codes to words). Use cases contain no user-facing text; they pass plain data to a presenter and send what it returns with `telegram.sendMessage`.
- Presenters: `presentation/presenters/<name>-presenter.ts` exports an object literal `<name>Presenter` (`currency-presenter.ts` -> `currencyPresenter`) of pure functions that return the reply string and import nothing from other layers (so the exception above creates no real import cycle). Methods are named after the outcome of the use case (`converted`, `current`, `cityNotFound`, `unknownCurrency`); the shared outcomes keep the same names in every presenter (`invalid`, `unavailable`).
- Temporary decision: use cases still call `telegram.sendMessage` themselves and import presenters directly. This is an intermediate step: once dependency inversion is introduced, the presenter becomes a port injected into the use case, and the `application -> presentation` import goes away. Do not extend the exception beyond presenters.
- Telegram-specific shapes (`update`, `message.chat.id`, `chat_id`) stay in presentation (incoming) or adapters (outgoing); application works with plain values.
- Environment variables: the function reads `Deno.env` only in `src/env.ts`. It validates them with a zod schema when the module loads, throws a readable error if any is missing or invalid (there is no process to exit), and exports a frozen, typed `env` object. The `SUPABASE_*` variables are not in the schema: the platform and the local stack set them, and `@supabase/server` reads them itself. The one other reader is `supabase/scripts/register.ts`, which validates `WEBHOOK_URL` itself, because the function does not need that value. The script also imports `env.ts`, so its env file must hold every function secret. Presentation and adapters import `env` from `env.ts`; application gets values as arguments, not from `env`.
- Env files are read outside the code: the local Supabase stack loads `supabase/functions/.env`, the hosted function gets its secrets from Supabase (`supabase secrets set`), and `deno task register*` passes `--env-file` (which does not override variables already set, so `WEBHOOK_URL=... deno task register` wins). All values vary between deploys, so none is shared through git (twelve-factor config). Env files are gitignored; `supabase/functions/.env.example` is the committed template. Each value has one source: no duplicated defaults in the zod schema or elsewhere.
- New env var: add it to the schema in `env.ts` and to `supabase/functions/.env.example` (with a comment), then set it in both env files and upload the production one with `supabase secrets set`. Constants that are not environment-specific (webhook path, API base URL) stay as constants in the module that uses them.
- New feature: add a use case method to an application module, an adapter method if a new external call is needed, and wire it in presentation. A new external system gets its own file in `adapters/`.
- Deploy is a Supabase Edge Function (see the top of this file); keep the secret list in Supabase in sync with `env.ts` and `.env.example`. `TELEGRAM_WEBHOOK_SECRET` must be hex or similar (`openssl rand -hex 32`): Telegram allows only `A-Z`, `a-z`, `0-9`, `_` and `-`.
- Architecture diagrams live in `docs/c4/` (rules: root `AGENTS.md`). A change to layers, modules, adapters or presenters updates the matching diagram in `docs/c4/03-component/`.
- Keep it minimal: no extra layers (entities, gateways, controllers), no abstractions for one-off code.

## Planned evolution

Not done yet; do not build ahead of it, and do not add new exceptions to the current rules in the meantime.

1. Dependency inversion: use cases receive their dependencies (adapters, presenter) as arguments instead of importing them; `index.ts` (composition root) wires them. The `application -> presentation` import and its temporary exception disappear.
2. The presenter becomes a port injected into the use case, and sending the reply (`telegram.sendMessage`) moves out of use cases, so a use case only returns the outcome and plain data.
3. Layer rules then become: presentation -> application; application -> ports (defined in application); adapters implement the ports. Update the layer table, the rules above and `docs/c4/03-component/` in the same change.
