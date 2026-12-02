import { createHash, timingSafeEqual } from 'node:crypto';
import { Hono } from 'hono';
import { echo } from '../application/echo.js';
import { env } from '../env.js';

export const WEBHOOK_PATH = '/telegram';

const sha256 = (value) => createHash('sha256').update(value).digest();
const SECRET_HASH = sha256(env.TELEGRAM_WEBHOOK_SECRET);

export const webhook = new Hono();

webhook.post('/telegram', async (c) => {
  const token = c.req.header('X-Telegram-Bot-Api-Secret-Token') ?? '';
  if (!timingSafeEqual(sha256(token), SECRET_HASH)) {
    return c.text('Unauthorized', 401);
  }

  const { message } = await c.req.json();

  console.log(JSON.stringify(message, null, 2));

  if (message?.text) {
    echo.reply({ chatId: message.chat.id, text: message.text });
  }

  return c.body(null, 200);
});
