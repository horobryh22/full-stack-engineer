# Admin app: `admin/`

A static web app for the bot owner: the list of chats and their messages, read-only. Requirements: `docs/specs/06-admin-chat-history.md`; API contract: `docs/api/admin-api/`; scenario: `docs/use-cases/owner/uc-chat-history.puml`; component diagram: `docs/c4/03-component/admin/chat-history.puml`, updated in the same change as the code it shows. Repo-wide rules: root `AGENTS.md`. Commands and deploy settings: `README.md`.

A separate npm project: no npm workspaces and no code shared with `supabase/`; the two are linked only by the HTTP contract. `.npmrc` repeats the root one because npm does not read it from a parent folder. Run npm from `admin/`; run `npm run check` after every change.

Stack: React, Vite, TypeScript, Ant Design with Ant Design X, TanStack Query.

## Commands

From `admin/`: `npm run dev` (dev server), `npm run check` (types and linter), `npm run build` (static files in `dist/`), `npm run preview` (serves the build). The only environment variable, `VITE_ADMIN_API_URL`, is read at build time: template `.env.example`, local value in the gitignored `.env`, production value in the Render settings.

## Layout

```
src/
├── main.tsx                React root: connects the providers and renders the app
├── app/                    the application shell
│   ├── app.tsx             the window: section menu and the open section
│   ├── query-client.ts     TanStack Query cache settings
│   ├── theme.ts            Ant Design tokens
│   └── app-menu/
├── features/               one folder per section of the menu
│   └── chats/              the section "Диалоги"
│       ├── chats-section.tsx   entry point; state: selected chat id and page number (useState)
│       ├── api/            chats-query.ts, messages-query.ts: cache key and request together (`queryOptions`);
│       │                   types.ts: response types, written by hand from the contract
│       ├── components/
│       │   ├── chat-list/      left pane: list, item label, skeleton
│       │   ├── message-pane/   right pane: header, loading / empty / error / messages
│       │   ├── message-feed/   the bubbles of one page
│       │   ├── page-switcher/
│       │   └── avatars/
│       └── utils/          pure functions: person.ts (name, initials, colour), date-time.ts, photo.ts (URL of a photo reply)
├── components/             shared UI, knows nothing about sections: icons/ (one per file), load-error/
└── lib/
    └── api-client.ts       `apiGet`: the only `fetch`, throws on an error status
```

The layout follows the feature-based structure of [bulletproof-react](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md):

- Imports go one way: `app` -> `features` -> `components`, `lib`. Features do not import each other.
- Code used by one feature lives in that feature; it moves to the shared `components/` or `lib/` when a second feature needs it.
- A component folder holds the main component under the folder's name, its private parts and their CSS Modules. One component per file, one CSS Module per component.
- Inside a feature or a folder imports are relative; from another top-level folder of `src/` they use the alias `@/` (set in both `tsconfig.app.json` and `vite.config.ts`).
- No barrel files (`index.ts`): import the file itself.
- A new section ("Пользователи", "Команды" are disabled items in `app/app-menu/app-menu.tsx`) gets its own folder in `features/`.

## Rules

- One screen and two requests: no layers, router or state manager.
- File names are kebab-case, components are named exports.
- Take the list, bubbles and pagination from the kit: `Conversations` and `Bubble.List` from Ant Design X, `Pagination` or `Button` from Ant Design. Set colours through the tokens in `app/theme.ts`; the rest is a CSS Module next to the component, which reads tokens as `var(--ant-…)`. Parts of the kit whose own selectors win over a class get inline `styles`. `XProvider` replaces `ConfigProvider`; there is only one, in `main.tsx`.
- Components never call `fetch` or `apiGet`: they use the queries from the `api/` folder of the feature. Server data lives only in TanStack Query; the state holds ids, not copies of the data. The two panes load and fail independently.
- `MessagePane` has a `key` with the chat: the previous page, kept for its page count while another one loads, always belongs to the same chat.
- No auto-refresh: the owner reloads the page.
- The page size and message order come from the backend; do not reorder or re-slice.
- Desktop only, light theme.
- A photo reply is stored as the text `[фото] <url>` (`docs/specs/05-message-log.md`) and shown as a picture loaded straight from that URL; in the chat list it is «Фото». Only a reply of the bot counts: the same text from a person stays text. The picture has a fixed height, also while loading and on error, because the page opens scrolled to its bottom and must not jump.
- Interface text is in Russian. The error text is fixed by the spec (FR-4.3); details of an error are never shown.
- `VITE_ADMIN_API_URL` is public, so never put a secret into a `VITE_*` variable.
- A contract change updates `src/features/chats/api/types.ts` in the same change.
