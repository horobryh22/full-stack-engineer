import { Hono } from 'hono';
import { webhook } from './presentation/webhook.js';

export const BASE_PATH = '/bot';
export const WEBHOOK_PREFIX = '/webhook';

const app = new Hono().basePath(BASE_PATH).route(WEBHOOK_PREFIX, webhook);

export default { fetch: app.fetch };
