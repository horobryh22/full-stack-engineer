import { LoadError } from '@/components/load-error/load-error.tsx';
import type { ChatListItem } from '../../api/types.ts';
import { ChatItems } from './chat-items.tsx';
import { ChatListSkeleton } from './chat-list-skeleton.tsx';
import styles from './chat-list.module.css';

type ChatListProps = {
  chats?: ChatListItem[];
  failed: boolean;
  selectedId?: number;
  onSelect: (chatId?: number) => void;
};

export function ChatList({ chats, failed, selectedId, onSelect }: ChatListProps) {
  const loading = !chats && !failed;

  return (
    <section aria-label="Диалоги" aria-busy={loading} className={styles.pane}>
      <h2 className={styles.heading}>Диалоги</h2>
      <div className={styles.scroll}>
        <ChatItems chats={chats ?? []} selectedId={selectedId} onSelect={onSelect} />
        {failed && <LoadError size="small" />}
        {loading && <ChatListSkeleton />}
      </div>
    </section>
  );
}
