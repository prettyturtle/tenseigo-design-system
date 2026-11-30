import { Toaster } from '@tenseigo/ui/feedback/Toast';
import { ThemeProvider } from '@tenseigo/ui/theme/ThemeProvider';
import { RouterProvider } from '@tanstack/react-router';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { router } from './router.tsx';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* 소개 사이트라 밀도 기본값은 site — 밝기·계절은 저장된 값, 없으면 OS 설정과 오늘 날짜 */}
    <ThemeProvider defaults={{ density: 'site' }}>
      <RouterProvider router={router} />
      <Toaster />
    </ThemeProvider>
  </StrictMode>,
);
