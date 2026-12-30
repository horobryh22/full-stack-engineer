import type { Message } from '../../api/types.ts';
import { formatMessageTime } from '../../utils/date-time.ts';
import { toPerson } from '../../utils/person.ts';
import styles from './message-header.module.css';

export function MessageHeader({ message, showChat }: { message: Message; showChat: boolean }) {
  const person = toPerson(message.chat);
  const fromBot = message.role === 'assistant';
  return (
    <div className={fromBot ? `${styles.header} ${styles.fromBot}` : styles.header}>
      {fromBot && showChat && (
        <>
          <span>Бот →</span>
          <span className={styles.dot} style={{ background: person.color.dot }} />
        </>
      )}
      <span className={styles.sender}>{fromBot && !showChat ? 'Бот' : person.name}</span>
      {showChat && person.username && <span className={styles.username}>{person.username}</span>}
      <time dateTime={message.sentAt} className={styles.time}>
        {formatMessageTime(message.sentAt)}
      </time>
    </div>
  );
}
