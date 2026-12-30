import type { ReactNode } from 'react';
import { Conversations, type ConversationItemType } from '@ant-design/x';
import type { ChatListItem } from '../../api/types.ts';
import { toPerson } from '../../utils/person.ts';
import { AllChatsAvatar } from '../avatars/all-chats-avatar.tsx';
import { PersonAvatar } from '../avatars/person-avatar.tsx';
import { ChatLabel } from './chat-label.tsx';
import { ChatName } from './chat-name.tsx';
import styles from './chat-items.module.css';

type ChatItemsProps = {
  chats: ChatListItem[];
  selectedId?: number;
  onSelect: (chatId?: number) => void;
};

const toKey = (chatId?: number) => (chatId === undefined ? 'all' : String(chatId));

export function ChatItems({ chats, selectedId, onSelect }: ChatItemsProps) {
  function toItem(id: number | undefined, title: string, icon: ReactNode, label: ReactNode): ConversationItemType {
    const selected = id === selectedId;
    return {
      key: toKey(id),
      title,
      icon,
      label,
      className: selected ? `${styles.item} ${styles.selected}` : styles.item,
      role: 'button',
      tabIndex: 0,
      'aria-current': selected,
      onKeyDown: (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        onSelect(id);
      },
    };
  }

  const items = [
    toItem(undefined, 'Все диалоги', <AllChatsAvatar />, <ChatName>Все диалоги</ChatName>),
    ...chats.map((chat) => {
      const person = toPerson(chat);
      return toItem(chat.id, person.name, <PersonAvatar person={person} size={40} />, <ChatLabel chat={chat} />);
    }),
  ];

  return (
    <Conversations
      role="group"
      items={items}
      activeKey={toKey(selectedId)}
      onActiveChange={(key) => onSelect(key === 'all' ? undefined : Number(key))}
      styles={{
        root: { flex: 'none', overflow: 'visible', padding: '4px 12px' },
        item: { height: 'auto', padding: 12, gap: 12 },
      }}
    />
  );
}
