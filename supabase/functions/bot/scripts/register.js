// One-off: points the Telegram webhook at the function and publishes the command menu.
// Run after the first deploy or when the URL, token/secret or command menu changes: `deno task register` (dev) or `deno task register:prod`.
import { z } from 'zod';
import { telegram } from '../adapters/telegram.js';
import { commandsUseCase } from '../application/commands-use-case.js';
import { env } from '../env.js';
import { BASE_PATH, WEBHOOK_PREFIX } from '../index.js';
import { WEBHOOK_PATH } from '../presentation/webhook.js';

const result = z
  .url({ protocol: /^https$/, error: 'expected the HTTPS base URL of the functions, e.g. https://<ref>.supabase.co/functions/v1' })
  .refine((url) => URL.canParse(url) && new URL(url).pathname.replace(/\/$/, '').endsWith('/functions/v1'), 'expected the URL to end with /functions/v1')
  .safeParse(Deno.env.get('WEBHOOK_URL'));

if (!result.success) {
  throw new Error(`Invalid WEBHOOK_URL:\n${z.prettifyError(result.error)}`);
}

const url = result.data.replace(/\/$/, '') + BASE_PATH + WEBHOOK_PREFIX + WEBHOOK_PATH;

await telegram.setWebhook(url, env.TELEGRAM_WEBHOOK_SECRET);
await commandsUseCase.register();
console.log(`Webhook set to ${url}, command menu published`);
