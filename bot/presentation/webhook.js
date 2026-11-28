import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { adapter } from '../adapters/telegram.js';
import { application } from '../application/echo.js';
import { env } from '../env.js';

const WEBHOOK_PATH = '/webhook/telegram';

const app = new Hono();

app.post(WEBHOOK_PATH, async (c) => {
  if (c.req.header('X-Telegram-Bot-Api-Secret-Token') !== env.TELEGRAM_WEBHOOK_SECRET) {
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
