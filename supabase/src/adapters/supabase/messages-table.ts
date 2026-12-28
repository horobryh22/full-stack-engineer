import { db, timeout } from './client.ts';
import type { TablesInsert } from './database.types.ts';

export const messagesTable = {
  async save(message: TablesInsert<'messages'>) {
    await db()
      .from('messages')
      .upsert(message, { onConflict: 'chat_id,telegram_message_id', ignoreDuplicates: true })
      .abortSignal(timeout())
      .throwOnError();
  },
};
