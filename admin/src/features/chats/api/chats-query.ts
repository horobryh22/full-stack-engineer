import { queryOptions } from '@tanstack/react-query';
import { apiGet } from '@/lib/api-client.ts';
import type { ChatList } from './types.ts';

export function chatsQuery() {
  return queryOptions({
    queryKey: ['chats'],
    queryFn: ({ signal }) => apiGet<ChatList>('/chats', signal),
  });
}
