import { useState } from 'react';
import { Layout, Menu, type MenuProps } from 'antd';
import { ChatIcon } from '@/components/icons/chat-icon.tsx';
import { CommandIcon } from '@/components/icons/command-icon.tsx';
import { Logo } from '@/components/icons/logo.tsx';
import { UserIcon } from '@/components/icons/user-icon.tsx';
import styles from './app-menu.module.css';

const soon = <span className={styles.soon}>скоро</span>;

const items: MenuProps['items'] = [
  { key: 'chats', icon: <ChatIcon />, label: 'Диалоги' },
  { key: 'users', icon: <UserIcon />, label: 'Пользователи', extra: soon, disabled: true },
  { key: 'commands', icon: <CommandIcon />, label: 'Команды', extra: soon, disabled: true },
];

export function AppMenu() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <Layout.Sider
      width={248}
      collapsedWidth={72}
      breakpoint="xl"
      trigger={null}
      collapsed={collapsed}
      onCollapse={setCollapsed}
    >
      <nav aria-label="Разделы" className={collapsed ? styles.collapsed : styles.nav}>
        <div className={styles.brand}>
          <Logo />
          {!collapsed && <span>Админка бота</span>}
        </div>
        <Menu theme="dark" mode="inline" inlineIndent={14} selectedKeys={['chats']} items={items} />
      </nav>
    </Layout.Sider>
  );
}
