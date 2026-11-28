import { createHash, timingSafeEqual } from 'node:crypto';
import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { adapter } from '../adapters/telegram.js';
import { application } from '../application/echo.js';
import { env } from '../env.js';

const WEBHOOK_PATH = '/webhook/telegram';

// Constant-time comparison; hashing makes lengths equal, as timingSafeEqual requires
const sha256 = (value) => createHash('sha256').update(value).digest();
const SECRET_HASH = sha256(env.TELEGRAM_WEBHOOK_SECRET);

const app = new Hono();

app.post(WEBHOOK_PATH, async (c) => {
  const token = c.req.header('X-Telegram-Bot-Api-Secret-Token') ?? '';
  if (!timingSafeEqual(sha256(token), SECRET_HASH)) {
    return c.text('Unauthorized', 401);
  }

  const { message } = await c.req.json();

  console.log(JSON.stringify(message, null, 2));

  if (message?.text) {
    application.echoMessage({ chatId: message.chat.id, text: message.text });
  }

  return c.body(null, 200);
});

export const presentation = {
  async start() {
    serve({ fetch: app.fetch, port: env.PORT });
    await adapter.setWebhook(new URL(WEBHOOK_PATH, env.WEBHOOK_URL).href, env.TELEGRAM_WEBHOOK_SECRET);
  },
};
