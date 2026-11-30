import tailwindcss from '@tailwindcss/vite';
import { tenseigoFavicon } from '@tenseigo/ui/lib/favicon';
import { makeThemeInitScript } from '@tenseigo/ui/lib/themeInit';
import react from '@vitejs/plugin-react';
import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig } from 'vite';
import { ROUTES } from './src/paths.ts';

// GitHub Pages 는 https://prettyturtle.github.io/tenseigo-design-system/demo/ 아래 — 배포 워크플로가 DEMO_BASE 로 준다. 로컬은 /
const base = process.env.DEMO_BASE ?? '/';

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    tenseigoFavicon(),
    // 첫 그림 전에 저장된 밝기·계절을 <html> 에 건다 (소개 사이트라 기본 밀도는 site)
    { name: 'theme-init', transformIndexHtml: () => [{ tag: 'script', children: makeThemeInitScript({ density: 'site' }), injectTo: 'head-prepend' }] },
    {
      // 정적 호스팅(GitHub Pages)에서 /pricing 처럼 바로 들어오거나 새로고침해도 앱이 뜨게, 주소마다 index.html 을 둔다
      name: 'route-pages',
      apply: 'build',
      writeBundle(options) {
        const dir = options.dir!;
        for (const route of ROUTES.filter(Boolean)) {
          mkdirSync(join(dir, route), { recursive: true });
          copyFileSync(join(dir, 'index.html'), join(dir, route, 'index.html'));
        }
      },
    },
  ],
  server: { port: 5310 },
  preview: { port: 5311 },
});
