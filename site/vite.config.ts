/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import { tenseigoFavicon } from '@tenseigo/ui/lib/favicon';
import { themeInitScript } from '@tenseigo/ui/lib/themeInit';
import react from '@vitejs/plugin-react';
import { defaultClientConditions, defaultServerConditions, defineConfig } from 'vite';

// 워크스페이스 안에서는 @tenseigo/ui 의 원본(src)을 바로 읽는다 — 빌드 없이 고친 게 바로 보이게. npm 으로 받는 쪽은 이 조건이 없어 dist 를 받는다
const SOURCE = 'tenseigo-source';

export default defineConfig({
  // GitHub Pages 는 https://<계정>.github.io/<저장소>/ 아래에 올라간다 — 배포 워크플로가 SITE_BASE=/tenseigo-design-system/ 로 빌드한다. 로컬은 /
  base: process.env.SITE_BASE ?? '/',
  plugins: [
    react(),
    tailwindcss(),
    tenseigoFavicon(),
    {
      name: 'tenseigo-theme-init',
      // 첫 그림 전에 저장된 모드를 <html> 에 건다 (밝기 번쩍임 방지)
      transformIndexHtml: () => [{ tag: 'script', children: themeInitScript, injectTo: 'head-prepend' }],
    },
  ],
  resolve: { conditions: [SOURCE, ...defaultClientConditions] },
  ssr: { resolve: { conditions: [SOURCE, ...defaultServerConditions] } },
  server: { port: 5190, strictPort: true },
  // 페이지를 모두 한 번에 싣는 문서 사이트라 큰 묶음이 정상이다
  build: { chunkSizeWarningLimit: 2000 },
  preview: { port: 5191 },
  test: { include: ['test/**/*.test.ts'] },
});
