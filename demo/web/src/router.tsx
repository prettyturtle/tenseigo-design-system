import { createRootRoute, createRoute, createRouter } from '@tanstack/react-router';
import { Layout, NotFound } from './Layout.tsx';
import { About } from './pages/About.tsx';
import { Contact } from './pages/Contact.tsx';
import { Features } from './pages/Features.tsx';
import { Home } from './pages/Home.tsx';
import { Pricing } from './pages/Pricing.tsx';

const root = createRootRoute({ component: Layout, notFoundComponent: NotFound });
const page = (path: string, component: () => React.ReactNode) => createRoute({ getParentRoute: () => root, path, component });

export const router = createRouter({
  routeTree: root.addChildren([page('/', Home), page('/features', Features), page('/pricing', Pricing), page('/about', About), page('/contact', Contact)]),
  // GitHub Pages 의 하위 경로(/tenseigo-design-system/demo/)에서도 같은 주소 규칙으로
  basepath: import.meta.env.BASE_URL,
  scrollRestoration: true,
  defaultPreload: 'intent',
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
