import type { Chat } from '../../api/types.ts';
import { toPerson } from '../../utils/person.ts';
import { PersonAvatar } from '../avatars/person-avatar.tsx';
import styles from './message-pane-header.module.css';

export function MessagePaneHeader({ chat }: { chat?: Chat }) {
  const person = chat && toPerson(chat);
  return (
    <header className={styles.header}>
      <div className={styles.content}>
        {person && <PersonAvatar person={person} size={40} />}
        <div className={styles.title}>
          <h1 className={styles.name}>{person ? person.name : 'Все диалоги'}</h1>
          {person?.username && <span className={styles.username}>{person.username}</span>}
        </div>
      </div>
    </header>
  );
}
