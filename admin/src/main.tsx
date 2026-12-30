import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { XProvider } from '@ant-design/x';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ruRU from 'antd/locale/ru_RU';
import { App } from './app.tsx';

// The owner updates the data by reloading the page (docs/specs/06-admin-chat-history.md, AC-4).
const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: false, retry: 1 } },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <XProvider locale={ruRU}>
        <App />
      </XProvider>
    </QueryClientProvider>
  </StrictMode>,
);
