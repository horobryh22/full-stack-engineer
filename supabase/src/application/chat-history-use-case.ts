import { z } from 'zod';
import { chatsTable } from '../adapters/supabase/chats-table.ts';
import { messagesTable } from '../adapters/supabase/messages-table.ts';

const PAGE_SIZE = 5;
const MAX_PAGE = 1_000_000;

const messagesInput = z.object({
  chatId: z.int().optional(),
  page: z.int().min(1).max(MAX_PAGE),
});

type MessagesInput = z.infer<typeof messagesInput>;

export const chatHistoryUseCase = {
  isValid(input: MessagesInput) {
    return messagesInput.safeParse(input).success;
  },

  async chats() {
    return chatsTable.findWithLastMessage();
  },

  async messages({ chatId, page }: MessagesInput) {
    const offset = (page - 1) * PAGE_SIZE;
    const found = await messagesTable.findPage({ chatId, offset, limit: PAGE_SIZE });
    if (!found) return null;

    return {
      rows: found.newestFirst.toReversed(),
      pageSize: PAGE_SIZE,
      totalItems: found.total,
      totalPages: Math.ceil(found.total / PAGE_SIZE),
    };
  },
};
