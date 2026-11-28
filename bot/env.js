import { z } from 'zod';

const schema = z.object({
  TELEGRAM_BOT_TOKEN: z.string().regex(/^\d+:[\w-]+$/, 'expected a token from @BotFather: <id>:<secret>'),
  TELEGRAM_WEBHOOK_SECRET: z.string().regex(/^[\w-]{1,256}$/, 'expected 1-256 chars of A-Z, a-z, 0-9, _ or -'),
  WEBHOOK_URL: z.url({ protocol: /^https$/ }),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
});

const result = schema.safeParse(process.env);

if (!result.success) {
  console.error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  process.exit(1);
}

export const env = Object.freeze(result.data);
