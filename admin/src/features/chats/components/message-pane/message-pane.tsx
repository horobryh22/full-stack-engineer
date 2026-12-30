import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { LoadError } from '@/components/load-error/load-error.tsx';
import { messagesQuery } from '../../api/messages-query.ts';
import type { Chat } from '../../api/types.ts';
import { MessageFeed } from '../message-feed/message-feed.tsx';
import { PageSwitcher } from '../page-switcher/page-switcher.tsx';
import { MessagePaneHeader } from './message-pane-header.tsx';
import { MessagesSkeleton } from './messages-skeleton.tsx';
import { NoMessages } from './no-messages.tsx';
import styles from './message-pane.module.css';

type MessagePaneProps = {
  chat?: Chat;
  page: number;
  onPageChange: (page: number) => void;
};

export function MessagePane({ chat, page, onPageChange }: MessagePaneProps) {
  const { data, isError, isPlaceholderData } = useQuery({
    ...messagesQuery({ chatId: chat?.id, page }),
    placeholderData: keepPreviousData,
  });
  const loading = !isError && (!data || isPlaceholderData);

  return (
    <main className={styles.pane}>
      <MessagePaneHeader chat={chat} />
      <div className={styles.body} aria-busy={loading}>
        {isError && <LoadError />}
        {loading && <MessagesSkeleton />}
        {data && !loading && data.items.length === 0 && <NoMessages />}
        {data && !loading && data.items.length > 0 && (
          <MessageFeed key={page} messages={data.items} showChat={!chat} />
        )}
      </div>
      {data && data.totalPages > 0 && (
        <PageSwitcher page={page} totalPages={data.totalPages} disabled={loading} onChange={onPageChange} />
      )}
    </main>
  );
}
