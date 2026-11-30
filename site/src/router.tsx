import { ChangelogPage } from './changelog/ChangelogPage.tsx';
import { createRootRoute, createRoute, createRouter, Link, useParams } from '@tanstack/react-router';
import { Component, useEffect, type ErrorInfo, type ReactNode } from 'react';
import { Home } from './home/Home.tsx';
import { findPage } from './kit/pages.ts';
import { Shell } from './shell/Shell.tsx';

function NotFound() {
  return (
    <div className="py-24">
      <h1 className="text-[28px] font-bold">페이지가 없어요</h1>
      <p className="mt-2 text-text-muted">
        주소를 확인하거나{' '}
        <Link to="/" className="font-semibold text-accent-strong underline underline-offset-4">
          개요
        </Link>
        로 돌아가세요.
      </p>
    </div>
  );
}

/** 한 페이지가 깨져도 사이트 전체가 멈추지 않게 */
class PageBoundary extends Component<{ children: ReactNode; file: string }, { error?: Error }> {
  state: { error?: Error } = {};
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[${this.props.file}]`, error, info.componentStack);
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert" className="rounded-lg bg-danger-soft p-6 text-danger">
        <b>이 페이지를 그리다 오류가 났어요.</b>
        <pre className="mt-2 font-mono text-[12px] whitespace-pre-wrap">{`${this.props.file}\n${this.state.error.message}`}</pre>
      </div>
    );
  }
}

const rootRoute = createRootRoute({ component: Shell, notFoundComponent: NotFound });
const indexRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: Home });
const changelogRoute = createRoute({ getParentRoute: () => rootRoute, path: '/changelog', component: ChangelogPage });
const docRoute = createRoute({ getParentRoute: () => rootRoute, path: '/$category/$slug', component: DocRoute });

function DocRoute() {
  const { category, slug } = useParams({ from: '/$category/$slug' });
  const page = findPage(category, slug);
  useEffect(() => {
    document.title = page ? `${page.meta.title} — Tenseigo Design` : 'Tenseigo Design';
  }, [page]);
  if (!page) return <NotFound />;
  return (
    <article className="mx-auto max-w-[920px]">
      <PageBoundary key={page.path} file={page.file}>
        <page.Component />
      </PageBoundary>
    </article>
  );
}

export const router = createRouter({
  routeTree: rootRoute.addChildren([indexRoute, changelogRoute, docRoute]),
  // GitHub Pages 처럼 하위 경로에 올릴 때 (vite.config 의 base — SITE_BASE 로 정한다)
  basepath: import.meta.env.BASE_URL,
  scrollRestoration: true,
  defaultPreload: 'intent',
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
