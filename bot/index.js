import { serve } from '@hono/node-server';
import { adapter } from './adapters/telegram.js';
import { env } from './env.js';
import { presentation, WEBHOOK_PATH } from './presentation/webhook.js';

serve({ fetch: presentation.app.fetch, port: env.PORT });
await adapter.setWebhook(new URL(WEBHOOK_PATH, env.WEBHOOK_URL).href, env.TELEGRAM_WEBHOOK_SECRET);
