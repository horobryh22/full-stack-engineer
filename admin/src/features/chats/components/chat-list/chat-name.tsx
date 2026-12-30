import type { ReactNode } from 'react';
import styles from './chat-name.module.css';

export function ChatName({ children }: { children: ReactNode }) {
  return <span className={styles.name}>{children}</span>;
}
