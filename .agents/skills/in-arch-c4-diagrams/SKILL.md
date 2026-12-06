---
name: in-arch-c4-diagrams
description: Generate C4 architecture diagrams (levels 1-3) in PlantUML format. Use when user asks to create C4 diagrams, architecture diagrams, system design diagrams, or says "c4", "c4 diagrams", "архитектурные диаграммы", "диаграммы c4", "системный дизайн".
---

# C4 Architecture Diagrams Generator (Levels 1–3)

Generate C4 diagrams for levels 1 (System Context), 2 (Container) and 3 (Component), all in **PlantUML (.puml)** format.

For level 4 (Code diagrams), use the `in-arch-c4-code` skill after reviewing and approving levels 1–3.
For the supplementary Deployment view (where containers run on infrastructure), use the `in-arch-deployment-diagram` skill.
For dynamic scenarios (numbered flows showing data exchange), use the `in-arch-dynamic-diagrams` skill.

## Step 1 — Collect Source Documents

Ask the user to provide documentation files that describe the system. Say:

> Укажите ссылки на документы (техническое задание, спецификации, требования), на основе которых нужно построить C4-диаграммы.

Wait for the user to provide document paths. Read each document.

If the user has already provided documents in the current conversation (via @ mentions or direct paths), proceed with those — do not ask again.

## Step 2 — Analyze and Design

Based on the documents, identify:
- User roles and actors
- The main system boundary
- External systems and integrations
- Containers (separately deployable units) — only those the team controls
- Components within each container, and whether they cluster into semantic modules
- Tech stack details

## Step 3 — Generate Diagrams

### Output Structure

**Always PlantUML (.puml) files. Never Mermaid.**

```
docs/architecture/
├── c4-1-context.puml              Level 1: System Context
├── c4-2-container.puml            Level 2: Containers
├── <container-1-slug>/
│   └── c4-3-component.puml        Level 3: Components for container 1
├── <container-2-slug>/
│   └── c4-3-component.puml        Level 3: Components for container 2
└── ...
```

**Project layout override:** if the repo has its own layout instruction (a root `AGENTS.md`/`CLAUDE.md` describing `docs/c4/` or similar), it wins over the paths in this skill. Check for it before choosing output paths.

**Container subfolder names:** kebab-case derived from the container name (e.g. `Web Admin` → `web-admin/`, `Bot Logic` → `bot-logic/`). The folder name carries the container identity, so the C3 file inside is just `c4-3-component.puml`.

---

## Level 1 — System Context

```plantuml
@startuml C4_Context
!include https://raw.githubusercontent.com/plantuml-stdlib/C4-PlantUML/v2.14.0/C4_Context.puml

hide stereotype
skinparam linetype polyline

title System Context Diagram — [System Name]

Person(alias, "Name", "Description")
System(alias, "Name", "Description")
System_Ext(alias, "Name", "Description")

Rel_D(from, to, "description")

legend right
  <color:#000000><b>Legend</b></color>
  |<#08427B><color:#FFFFFF> Person </color>|
  |<#1168BD><color:#FFFFFF> Our system </color>|
  |<#999999><color:#FFFFFF> External system </color>|
  |<#FFFFFF><color:#444444> ───▶  Request or call: from initiator to receiver </color>|
endlegend

@enduml
```

**Rules:**
- Show people (actors), the main system, and external systems that exchange data at runtime
- Do NOT show hosting/infrastructure (Vercel, AWS, Heroku) — these belong in the Deployment view
- Managed BaaS platforms (Supabase, Firebase) ARE external systems if the team doesn't own them
- Keep descriptions business-level, not technical
- Every `Rel()` should represent a runtime data exchange or user interaction
- Level 1 relationships have no technology argument; on Level 2 and 3 every `Rel()` takes a 4th argument with the protocol or technology
- Every C4 diagram has `hide stereotype` + `skinparam linetype polyline` after the `!include` and ends with a custom `legend right` table, never the built-in legend macro — see **Layout and Legend**

## Level 2 — Container

```plantuml
@startuml C4_Container
!include https://raw.githubusercontent.com/plantuml-stdlib/C4-PlantUML/v2.14.0/C4_Container.puml

hide stereotype
skinparam linetype polyline

title Container Diagram — [System Name]

System_Boundary(system, "System Name") {
    Container(alias, "Name", "Tech", "Description")
    ContainerDb(alias, "Name", "Tech", "Description")
}

' Rel_D for the main flow, Rel_R / Rel_L for peers on one row
Rel_D(from, to, "description", "Protocol, e.g. HTTPS/JSON, SQL")

legend right
  <color:#000000><b>Legend</b></color>
  |<#08427B><color:#FFFFFF> Person </color>|
  |<#438DD5><color:#FFFFFF> Container (ours) </color>|
  |<#999999><color:#FFFFFF> External system </color>|
  |<#FFFFFF><color:#444444> - - -  System boundary </color>|
  |<#FFFFFF><color:#444444> ───▶  Request or call: from initiator to receiver </color>|
endlegend

@enduml
```

**Rules:**
- A container is a separately deployable/runnable unit
- Do NOT split a single deployable into multiple containers (Next.js with API Routes = one container)
- Ask: "Can I deploy this piece independently?" If no — it's a component, not a container
- Include container technology in the element (e.g., "Next.js", "Supabase Edge Functions") — see **Technology labels are mandatory** below

## Level 3 — Component (one file per container)

**One C3 diagram per container.** Each lives in its own subfolder under `docs/architecture/<container-slug>/c4-3-component.puml`. Do NOT put multiple containers' components in a single file.

### Flat container (e.g. backend services with worker components)

```plantuml
@startuml C4_Component_<ContainerName>
!include https://raw.githubusercontent.com/plantuml-stdlib/C4-PlantUML/v2.14.0/C4_Component.puml

hide stereotype
skinparam linetype polyline

title Component Diagram — <Container Name>

System_Ext(...)
ContainerDb(db, "...", "...")

Container_Boundary(this_container, "<Container Name>") {
    Component(comp_a, "Name", "Tech", "Description")
    Component(comp_b, "Name", "Tech", "Description")
}

Rel_D(comp_a, comp_b, "...", "Tech, e.g. function call")
Rel_R(comp_a, db, "...", "SQL")

legend right
  <color:#000000><b>Legend</b></color>
  |<#85BBF0><color:#000000> Component (our code) </color>|
  |<#438DD5><color:#FFFFFF> Container (ours) </color>|
  |<#999999><color:#FFFFFF> External system </color>|
  |<#FFFFFF><color:#444444> - - -  Container boundary </color>|
  |<#FFFFFF><color:#444444> ───▶  Call or import: from caller to callee </color>|
endlegend

@enduml
```

### Container with semantic modules (e.g. SPA with several feature areas)

When a container has multiple distinct feature areas, group its components into **modules** using `Boundary(alias, "Module Name", "Module")` nested inside the `Container_Boundary`:

```plantuml
@startuml C4_Component_WebAdmin
!include https://raw.githubusercontent.com/plantuml-stdlib/C4-PlantUML/v2.14.0/C4_Component.puml

hide stereotype
skinparam linetype polyline

title Component Diagram — Web Admin

ContainerDb(db, "Database", "PostgreSQL")
Container(realtime, "Realtime", "Supabase Realtime")

Container_Boundary(admin, "Web Admin — Next.js SPA") {
    Boundary(auth_mod, "Auth", "Module") {
        Component(auth_page, "Auth Page", "React Component", "...")
    }

    Boundary(clients_mod, "Clients", "Module") {
        Component(client_list, "Client List", "React Component", "...")
        Component(chat_view, "Chat View", "React Component", "...")
        Component(notes_panel, "Notes Panel", "React Component", "...")
    }

    Boundary(kb_mod, "Knowledge Base", "Module") {
        Component(kb_editor, "KB Editor", "React Component", "...")
    }
}

legend right
  <color:#000000><b>Legend</b></color>
  |<#85BBF0><color:#000000> Component (our code) </color>|
  |<#438DD5><color:#FFFFFF> Container (ours) </color>|
  |<#FFFFFF><color:#444444> - - -  Container boundary / module </color>|
  |<#FFFFFF><color:#444444> ───▶  Call or import: from caller to callee </color>|
endlegend

@enduml
```

### Modules are NOT Containers

Strict C4 says a Container is a "separately deployable/runnable unit." Modules inside one SPA / one service share the same process and bundle — they are **components grouped semantically**, not containers.

- Don't promote modules to top-level containers in `c4-2-container.puml`
- Don't use `Container_Boundary` for nested modules — use `Boundary(..., "Module")` to make the type explicit

If something genuinely deploys independently (e.g. micro-frontend via Module Federation, separate Lambda), then it IS a container — promote it in C2 instead of grouping it as a module here.

### When to flat vs module-group

- **Flat** — backend services where components are workers with single responsibilities (webhook handler, RAG engine, message sender). Forcing module grouping adds noise.
- **Modules** — frontends / services with clear feature clusters (Auth / Clients / Knowledge Base / Settings). The grouping aids readability.

### C3 Rules

- One file per controlled container, in `<container-slug>/c4-3-component.puml`
- Show external systems / databases / sibling containers as `System_Ext`, `ContainerDb`, `Container` at the top of the file (not inside the boundary) so cross-container relations have endpoints
- Components are NOT separately deployable
- Show relationships between components, and to external systems / databases / sibling containers

### Splitting Level 3 by feature

A single C3 file stops being readable at about 10 elements or when two groups of arrows cross. Then split it instead of squeezing the layout:

- one file per feature (module): its entry point, use case, secondary components and only the adapters and external systems it uses.
- An `overview` file is optional: add it only when the container is small enough that the whole picture stays readable. An overview that is itself overloaded, or goes stale, is worse than none; the container as a whole is already level 2. Components outside the features (config, composition root) go into the feature diagram they take part in.
- Repeat shared components in every file that needs them with the same alias, name and description; do not `!include` local files (each `.puml` must render on its own).
- A new feature is a new file (plus a line in the overview, if there is one). Do not redraw the others.
- Place files in the layout the project uses: `<container-slug>/` folder, or `03-component/` in a project that numbers levels. With several containers: `<container-slug>/` inside it.

---

## Deployment view is NOT part of this skill

Do not generate a deployment diagram here. The supplementary Deployment view (mapping containers onto hosting/infrastructure) has its own skill — `in-arch-deployment-diagram` — which enforces the runtime-only rules (no source repos / CI-CD, external APIs as `System_Ext` not containers, never labelled as a numbered level).

---

## Technology labels are mandatory (Container & Component)

Every `Container` / `ContainerDb` and every `Component` **must** carry an explicit implementation technology in its `"Tech"` slot (the 3rd argument). This is not optional and not a "detail we can omit" — in C4 the technology choice grounds the diagram in reality, removes ambiguity, and guarantees the element physically exists in the codebase (it prevents the model–code gap).

- **Containers** — name the runtime, application type, or primary framework: `Java and Spring MVC`, `ASP.NET web application`, `Node.js application`, `Relational Database Schema`, `Next.js`, `Supabase Edge Functions`.
- **Components** — name the concrete code-level construct: `TypeScript Class`, `JavaScript Module`, `React Component`, `Spring Bean`, `Plain Old Java Object`, `Windows Communication Foundation service`.

### The tech slot must be a technology, never an abstraction

Do **NOT** put an architectural-layer name or an abstract concept where the technology belongs. Forbidden in the `"Tech"` slot: `business logic`, `application`, `adapters`, `domain`, `infrastructure`, `presentation`, `service layer`, and similar layer/role words. Those describe *what a thing is for*, not *what it is built with*.

- ✅ `Component(create_order, "Create Order Use Case", "TypeScript Class", "...")`
- ❌ `Component(create_order, "Create Order Use Case", "Application / Business Logic", "...")`

### Clean Architecture note (this codebase)

Naming a component after a domain concept is fine — `"Create Order Use Case"`, `"Order Repository"`, `"Auth Guard"` are all valid **names** (2nd argument). The prohibition is only about the **`"Tech"` slot**: even for a `*.use-case.ts` file, the technology is `TypeScript Class`, not `"use case"`, `"application layer"`, or `"domain"`. Keep the layer identity in the name/description; keep a real technology in the tech slot.

### What this rule does NOT touch

- **Level 1 (System Context)** descriptions stay business-level — this mandate applies to Container and Component levels only.
- **Module boundaries** (`Boundary(..., "Module")`) are structural groupings, not Containers/Components — they have no tech slot and are unaffected. Grouping components by feature area (Auth / Clients / Knowledge Base) remains correct.

## Layout and Legend

Graphviz lays out C4-PlantUML on its own: without guidance it draws long curved splines, crosses arrows and mixes directions. The built-in legend is also unusable.

### Do not use `SHOW_LEGEND()` / `LAYOUT_WITH_LEGEND()` / `SHOW_FLOATING_LEGEND()`

C4-PlantUML v2.14.0 (latest) prefixes every legend row with the `<U+25AF>` glyph as a "border swatch": colored rows show empty squares and boundary rows show a bare `▯` instead of a dashed line. It looks broken. Instead:

- Put `hide stereotype` right after the `!include` (the legend macro used to hide the `«container»` / `«external_system»` labels; without it they appear on every element).
- End the diagram with a custom `legend right ... endlegend` table (see the templates). One row per element kind actually present on this diagram, using the C4 default colors: person `#08427B`, our system `#1168BD`, container / database `#438DD5`, component `#85BBF0` (black text), external system/person `#999999`, boundary `- - -`, deployment node `▭`.
- Set the text color explicitly in every row and in the title (`<color:#000000>`): the C4 skin makes legend text white, so rows without a background become invisible.
- The last row states what an arrow means (see below).
- Legend text in the same language as the diagram.

### One meaning for every arrow

On static and deployment diagrams an arrow always points **from the initiator of a request/call to its receiver**; for code-level relations that is also the import direction. Do not draw a separate arrow for a response or "data flowing back". A two-way interaction is two arrows, each from its own initiator (e.g. Telegram → bot: webhook POST; bot → Telegram: sendMessage). Label each arrow with a verb phrase from the initiator's point of view.

### Explicit directions instead of free splines

- Add `skinparam linetype polyline` after the `!include`. Do not use `ortho`: with C4 labels it puts labels on top of elements.
- Use directional macros for every relation: `Rel_D` for the main flow (top-down), `Rel_R` / `Rel_L` between peers on one row, `Rel_U` only for a short back link. Plain `Rel` only where the direction does not matter.
- Placement: the main request chain in one column, external systems at the edge they connect from, an element that many others use (config, logger, shared DB) in a side column next to the middle of the chain. Pin positions with `Lay_R` / `Lay_D` when a direction macro is not enough.
- Keep labels short (verb phrase + technology); move details into the element description. When labels of parallel arrows collide, raise `skinparam nodesep` (120–260) / `ranksep` (90–110).

### Check the picture, not only the syntax

After a successful render, open each PNG before deleting it and fix: crossing arrows, long arcs across the diagram, labels on top of elements or of each other, unreadable legend rows. Re-render until it reads cleanly.

## PlantUML General Rules

- Each .puml file must be self-contained and renderable independently
- Use meaningful IDs for elements (e.g., `webapp`, `db`, `webhook_handler` — not `a`, `b`, `c`)
- Include descriptions in all elements explaining their purpose
- Relationships must specify protocol/technology where applicable (e.g., "HTTPS", "SQL", "Webhook POST")
- Ensure consistency across levels: actors on Level 1 must be traceable through Levels 2–3
- Keep title and `@startuml` name unique per file (e.g. `@startuml C4_Component_BotLogic`)
- Write in the same language as the source documents (typically Russian for this project)

## ER diagram is NOT part of this skill

Do not generate ER diagrams. Use the `in-arch-er-diagram` (not installed in this project) skill separately for database diagrams.

## Dynamic diagrams are NOT part of this skill

Do not generate dynamic / scenario diagrams here. Use the `in-arch-dynamic-diagrams` skill — it produces numbered runtime flows per use case.

## File Placement

- If `docs/architecture/` exists, place files there
- Otherwise, create it
- Each controlled container gets its own subfolder under `docs/architecture/`
- A project-specific layout instruction (root `AGENTS.md`) overrides these paths; see the override note in Output Structure

## Validate Syntax by Rendering

After writing the `.puml` files, render each one to PNG to confirm the PlantUML syntax is valid — a file that fails to render is broken no matter how correct the source looks. C4 files pull in remote `!include`s, so a render is the only real syntax check.

1. Render every generated `.puml` to PNG, in Docker (no local Java or `plantuml` binary; 1.2024.7 is the version Confluence uses): `docker run --rm -v "$PWD":/data plantuml/plantuml:1.2024.7 -tpng /data/<file>.puml`, one call per file or a glob relative to `/data` (`"/data/docs/architecture/**/*.puml"`).
2. If a render fails, read the error, fix the `.puml` source, and re-render until every file succeeds.
3. **Delete the generated PNG files once rendering succeeds** — they are only a syntax check, not an artifact of this skill. Leave only the `.puml` sources.

Never leave `.png` files behind.

## Register in the docs index (if the project uses one)

The `.puml` files this skill produces are architecture documentation. If the project has adopted the docs-index convention (`docs/INDEX.md` — see the `in-docs-audit` / `in-docs-write` skills), the generated diagrams must be registered as first-class indexed docs; otherwise an agent routing through `docs/INDEX.md` never sees them.

1. Find the repo root (`git rev-parse --show-toplevel`) and check whether **`docs/INDEX.md` exists**.
2. **If it does not exist** — the project does not use the convention. Do nothing extra: leave the `.puml` sources exactly as generated, ignoring the in-docs rules. Do **not** bootstrap an index. Done.
3. **If it exists** — for every `.puml` you generated, apply the `in-docs-write` contract:
   - Insert a metadata header as a `'` comment block immediately after `@startuml`, with every field: `type: diagram`, `subtype: <SUBTYPE>`, `status`, `system`, `entities`, `answers` (2–5 concrete questions the diagram answers), `related`, `source_files`, `last_reviewed` (today). Values in the project's documentation language; field names stay English.
   - Add or update the diagram's entry under `### Diagram` in `docs/INDEX.md`, derived from that header (carry `subtype`). If the diagram's `system` is new, add it to `## Domains`.
   - Index the file **in place** — never move a diagram just to register it.
4. Verify before finishing: every generated `.puml` has a complete header **and** a matching `docs/INDEX.md` entry.

Subtype per file: `c4-context` (level 1), `c4-container` (level 2), `c4-component` (level 3).

## Quality Checklist

Before finishing, verify:
- [ ] Level 1: All actors and external systems from spec are present
- [ ] Level 2: Only separately deployable units are containers
- [ ] Level 2 & 3: Every Container and Component has an explicit technology in its `"Tech"` slot
- [ ] Level 2 & 3: No `"Tech"` slot holds a layer/abstraction word (`business logic`, `application`, `adapters`, `domain`, …)
- [ ] Level 3: One file per controlled container, in `<container-slug>/c4-3-component.puml`
- [ ] Level 3: A file with more than ~10 elements or crossing arrow groups is split by feature (one file per feature, overview only if it stays readable); shared components have identical aliases and names in every file
- [ ] Level 3: Modules used only for genuine feature-area grouping, via `Boundary(..., "Module")`
- [ ] Level 3: No module is also a top-level container in C2
- [ ] No managed/external services have component diagrams
- [ ] All files render independently
- [ ] Every `.puml` was rendered to PNG to verify syntax, and the PNGs were deleted afterward
- [ ] Relationships are consistent across all levels
- [ ] No `SHOW_LEGEND()`: `hide stereotype` after the `!include` and a custom `legend right` table with explicit text colors and an arrow-meaning row
- [ ] Every arrow points from initiator to receiver; no separate response arrows
- [ ] `skinparam linetype polyline` and directional `Rel_D/Rel_R/Rel_L/Rel_U`; the rendered PNG was looked at: no crossings, long arcs or overlapping labels

## What's Next

After the user reviews levels 1–3, suggest:

> Диаграммы уровней 1–3 готовы. Дальше можно:
> — `in-arch-c4-code` — code-диаграммы (уровень 4) по каждому компоненту
> — `in-arch-deployment-diagram` — диаграмма развёртывания (где контейнеры работают на инфраструктуре)
> — `in-arch-dynamic-diagrams` — динамические диаграммы (нумерованные сценарии) по юзкейсам из `docs/use-cases/`