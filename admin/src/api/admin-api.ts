import type { ChatList, MessagePage } from './types.ts';

async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${import.meta.env.VITE_ADMIN_API_URL}${path}`, { signal });
  if (!response.ok) throw new Error(`GET ${path} failed: ${response.status}`);
  return response.json();
}

export const adminApi = {
  chats(signal?: AbortSignal) {
    return get<ChatList>('/chats', signal);
  },

  messages({ chatId, page }: { chatId?: number; page: number }, signal?: AbortSignal) {
    const params = new URLSearchParams({ page: String(page) });
    if (chatId !== undefined) params.set('chatId', String(chatId));
    return get<MessagePage>(`/messages?${params}`, signal);
  },
};
