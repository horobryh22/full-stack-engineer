import { serve } from '@hono/node-server';
import { telegram } from './adapters/telegram.js';
import { env } from './env.js';
import { webhook, WEBHOOK_PATH } from './presentation/webhook.js';

serve({ fetch: webhook.app.fetch, port: env.PORT });
await telegram.setWebhook(new URL(WEBHOOK_PATH, env.WEBHOOK_URL).href, env.TELEGRAM_WEBHOOK_SECRET);
