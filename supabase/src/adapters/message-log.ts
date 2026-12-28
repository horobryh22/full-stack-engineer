import { chatsTable } from './supabase/chats-table.ts';
import type { Enums } from './supabase/database.types.ts';
import { messagesTable } from './supabase/messages-table.ts';

// The part of a Telegram Message (https://core.telegram.org/bots/api#message) the log needs.
type TelegramMessage = {
  message_id: number;
  date: number; // Unix time in seconds
  chat: { id: number };
  from?: { first_name: string; last_name?: string; username?: string };
};

const saveMessage = ({ message_id, date, chat }: TelegramMessage, text: string, role: Enums<'message_role'>) =>
  messagesTable.save({
    chat_id: chat.id,
    telegram_message_id: message_id,
    role,
    text,
    sent_at: new Date(date * 1000).toISOString(),
  });

// A failed save is only logged: the user gets the reply anyway.
export const messageLog = {
  async saveIncoming(message: TelegramMessage, text: string) {
    const { chat, from } = message;
    try {
      await chatsTable.save({
        id: chat.id,
        first_name: from?.first_name ?? '',
        last_name: from?.last_name ?? null,
        username: from?.username ?? null,
      });
      await saveMessage(message, text, 'user');
    } catch (error) {
      console.error(error);
    }
  },

  async saveReply(message: TelegramMessage, text: string) {
    try {
      await saveMessage(message, text, 'assistant');
    } catch (error) {
      console.error(error);
    }
  },
};
