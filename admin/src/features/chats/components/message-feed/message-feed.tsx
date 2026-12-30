import { Bubble, type BubbleItemType } from '@ant-design/x';
import type { Message } from '../../api/types.ts';
import { toPerson } from '../../utils/person.ts';
import { getPhotoUrl } from '../../utils/photo.ts';
import { BotAvatar } from '../avatars/bot-avatar.tsx';
import { PersonAvatar } from '../avatars/person-avatar.tsx';
import { bubbleStyles } from './bubble-styles.ts';
import { MessageHeader } from './message-header.tsx';
import { MessagePhoto } from './message-photo.tsx';

type MessageFeedProps = {
  messages: Message[];
  showChat: boolean;
};

export function MessageFeed({ messages, showChat }: MessageFeedProps) {
  const items = messages.map((message, index): BubbleItemType => {
    const fromBot = message.role === 'assistant';
    const photoUrl = getPhotoUrl(message.role, message.text);
    return {
      key: message.id,
      role: message.role,
      placement: fromBot ? 'end' : 'start',
      avatar: fromBot ? <BotAvatar size={36} /> : <PersonAvatar person={toPerson(message.chat)} size={36} />,
      header: <MessageHeader message={message} showChat={showChat} />,
      content: photoUrl ? <MessagePhoto url={photoUrl} /> : message.text,
      styles: bubbleStyles(message, gapBefore(message, messages[index - 1], showChat)),
    };
  });

  return <Bubble.List items={items} styles={{ scroll: { boxSizing: 'border-box', padding: '20px 0 24px' } }} />;
}

function gapBefore(message: Message, previous: Message | undefined, showChat: boolean) {
  if (!previous) return 0;
  if (!showChat) return 18;
  return previous.chat.id === message.chat.id ? 12 : 28;
}
