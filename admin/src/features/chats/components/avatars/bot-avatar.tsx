import { Avatar } from 'antd';
import { BotSign } from '@/components/icons/bot-sign.tsx';

export function BotAvatar({ size }: { size: number }) {
  return <Avatar aria-hidden size={size} style={{ flex: 'none', background: '#0B2A24' }} icon={<BotSign />} />;
}
