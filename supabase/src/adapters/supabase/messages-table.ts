import { db, timeout } from './client.ts';
import type { Tables, TablesInsert } from './database.types.ts';

const PAGE_NOT_FOUND = 'PGRST103';

type MessagesRange = {
  chatId?: Tables<'chats'>['id'];
  offset: number;
  limit: number;
};

export const messagesTable = {
  async save(message: TablesInsert<'messages'>) {
    await db()
      .from('messages')
      .upsert(message, { onConflict: 'chat_id,telegram_message_id', ignoreDuplicates: true })
      .throwOnError();
  },

  async findPage({ chatId, offset, limit }: MessagesRange) {
    let query = db()
      .from('messages')
      .select('id, role, text, sent_at, chats(id, first_name, last_name, username)', { count: 'exact' });
    if (chatId !== undefined) query = query.eq('chat_id', chatId);

    const { data, count, error } = await query
      .order('sent_at', { ascending: false })
      .order('id', { ascending: false })
      .range(offset, offset + limit - 1)
      .abortSignal(timeout());

    if (error?.code === PAGE_NOT_FOUND) return null;
    if (error) throw error;
    // An offset equal to the total is not an error for PostgREST: it returns no rows
    if (offset > 0 && data.length === 0) return null;

    return { newestFirst: data, total: count ?? 0 };
  },
};
