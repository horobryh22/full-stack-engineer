import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { XProvider } from '@ant-design/x';
import { QueryClientProvider } from '@tanstack/react-query';
import ruRU from 'antd/locale/ru_RU';
import 'antd/dist/reset.css';
import { App } from './app/app.tsx';
import { queryClient } from './app/query-client.ts';
import { theme } from './app/theme.ts';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <XProvider locale={ruRU} theme={theme}>
        <App />
      </XProvider>
    </QueryClientProvider>
  </StrictMode>,
);
