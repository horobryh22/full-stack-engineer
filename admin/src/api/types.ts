// Mirrors the contract docs/api/admin-api/components/schemas/

export type Role = 'user' | 'assistant';

export type Chat = {
  id: number;
  firstName: string;
  lastName: string | null;
  username: string | null;
};

export type ChatListItem = Chat & {
  lastMessage: { role: Role; textPreview: string; sentAt: string };
};

export type Message = {
  id: number;
  role: Role;
  text: string;
  sentAt: string;
  chat: Chat;
};

export type ChatList = { items: ChatListItem[] };

export type MessagePage = {
  items: Message[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};
