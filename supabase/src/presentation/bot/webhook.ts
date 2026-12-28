import { createHash, timingSafeEqual } from 'node:crypto';
import { messageLog } from '../../adapters/message-log.ts';
import { commandsUseCase } from '../../application/commands-use-case.ts';
import { currencyUseCase } from '../../application/currency-use-case.ts';
import { dogUseCase } from '../../application/dog-use-case.ts';
import { jokeUseCase } from '../../application/joke-use-case.ts';
import { weatherUseCase } from '../../application/weather-use-case.ts';
import { env } from '../../env.ts';

// Full path inside the function: Supabase passes the function name (`/bot`) as the first segment.
export const WEBHOOK_PATH = '/bot/webhook/telegram';

const sha256 = (value: string) => createHash('sha256').update(value).digest();
const SECRET_HASH = sha256(env.TELEGRAM_WEBHOOK_SECRET);

const COMMAND_PATTERN = /^\/(\w+)(?:@\w+)?(?:\s+(.*))?$/s;

// Global of the Supabase Edge Runtime. The documented `jsr:@supabase/functions-js/edge-runtime.d.ts`
// does not expose its globals to `deno check` (Deno 2.9), so only the part we use is declared here.
declare const EdgeRuntime: { waitUntil(promise: Promise<unknown>): void };

// The part of a Telegram Message (https://core.telegram.org/bots/api#message) the bot reads.
type Message = {
  message_id: number;
  date: number;
  chat: { id: number };
  from?: { first_name: string; last_name?: string; username?: string };
  text?: string;
};

async function route(message: Message) {
  const { chat, from, text } = message;
  const chatId = chat.id;
  if (!text) return commandsUseCase.withoutText({ chatId });

  await messageLog.saveIncoming(message, text);

  const [, name = '', args = ''] = text.trim().match(COMMAND_PATTERN) ?? [];
  const words = args.split(/\s+/).filter(Boolean);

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

export async function webhook(req: Request): Promise<Response> {
  const token = req.headers.get('X-Telegram-Bot-Api-Secret-Token') ?? '';
  if (!timingSafeEqual(sha256(token), SECRET_HASH)) {
    return new Response('Unauthorized', { status: 401 });
  }

  const update = await req.json().catch(() => null);

  if (update?.message?.chat) {
    const processing = route(update.message).catch(console.error);
    // Outside the Supabase runtime (calling webhook() in tests) there is no EdgeRuntime; the promise still runs.
    if (typeof EdgeRuntime !== 'undefined') EdgeRuntime.waitUntil(processing);
  }

  return new Response(null, { status: 200 });
}
