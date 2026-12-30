import { chats, CHATS_PATH } from '../../src/presentation/admin-api/chats.ts';
import { messages, MESSAGES_PATH } from '../../src/presentation/admin-api/messages.ts';
import { jsonResponse } from '../../src/presentation/admin-api/json-response.ts';

export default {
  async fetch(req: Request) {
    const { pathname } = new URL(req.url);

    if (req.method === 'OPTIONS') {
      return jsonResponse.preflight();
    }
    if (pathname !== CHATS_PATH && pathname !== MESSAGES_PATH) {
      return jsonResponse.notFound('Неизвестный путь');
    }
    if (req.method !== 'GET') {
      return jsonResponse.methodNotAllowed();
    }

    try {
      return pathname === CHATS_PATH ? await chats() : await messages(req);
    } catch (error) {
      console.error(error);
      return jsonResponse.internalError();
    }
  },
};
