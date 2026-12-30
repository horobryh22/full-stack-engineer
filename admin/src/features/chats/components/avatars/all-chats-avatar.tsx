import { Avatar } from 'antd';
import { AllChatsIcon } from '@/components/icons/all-chats-icon.tsx';
import styles from './all-chats-avatar.module.css';

export function AllChatsAvatar() {
  return <Avatar aria-hidden size={40} className={styles.avatar} icon={<AllChatsIcon />} />;
}
