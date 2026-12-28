import { db, timeout } from './client.ts';
import type { Tables } from './database.types.ts';

export const chatsTable = {
  async save(chat: Tables<'chats'>) {
    await db().from('chats').upsert(chat).abortSignal(timeout()).throwOnError();
  },

  async findWithLastMessage() {
    const { data } = await db()
      .from('chats_with_last_message')
      .select()
      .order('last_message_sent_at', { ascending: false })
      .order('last_message_id', { ascending: false })
      .abortSignal(timeout())
      .throwOnError();
    return data;
  },
};
