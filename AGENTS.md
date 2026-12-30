# full-stack-engineer: repository

A repository for several applications. This file holds only what they share: the map of the repo, shared tooling, the docs layout and diagram rules. Each application has its own `AGENTS.md` with its stack, layers, local run and deploy; read it before changing that application's code.

## Applications

| Path | What it is | Rules |
|---|---|---|
| `supabase/` | Telegram assistant bot: the Supabase project with the Edge Functions `bot` (Telegram webhook), `admin-api` (read-only backend of the admin app) and `health` (liveness check), application code in `supabase/src/`, scripts in `supabase/scripts/` | `supabase/AGENTS.md` |
| `admin/` | Admin app: a static web app (React, Vite) that shows the bot owner the chat history; its backend is the function `admin-api`, the only link between them is the contract `docs/api/admin-api/` | `admin/AGENTS.md` |

A new application gets its own top-level folder with its own `AGENTS.md` and `README.md`, a row in this table and in the root `README.md` (which is only a map of the repo), and its containers in `docs/c4/` (see the level 3 rules below). Diagram text and specs are in Russian.

## Shared tooling in the repo root

- `deno.json`, `deno.lock`, `.npmrc`: the Deno config of the Supabase functions and scripts (imports, lint, every `deno task`; run tasks from the repo root). They do not cover `admin/`, which is a separate npm project with its own `package.json` and `.npmrc`. Why it lives in the root: `supabase/AGENTS.md`.
- `docker-compose.yaml`: a standalone local Postgres 17 (container `pg`), prepared for upcoming work; no application uses it yet, and it is not part of the local Supabase stack (which runs its own database). Start it with `docker compose up -d`; it reads `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` and `POSTGRES_EXTERNAL_PORT` from the gitignored root `.env` (template: root `.env.example`) and keeps data in the gitignored `data/`. When an application starts using it, describe that in the application's `AGENTS.md` and in `docs/c4/04-deployment/local.puml`.
- Secrets never go to git: every `.env*` file except `*.env.example` is gitignored, and each template lists the names with comments, without values.

## Docs layout

```
docs/
├── specs/                  business specifications
├── api/                    HTTP API contracts, OpenAPI 3.1, one folder per API
│   └── admin-api/          admin app <-> its backend
│       ├── openapi.yaml    entry point: general rules, servers, list of paths
│       ├── paths/          one file per endpoint
│       └── components/     schemas/ (one file per data type), responses/ (shared errors)
├── er-diagram.puml         database tables by `supabase/migrations/` (`in-arch-er-diagram`)
├── use-cases/              uc-*.puml, business-level scenarios, one folder per actor
│   ├── user/               the bot's Telegram user
│   └── owner/              the bot owner in the admin app
└── c4/
    ├── 01-context.puml
    ├── 02-container.puml
    ├── 03-component/
    │   ├── bot/            one file per feature: route -> use case -> presenter + its adapters
    │   │   ├── weather.puml
    │   │   ├── currency.puml
    │   │   ├── joke.puml
    │   │   ├── dog.puml
    │   │   ├── commands.puml
    │   │   └── message-log.puml
    │   ├── admin-api/
    │   │   └── chat-history.puml
    │   └── admin/          parts of the web app: screen, state, cache, API requests
    │       └── chat-history.puml
    └── 04-deployment/
        ├── local.puml      development machine: local Supabase stack + ngrok tunnel
        └── production.puml Supabase Edge Functions
```

The `in-arch-*` skills describe a generic `docs/architecture/` layout. In this repo the layout above wins: use `docs/c4/` wherever a skill says `docs/architecture/`, `01-context.puml` for `c4-1-context.puml`, and so on; the ER diagram is `docs/er-diagram.puml`. Only levels are numbered; files inside a level folder have plain kebab-case names.

## C4 level 3 rules

- Level 3 is split by feature: one file per application use case module (`<name>-use-case.ts`) with the presenter and adapters it uses; in `admin`, one file per section of the menu (`admin/src/features/<name>/`). There is no overview diagram: it was as overloaded as the single diagram it replaced and went stale first; the container as a whole is level 2. A new feature is a new file; existing feature diagrams are not redrawn.
- A container without layers (`health`: one file, no use cases) has no level 3 diagram; it appears at level 2 and in the deployment files.
- A component diagram with more than about 10 elements, or with two groups of arrows crossing each other, is split by feature instead of squeezing the layout.
- A component description starts with its file path relative to the application folder, `supabase/` or `admin/` (`src/presentation/bot/webhook.ts:`, `functions/bot/index.ts:`, `src/lib/api-client.ts:`).
- Shared components (Webhook Route, Telegram Adapter) are repeated in every file that needs them, with the same alias, name and description wording. Local `!include` between diagrams is not used: every `.puml` must build on its own.
- Use case -> presenter arrows go up (`Rel_U`), because the use case is the caller (see the temporary exception in `supabase/AGENTS.md`). Composition Root, Register Script and Env Config (outside the layers) are drawn once, in the diagram of the feature they take part in (`commands.puml`: Telegram calls the composition root, which takes `WEBHOOK_PATH` from the webhook route and forwards matching POST requests to it; the register script, drawn outside the container because it is not deployed, calls `register`).
- Level 3 files live in `03-component/<container-slug>/`.

## Deployment view rules

- Deployment is a supplementary view, not a level: one file per environment in `docs/c4/04-deployment/` (`local.puml`, `production.puml`; later `staging.puml`). Do not put several environments on one diagram.
- Levels 1-2 stay environment-neutral: hosting appears there only as one phrase in the system/container description with a pointer to `04-deployment`. Nodes, regions, ports and URLs belong to the deployment files.
- Functions, their settings (`verify_jwt`, `import_map`, entrypoint), ports and secret sources in `production.puml` must match `supabase/config.jsonc`, and the project ref and region must match the linked project (`supabase projects list`; the ref is also in `supabase/.temp/project-ref` after `supabase link`); a change there (new function, new secret, another project) updates `production.puml` in the same change. `local.puml` follows the local stack ports in `supabase/config.jsonc`. CI/CD and the git repository are not drawn.

## Keeping docs in sync

- A change to an application's code updates its docs in the same change: its `AGENTS.md`, the specs, and the diagrams. For the bot: layers, modules, adapters or presenters in `supabase/src/`, the entry points in `supabase/functions/` or `supabase/scripts/register.ts` update the matching feature diagram; a new or removed function updates `02-container.puml` and both deployment files. For the admin app: components, state, cache or API modules in `admin/src/` update `docs/c4/03-component/admin/`.
- A change to an HTTP API updates its contract in `docs/api/` in the same change; check it with `npx @redocly/cli lint docs/api/<name>/openapi.yaml`.
- Build a PNG of every changed `.puml` in Docker (`plantuml/plantuml:1.2024.7`, see `in-arch-c4-diagrams`), look at the PNG, then delete it. Do not commit PNG/SVG or `.before.puml` files.
