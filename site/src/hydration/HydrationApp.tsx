/*
 * 하이드레이션 검사(scripts/hydration.ts)가 서버와 브라우저에서 똑같이 그리는 틀 — 문서 페이지 하나를 모드와 함께.
 * 사이트 껍데기(Shell)는 빼고 페이지만 그린다: 부품이 서버 그림과 브라우저 첫 그림을 같게 내는지가 목적이라서.
 */
import { createMemoryHistory, createRootRoute, createRoute, createRouter, Outlet, RouterContextProvider } from '@tanstack/react-router';
import { ThemeProvider, type ThemeState } from '@tenseigo/ui/theme/ThemeProvider';
import { findPage } from '../kit/pages.ts';

export type HydrationMode = ThemeState;

function Doc({ path }: { path: string }) {
  const [category = '', slug = ''] = path.split('/').filter(Boolean);
  const page = findPage(category, slug);
  if (!page) return <p>없는 페이지: {path}</p>;
  return (
    <main id="main">
      <article className="mx-auto max-w-[920px] p-6">
        <page.Component />
      </article>
    </main>
  );
}

/**
 * 페이지 안의 Link 가 쓸 라우터 — 주소 하나만 아는 메모리 라우터. 서버·브라우저가 같은 주소로 만든다.
 * 라우터는 문맥만 넘기고(RouterContextProvider) 페이지는 직접 그린다 — RouterProvider 는 서버와 브라우저에서 Suspense 로 감싸는 모양이 달라 그 자체로 어긋난다
 */
export function createHydrationRouter(path: string) {
  const root = createRootRoute({ component: Outlet });
  const doc = createRoute({ getParentRoute: () => root, path: '/$category/$slug' });
  return createRouter({ routeTree: root.addChildren([doc]), history: createMemoryHistory({ initialEntries: [path] }) });
}

export function HydrationApp({ router, path, mode }: { router: ReturnType<typeof createHydrationRouter>; path: string; mode: HydrationMode }) {
  return (
    <ThemeProvider initial={mode} persist={false}>
      <RouterContextProvider router={router}>
        <Doc path={path} />
      </RouterContextProvider>
    </ThemeProvider>
  );
}
