// 하이드레이션 검사의 브라우저 쪽 — 서버가 그린 HTML 위에서 같은 틀로 이어받고, 어긋나면 window.__hydration 에 남긴다
import { hydrateRoot } from 'react-dom/client';
import '../styles.css';
import { createHydrationRouter, HydrationApp, type HydrationMode } from './HydrationApp.tsx';

interface HydrationState {
  done: boolean;
  /** 서버 그림과 달라 React 가 다시 그린 것(하이드레이션 불일치) */
  mismatches: string[];
  /** 그 밖에 화면이 뜨다 난 오류 */
  errors: string[];
}

declare global {
  interface Window {
    __HYD__: { path: string; mode: HydrationMode };
    __hydration: HydrationState;
  }
}

const state: HydrationState = (window.__hydration = { done: false, mismatches: [], errors: [] });
const { path, mode } = window.__HYD__;
const router = createHydrationRouter(path);
await router.load();
hydrateRoot(document.getElementById('root')!, <HydrationApp router={router} path={path} mode={mode} />, {
  onRecoverableError: (error, info) => state.mismatches.push(`${(error as Error)?.message ?? String(error)}${info.componentStack ?? ''}`),
  onUncaughtError: (error) => state.errors.push((error as Error)?.message ?? String(error)),
});
// 이어받기는 첫 커밋에서 끝난다 — 두 프레임 뒤면 효과(effect)까지 돌았다
requestAnimationFrame(() => requestAnimationFrame(() => (state.done = true)));
