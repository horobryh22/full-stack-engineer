import { Empty } from 'antd';
import { NoMessagesPicture } from '@/components/icons/no-messages-picture.tsx';
import styles from './no-messages.module.css';

export function NoMessages() {
  return (
    <Empty
      className={styles.empty}
      image={<NoMessagesPicture />}
      styles={{ image: { height: 100, marginBottom: 16 } }}
      description="Сообщений пока нет"
    />
  );
}
