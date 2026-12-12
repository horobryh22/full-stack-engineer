import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { telegram } from './adapters/telegram.js';
import { commandsUseCase } from './application/commands-use-case.js';
import { env } from './env.js';
import { health } from './presentation/health.js';
import { webhook, WEBHOOK_PATH } from './presentation/webhook.js';

const WEBHOOK_PREFIX = '/webhook';

const app = new Hono().route(WEBHOOK_PREFIX, webhook).route('/health', health);

serve({ fetch: app.fetch, port: env.PORT }, () => {
  void telegram.setWebhook(new URL(WEBHOOK_PREFIX + WEBHOOK_PATH, env.WEBHOOK_URL).href, env.TELEGRAM_WEBHOOK_SECRET);
  void commandsUseCase.register();
});
