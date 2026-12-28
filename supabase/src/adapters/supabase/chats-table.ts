import { db, timeout } from './client.ts';
import type { Tables } from './database.types.ts';

export const chatsTable = {
  async save(chat: Tables<'chats'>) {
    await db().from('chats').upsert(chat).abortSignal(timeout()).throwOnError();
  },
};
