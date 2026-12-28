import { createAdminClient } from '@supabase/server/core';
import type { Database, Tables, TablesInsert } from './database.types.ts';

const db = () => createAdminClient<Database>();

export const supabase = {
  async saveChat(chat: Tables<'chats'>) {
    await db().from('chats').upsert(chat).throwOnError();
  },

  async saveMessage(message: TablesInsert<'messages'>) {
    await db()
      .from('messages')
      .upsert(message, { onConflict: 'chat_id,telegram_message_id', ignoreDuplicates: true })
      .throwOnError();
  },
};
