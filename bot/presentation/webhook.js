import { createHash, timingSafeEqual } from 'node:crypto';
import { Hono } from 'hono';
import { commandsUseCase } from '../application/commands-use-case.js';
import { currencyUseCase } from '../application/currency-use-case.js';
import { echoUseCase } from '../application/echo-use-case.js';
import { weatherUseCase } from '../application/weather-use-case.js';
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
    const [, command, args = ''] = message.text.match(/^\/(\w+)(?:@\w+)?\s*(.*)$/s) ?? [];

    if (command === 'start') {
      commandsUseCase.start({ chatId: message.chat.id, firstName: message.from.first_name });
    } else if (command === 'weather') {
      void weatherUseCase.current({ chatId: message.chat.id, city: args.trim() });
    } else if (command === 'convert') {
      const [amount = '', currency = ''] = args.trim().split(/\s+/);
      void currencyUseCase.convert({ chatId: message.chat.id, amount, currency });
    } else {
      echoUseCase.reply({ chatId: message.chat.id, text: message.text });
    }
  }

  return c.body(null, 200);
});
