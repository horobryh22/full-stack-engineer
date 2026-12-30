import type { ChatListItem } from '../../api/types.ts';
import { formatChatTime } from '../../utils/date-time.ts';
import { toPerson } from '../../utils/person.ts';
import { getPhotoUrl } from '../../utils/photo.ts';
import { ChatName } from './chat-name.tsx';
import styles from './chat-label.module.css';

export function ChatLabel({ chat }: { chat: ChatListItem }) {
  const { name, username } = toPerson(chat);
  const { role, textPreview, sentAt } = chat.lastMessage;
  return (
    <span className={styles.label}>
      <span className={styles.nameLine}>
        <ChatName>{name}</ChatName>
        <time dateTime={sentAt} className={styles.time}>
          {formatChatTime(sentAt)}
        </time>
      </span>
      {username && <span className={styles.username}>{username}</span>}
      <span className={styles.preview}>
        {role === 'assistant' && 'Бот: '}
        {getPhotoUrl(role, textPreview) ? 'Фото' : textPreview}
      </span>
    </span>
  );
}
