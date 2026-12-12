import { z } from 'zod';

const schema = z.object({
  TELEGRAM_BOT_TOKEN: z.string().regex(/^\d+:[\w-]+$/, 'expected a token from @BotFather: <id>:<secret>'),
  TELEGRAM_WEBHOOK_SECRET: z.string().regex(/^[\w-]{1,256}$/, 'expected 1-256 chars of A-Z, a-z, 0-9, _ or -'),
  WEATHER_API_KEY: z.string().min(1, 'expected an API key from weatherapi.com'),
});

const result = schema.safeParse(Deno.env.toObject());

if (!result.success) {
  throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
}

export const env = Object.freeze(result.data);
