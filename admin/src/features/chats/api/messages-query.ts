import { queryOptions } from '@tanstack/react-query';
import { apiGet } from '@/lib/api-client.ts';
import type { MessagePage } from './types.ts';

export function messagesQuery({ chatId, page }: { chatId?: number; page: number }) {
  const params = new URLSearchParams({ page: String(page) });
  if (chatId !== undefined) params.set('chatId', String(chatId));

  return queryOptions({
    queryKey: ['messages', { chatId, page }],
    queryFn: ({ signal }) => apiGet<MessagePage>(`/messages?${params}`, signal),
  });
}
