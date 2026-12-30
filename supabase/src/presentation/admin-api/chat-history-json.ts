import type { Tables } from '../../adapters/supabase/database.types.ts';

type Chat = Tables<'chats'>;
type ChatWithLastMessage = Tables<'chats_with_last_message'>;
type Message = Pick<Tables<'messages'>, 'id' | 'role' | 'text' | 'sent_at'> & { chats: Chat };

function chat(row: Chat) {
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    username: row.username,
  };
}

function utcTime(time: string) {
  return new Date(time).toISOString();
}

export const chatHistoryJson = {
  chatWithLastMessage(row: ChatWithLastMessage) {
    return {
      ...chat(row),
      lastMessage: {
        role: row.last_message_role,
        textPreview: row.last_message_preview ?? '',
        sentAt: utcTime(row.last_message_sent_at),
      },
    };
  },

  message(row: Message) {
    return {
      id: row.id,
      role: row.role,
      text: row.text,
      sentAt: utcTime(row.sent_at),
      chat: chat(row.chats),
    };
  },
};
