import { createHash, timingSafeEqual } from 'node:crypto';
import { Hono } from 'hono';
import { commandsUseCase } from '../application/commands-use-case.js';
import { currencyUseCase } from '../application/currency-use-case.js';
import { dogUseCase } from '../application/dog-use-case.js';
import { jokeUseCase } from '../application/joke-use-case.js';
import { weatherUseCase } from '../application/weather-use-case.js';
import { env } from '../env.js';

export const WEBHOOK_PATH = '/telegram';

const sha256 = (value) => createHash('sha256').update(value).digest();
const SECRET_HASH = sha256(env.TELEGRAM_WEBHOOK_SECRET);

export const webhook = new Hono();

const COMMAND_PATTERN = /^\/(\w+)(?:@\w+)?(?:\s+(.*))?$/s;

async function route({ chat, from, text = '' }) {
  const [, name = '', args = ''] = text.trim().match(COMMAND_PATTERN) ?? [];
  const words = args.split(/\s+/).filter(Boolean);
  const chatId = chat.id;

  switch (name.toLowerCase()) {
    case 'start':
      return commandsUseCase.start({ chatId, firstName: from?.first_name });
    case 'convert':
      return currencyUseCase.convert({
        chatId,
        amount: words[0] ?? '',
        from: words[1] ?? '',
        to: words[2] ?? '',
      });
    case 'weather':
      return weatherUseCase.current({ chatId, city: words.join(' ') });
    case 'joke':
      return jokeUseCase.random({ chatId, words });
    case 'dog':
      return dogUseCase.random({ chatId });
    default:
      return commandsUseCase.unknown({ chatId });
  }
}

webhook.post(WEBHOOK_PATH, async (c) => {
  const token = c.req.header('X-Telegram-Bot-Api-Secret-Token') ?? '';
  if (!timingSafeEqual(sha256(token), SECRET_HASH)) {
    return c.text('Unauthorized', 401);
  }

  const update = await c.req.json().catch(() => null);

  if (update?.message?.chat) {
    const processing = route(update.message).catch(console.error);
    // Outside the Supabase runtime (webhook.request() in tests) there is no EdgeRuntime; the promise still runs.
    globalThis.EdgeRuntime?.waitUntil(processing);
  }

  return c.body(null, 200);
});
