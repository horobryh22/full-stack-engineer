# Assistant Bot: repository

Telegram bot. Code is in `supabase/`: the Edge Function entry point `supabase/functions/bot/`, the application code `supabase/src/` and the registration script `supabase/scripts/` (rules: `supabase/AGENTS.md`), documentation and architecture diagrams are in `docs/`. Diagram text is in Russian, like the specs.

## Docs layout

```
docs/
├── specs/                  business specifications
├── use-cases/user/         uc-*.puml, business-level scenarios
└── c4/
    ├── 01-context.puml
    ├── 02-container.puml
    ├── 03-component/
    │   ├── weather.puml    one file per feature: route -> use case -> presenter + its adapters
    │   ├── currency.puml
    │   ├── joke.puml
    │   ├── dog.puml
    │   └── commands.puml
    └── 04-deployment/
        ├── local.puml      development machine: local Supabase stack + Cloudflare tunnel
        └── production.puml Supabase Edge Functions
```

The `in-arch-*` skills describe a generic `docs/architecture/` layout. In this repo the layout above wins: use `docs/c4/` wherever a skill says `docs/architecture/`, `01-context.puml` for `c4-1-context.puml`, and so on. Only levels are numbered; files inside a level folder have plain kebab-case names.

## C4 level 3 rules

- Level 3 is split by feature: one file per application use case module (`<name>-use-case.ts`) with the presenter and adapters it uses. There is no overview diagram: it was as overloaded as the single diagram it replaced and went stale first; the container as a whole is level 2. A new feature is a new file; existing feature diagrams are not redrawn.
- A component diagram with more than about 10 elements, or with two groups of arrows crossing each other, is split by feature instead of squeezing the layout.
- A component description starts with its file path relative to `supabase/` (`src/presentation/webhook.ts:`, `functions/bot/index.ts:`).
- Shared components (Webhook Route, Telegram Adapter) are repeated in every file that needs them, with the same alias, name and description wording. Local `!include` between diagrams is not used: every `.puml` must render on its own.
- Use case -> presenter arrows go up (`Rel_U`), because the use case is the caller (see the temporary exception in `supabase/AGENTS.md`). Composition Root, Register Script and Env Config (outside the layers) are drawn once, in the diagram of the feature they take part in (`commands.puml`: Telegram calls the composition root, which takes `WEBHOOK_PATH` from the webhook route and forwards matching POST requests to it; the register script, drawn outside the container because it is not deployed, calls `register`).
- When the second container appears, level 3 moves to `03-component/<container-slug>/`. Do not create that level earlier.

## Deployment view rules

- Deployment is a supplementary view, not a level: one file per environment in `docs/c4/04-deployment/` (`local.puml`, `production.puml`; later `staging.puml`). Do not put several environments on one diagram.
- Levels 1-2 stay environment-neutral: hosting appears there only as one phrase in the system/container description with a pointer to `04-deployment`. Nodes, regions, ports and URLs belong to the deployment files.
- Functions, their settings (`verify_jwt`, `import_map`, entrypoint), ports and secret sources in `production.puml` must match `supabase/config.jsonc`, and the project ref and region must match the linked project (`supabase projects list`; the ref is also in `supabase/.temp/project-ref` after `supabase link`); a change there (new function, new secret, another project) updates `production.puml` in the same change. `local.puml` follows the local stack ports in `supabase/config.jsonc`. CI/CD and the git repository are not drawn.

## Deploy (Supabase)

- One Supabase project for the repo (`supabase/` in the repo root, linked with `supabase link`; settings in `supabase/config.jsonc`). Each backend application is an Edge Function in `supabase/functions/<name>/` that holds only its entry point `index.ts`; application code lives in `supabase/src/` and is imported by relative path, and one `deno.json` in the repo root serves every function through `import_map` (our decisions instead of the documented `functions/_shared/` and a `deno.json` per function, details in `supabase/AGENTS.md`); the bot is the function `bot`. Supabase recommends a few larger functions over one function per route; inside the bot function routing is a plain `fetch` handler (`export default { fetch }`) with `pathname`/`method` checks (no framework while there is a single route).
- Function settings live in `config.jsonc` under `functions.<name>`: the bot needs `verify_jwt: false` (Telegram sends no Supabase JWT; the webhook checks its own secret header) and `import_map: "../deno.json"` (the shared Deno config in the repo root; the path is relative to `supabase/`). Functions are TypeScript with the default entrypoint `index.ts`, so `entrypoint` is not set. A function missing from `config.jsonc` is not deployed by Supabase's GitHub integration.
- Deploy: `supabase functions deploy <name>`; there is no automatic deploy yet. Secrets: `supabase secrets set --env-file <file>`, applied without a redeploy; Supabase never returns their values, so the gitignored env file is the source of truth. Names starting with `SUPABASE_` are reserved.
- Webhook and command menu are registered once by a script, not on deploy or function start (details, setup on a new machine and the local run: `supabase/AGENTS.md`).
- Rollback: check out the previous commit and run `supabase functions deploy bot` again; the webhook URL does not change, so no re-registration is needed.

## Keeping docs in sync

- Changing layers, modules, adapters or presenters in `supabase/src/`, the entry point `supabase/functions/bot/index.ts` or `supabase/scripts/register.ts` means updating the matching feature diagram in the same change.
- Render every changed `.puml` in Docker (`plantuml/plantuml:1.2024.7`, see `in-arch-c4-diagrams`), look at the PNG, then delete it. Do not commit PNG/SVG or `.before.puml` files.
