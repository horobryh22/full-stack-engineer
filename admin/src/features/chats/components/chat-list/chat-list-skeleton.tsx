import styles from './chat-list-skeleton.module.css';

const nameWidths = ['38%', '52%', '44%', '58%', '34%'];

export function ChatListSkeleton() {
  return (
    <div aria-hidden="true" className={styles.chats}>
      {nameWidths.map((width) => (
        <div key={width} className={styles.chat}>
          <span className={styles.circle} />
          <div className={styles.chatLines}>
            <span className={styles.line} style={{ width, height: 14 }} />
            <span className={styles.line} style={{ width: '30%', height: 10 }} />
            <span className={styles.line} style={{ width: '82%', height: 12 }} />
          </div>
        </div>
      ))}
    </div>
  );
}
