import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { chatsQuery } from './api/chats-query.ts';
import { ChatList } from './components/chat-list/chat-list.tsx';
import { MessagePane } from './components/message-pane/message-pane.tsx';

type Selection = {
  chatId?: number;
  page: number;
};

export function ChatsSection() {
  const [{ chatId, page }, setSelection] = useState<Selection>({ page: 1 });
  const chats = useQuery(chatsQuery());

  return (
    <>
      <ChatList
        chats={chats.data?.items}
        failed={chats.isError}
        selectedId={chatId}
        onSelect={(id) => setSelection({ chatId: id, page: 1 })}
      />
      <MessagePane
        key={chatId ?? 'all'}
        chat={chats.data?.items.find(({ id }) => id === chatId)}
        page={page}
        onPageChange={(newPage) => setSelection({ chatId, page: newPage })}
      />
    </>
  );
}
