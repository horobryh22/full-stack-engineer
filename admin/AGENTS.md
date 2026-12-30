# Admin app: `admin/`

A static web app for the bot owner: the list of chats and their messages, read-only. Requirements: `docs/specs/06-admin-chat-history.md`; API contract: `docs/api/admin-api/`; scenario: `docs/use-cases/owner/uc-chat-history.puml`. Repo-wide rules: root `AGENTS.md`. Commands and deploy settings: `README.md`.

A separate npm project: no npm workspaces and no code shared with `supabase/`; the two are linked only by the HTTP contract. `.npmrc` repeats the root one because npm does not read it from a parent folder. Run npm from `admin/`; run `npm run check` after every change.

Stack: React, Vite, TypeScript, Ant Design with Ant Design X, TanStack Query.

## Layout

```
src/
├── main.tsx        React root: TanStack Query client, Ant Design theme and locale
├── app.tsx         the screen: selected chat and page number (useState)
├── api/
│   ├── admin-api.ts   GET /chats and GET /messages, throws on any status but 200
│   └── types.ts       response types, written by hand from the contract
├── components/     (planned) chat-list.tsx, message-feed.tsx
└── format.ts       (planned) chat name, date and time
```

## Rules

- One screen and two requests: no layers, router or state manager.
- File names are kebab-case, components are named exports.
- Take the list, bubbles and pagination from the kit: `Conversations` and `Bubble.List` from Ant Design X, `Pagination` or `Button` from Ant Design. Set colours and spacing through theme tokens. `XProvider` replaces `ConfigProvider`; there is only one, in `main.tsx`.
- Server data lives only in TanStack Query. The two panes load and fail independently.
- No auto-refresh: the owner reloads the page.
- The page size and message order come from the backend; do not reorder or re-slice.
- Desktop only, light theme. A photo reply is shown as its text `[фото] <url>`.
- Interface text is in Russian. The error text is fixed by the spec (FR-4.3); details of an error are never shown.
- `VITE_ADMIN_API_URL` is the only setting; it is public, so never put a secret into a `VITE_*` variable.
- A contract change updates `src/api/types.ts` in the same change.
