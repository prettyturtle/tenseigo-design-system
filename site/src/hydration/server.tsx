// 하이드레이션 검사의 서버 쪽 — scripts/hydration.ts 가 SSR 로 빌드해 Node 에서 부른다
import { renderToString } from 'react-dom/server';
import { pages } from '../kit/pages.ts';
import { createHydrationRouter, HydrationApp, type HydrationMode } from './HydrationApp.tsx';

export const paths = pages.map((p) => p.path);

export async function render(path: string, mode: HydrationMode): Promise<string> {
  const router = createHydrationRouter(path);
  await router.load();
  return renderToString(<HydrationApp router={router} path={path} mode={mode} />);
}
