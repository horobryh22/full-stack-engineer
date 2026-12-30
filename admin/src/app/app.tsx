import { Layout } from 'antd';
import { ChatsSection } from '@/features/chats/chats-section.tsx';
import { AppMenu } from './app-menu/app-menu.tsx';
import styles from './app.module.css';

export function App() {
  return (
    <Layout hasSider className={styles.window}>
      <AppMenu />
      <div className={styles.sheet}>
        <ChatsSection />
      </div>
    </Layout>
  );
}
