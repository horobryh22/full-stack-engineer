# Telegram echo bot

Plain Node.js (ESM, no frameworks, no build step). Run: `node index.js`. The token is read from `.env` (`TELEGRAM_BOT_TOKEN`).

## Architecture: simplified Clean Architecture

We follow separation of concerns with Clean Architecture naming, cut down to three layers. Keep this approach when adding features.

| Folder | Layer | Responsibility |
|---|---|---|
| `presentation/` | Presentation | Entry from the outside world: receiving Telegram updates (polling), parsing and filtering them, mapping to plain input (`{ chatId, text }`), calling application |
| `application/` | Application | Use cases: what the bot does in response to input. Knows nothing about Telegram's update format |
| `adapters/` | Adapters | Talking to external systems: Telegram HTTP API, env/config of that system, request/response formats |

`index.js` is only the entry point: it imports presentation and starts it.

## Rules

- No classes. Each module exports an object literal with methods (`export const application = { ... }`).
- No dependency inversion and no dependency injection: modules import what they need directly.
- Allowed imports: presentation -> application, adapters; application -> adapters. Adapters import nothing from other layers. Application never imports presentation.
- Telegram-specific shapes (`update`, `message.chat.id`, `chat_id`) stay in presentation (incoming) or adapters (outgoing); application works with plain values.
- Config belongs to the layer that uses it (e.g. `.env` loading and `API_URL` in the Telegram adapter, poll interval in presentation).
- New feature: add a use case method to an application module, an adapter method if a new external call is needed, and wire it in presentation. A new external system gets its own file in `adapters/`.
- Keep it minimal: no extra layers (entities, gateways, controllers), no abstractions for one-off code.
