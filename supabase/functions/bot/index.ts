import { webhook, WEBHOOK_PATH } from '../../src/presentation/bot/webhook.ts';

export default {
  fetch(req: Request) {
    const { pathname } = new URL(req.url);

    if (pathname !== WEBHOOK_PATH) {
      return new Response('Not found', { status: 404 });
    }
    if (req.method !== 'POST') {
      return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });
    }
    return webhook(req);
  },
};
