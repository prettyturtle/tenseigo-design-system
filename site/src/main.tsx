import { Toaster } from '@tenseigo/ui/feedback/Toast';
import { ThemeProvider } from '@tenseigo/ui/theme/ThemeProvider';
import { RouterProvider } from '@tanstack/react-router';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { router } from './router.tsx';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <RouterProvider router={router} />
      {/* 전역 토스트는 앱 루트에 하나 — 어느 페이지에서 toast() 를 불러도 여기 쌓인다 */}
      <Toaster />
    </ThemeProvider>
  </StrictMode>,
);
