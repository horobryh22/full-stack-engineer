import { chatHistoryUseCase } from '../../application/chat-history-use-case.ts';
import { jsonResponse } from './json-response.ts';
import { chatHistoryJson } from './chat-history-json.ts';

export const CHATS_PATH = '/admin-api/chats';

export async function chats(): Promise<Response> {
  const chats = await chatHistoryUseCase.chats();

  return jsonResponse.ok({ items: chats.map(chatHistoryJson.chatWithLastMessage) });
}
