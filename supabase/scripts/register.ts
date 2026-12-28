// Points the Telegram webhook at the function and publishes the command menu.
// Run after the first deploy or when the URL, token/secret or command menu changes:
// `deno task register` (dev bot) or `deno task register:prod`; `deno task dev:start` runs it on every new tunnel.
import { z } from 'zod';
import { telegram } from '../src/adapters/telegram.ts';
import { commandsUseCase } from '../src/application/commands-use-case.ts';
import { env } from '../src/env.ts';
import { WEBHOOK_PATH } from '../src/presentation/bot/webhook.ts';

const functionsUrl = z
  .url({ protocol: /^https$/, error: 'expected the HTTPS base URL of the functions, e.g. https://<ref>.supabase.co/functions/v1' })
  .refine((url) => URL.canParse(url) && new URL(url).pathname.replace(/\/$/, '').endsWith('/functions/v1'), 'expected the URL to end with /functions/v1');

function fail(message: string): never {
  console.error(message);
  Deno.exit(1);
}

const result = functionsUrl.safeParse(Deno.env.get('WEBHOOK_URL'));
if (!result.success) fail(`Invalid WEBHOOK_URL:\n${z.prettifyError(result.error)}`);

const webhookUrl = result.data.replace(/\/$/, '') + WEBHOOK_PATH;

try {
  await telegram.setWebhook(webhookUrl, env.TELEGRAM_WEBHOOK_SECRET);
  console.log(`Webhook: ${webhookUrl}`);
  await commandsUseCase.register();
  console.log('Command menu: published');
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
}
