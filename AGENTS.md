# Assistant Bot: repository

Telegram bot. Code is in `bot/` (rules: `bot/AGENTS.md`), documentation and architecture diagrams are in `docs/`. Diagram text is in Russian, like the specs.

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
        ├── local.puml      development machine + Cloudflare tunnel
        └── production.puml Render
```

The `in-arch-*` skills describe a generic `docs/architecture/` layout. In this repo the layout above wins: use `docs/c4/` wherever a skill says `docs/architecture/`, `01-context.puml` for `c4-1-context.puml`, and so on. Only levels are numbered; files inside a level folder have plain kebab-case names.

## C4 level 3 rules

- Level 3 is split by feature: one file per application use case module (`<name>-use-case.js`) with the presenter and adapters it uses. There is no overview diagram: it was as overloaded as the single diagram it replaced and went stale first; the container as a whole is level 2. A new feature is a new file; existing feature diagrams are not redrawn.
- A component diagram with more than about 10 elements, or with two groups of arrows crossing each other, is split by feature instead of squeezing the layout.
- Shared components (Webhook Route, Telegram Adapter, Composition Root) are repeated in every file that needs them, with the same alias, name and description wording. Local `!include` between diagrams is not used: every `.puml` must render on its own.
- Use case -> presenter arrows go up (`Rel_U`), because the use case is the caller (see the temporary exception in `bot/AGENTS.md`). Composition Root and Env Config (outside the layers) are drawn once, in the diagram of the feature they take part in (`commands.puml`: startup calls `register`).
- When the second container appears, level 3 moves to `03-component/<container-slug>/`. Do not create that level earlier.

## Deployment view rules

- Deployment is a supplementary view, not a level: one file per environment in `docs/c4/04-deployment/` (`local.puml`, `production.puml`; later `staging.puml`). Do not put several environments on one diagram.
- Levels 1-2 stay environment-neutral: hosting appears there only as one phrase in the system/container description with a pointer to `04-deployment`. Nodes, regions, ports and URLs belong to the deployment files.
- Render, ports, regions and env var sources in `production.puml` must match `render.yaml`; a change to `render.yaml` (new service, region, port) updates `production.puml` in the same change. CI/CD and the git repository are not drawn.

## Deploy (Render)

- One Blueprint for the whole repo: `render.yaml` in the repo root, one block per application (`bot/`, later the backend and frontend), each with its own `rootDir`. Commands (`buildCommand`, `startCommand`, `staticPublishPath`) are relative to `rootDir`; with `rootDir` set, Render redeploys the service only when files under it change.
- Do not create a second Blueprint (for example `bot/render.yaml`) and do not split the repo for deploy: services in different Blueprints cannot reference each other (`fromService`, `fromDatabase`, shared env groups), and managing one resource with several Blueprints is unsupported.
- `buildFilter` holds `ignoredPaths` for files that must not trigger a redeploy: `docs/**` and `**/*.md` (the first is already outside `rootDir`, `**/*.md` also covers `bot/AGENTS.md`). Add `paths` only for a service that depends on files outside its `rootDir` (a shared package). Filter paths are relative to the repo root. Changes to `render.yaml` itself are always processed, and manual deploys ignore filters.
- Service names are unique and stable (`assistant-bot`, `assistant-api`, `assistant-web`). Secrets are `sync: false` and are entered in the dashboard; Render accepts them only when it creates the service.
- Details of the bot service: `bot/AGENTS.md`.

## Keeping docs in sync

- Changing layers, modules, adapters or presenters in `bot/` means updating the matching feature diagram in the same change.
- Render every changed `.puml` in Docker (`plantuml/plantuml:1.2024.7`, see `in-arch-c4-diagrams`), look at the PNG, then delete it. Do not commit PNG/SVG or `.before.puml` files.
