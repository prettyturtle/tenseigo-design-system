/**
 * 하이드레이션 검사 — `pnpm --filter @tenseigo/design hydration`
 *   문서 페이지마다 Node 에서 서버 그림(renderToString)을 만들고, 진짜 Chrome 이 그 위에서 이어받게(hydrateRoot) 한다.
 *   React 가 "서버 그림과 다르다"고 알리면(onRecoverableError) 실패다. 쓰는 앱(Next 등)에서 하이드레이션 경고가 날 부품을 미리 잡는다.
 *
 *   서버와 브라우저를 일부러 어긋나게 둔다 — 실제 서비스에서 그렇기 때문:
 *   - 시간대: 서버 UTC · 브라우저 서울 / 로스앤젤레스 → 시간대를 정하지 않은 날짜 그리기
 *   - 시각: 브라우저가 90초 뒤 → 렌더 중 new Date() · Date.now()
 *   - 언어: 브라우저 ko-KR / ja-JP → 언어를 정하지 않은 toLocale* · Intl
 *   - 서버엔 window · localStorage · matchMedia 가 없다 → 렌더 중 브라우저 기능
 *   두 조합: 밝게(봄 · app) · 어둡게(겨울 · admin).
 *
 * 옵션: HYDRATION_ONLY=<경로 일부> (특정 페이지만)
 */
process.env.TZ = 'UTC';
process.env.NODE_ENV = 'development'; // 서버 쪽 React 도 개발판 — 어긋남 메시지가 자세하다

import { existsSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
// 자동화 전용 Chrome(CHROME_PATH)이 있으면 그것을 쓴다 — 사용자의 Chrome 앱을 화면 없이 띄우면 macOS 가 켜진 Chrome 으로 여겨 사용자가 눌러도 창이 안 뜬다
const chromeLaunch = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' };
import { build } from 'vite';
import type { HydrationMode } from '../src/hydration/HydrationApp.tsx';

const site = join(import.meta.dirname, '..');
// 서버 묶음이 node_modules 의 의존성을 찾을 수 있게 site 안에 둔다(.gitignore)
const out = join(site, '.hydration');
const ONLY = process.env.HYDRATION_ONLY;

const COMBOS: { name: string; mode: HydrationMode; timezoneId: string; locale: string }[] = [
  { name: '밝게 · 서울 · ko-KR', mode: { theme: 'light', season: 'spring', density: 'app', reducedMotion: false }, timezoneId: 'Asia/Seoul', locale: 'ko-KR' },
  { name: '어둡게 · 로스앤젤레스 · ja-JP', mode: { theme: 'dark', season: 'winter', density: 'admin', reducedMotion: true }, timezoneId: 'America/Los_Angeles', locale: 'ja-JP' },
];

console.log('▸ 빌드 (브라우저 · 서버)');
rmSync(out, { recursive: true, force: true });
const common = { root: site, configFile: join(site, 'vite.config.ts'), mode: 'development', logLevel: 'warn' as const, define: { 'process.env.NODE_ENV': JSON.stringify('development') } };
await build({ ...common, build: { outDir: join(out, 'client'), emptyOutDir: true, minify: false, chunkSizeWarningLimit: 100_000, rollupOptions: { input: join(site, 'hydration.html') } } });
await build({ ...common, build: { ssr: join(site, 'src/hydration/server.tsx'), outDir: join(out, 'server'), emptyOutDir: true, minify: false } });

const server = (await import(pathToFileURL(join(out, 'server/server.js')).href)) as { paths: string[]; render: (path: string, mode: HydrationMode) => Promise<string> };
const template = readFileSync(join(out, 'client/hydration.html'), 'utf8');
const targets = ONLY ? server.paths.filter((p) => p.includes(ONLY)) : server.paths;

const TYPES: Record<string, string> = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.webm': 'video/webm', '.vtt': 'text/vtt', '.woff2': 'font/woff2' };
const serverErrors = new Map<string, string>();

const http = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://x');
  if (url.pathname === '/__hydration') {
    const path = url.searchParams.get('p') ?? '/';
    const combo = COMBOS[Number(url.searchParams.get('m'))]!;
    let html: string;
    try {
      html = await server.render(path, combo.mode);
    } catch (e) {
      serverErrors.set(`${combo.name} ${path}`, (e as Error).stack ?? String(e));
      html = '';
    }
    const m = combo.mode;
    const data = JSON.stringify({ path, mode: m }).replace(/</g, '\\u003c');
    const body = template
      .replace('<!--ssr-->', html)
      .replace('<html lang="ko">', `<html lang="ko" data-theme="${m.theme}" data-season="${m.season}" data-density="${m.density}" data-motion="${m.reducedMotion ? 'reduce' : 'full'}">`)
      .replace('</head>', `<script>window.__HYD__=${data}</script></head>`);
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(body);
    return;
  }
  const file = join(out, 'client', decodeURIComponent(url.pathname));
  if (file.startsWith(join(out, 'client')) && existsSync(file) && extname(file)) {
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
    res.end(readFileSync(file));
    return;
  }
  res.writeHead(404);
  res.end();
});
await new Promise<void>((r) => http.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${(http.address() as AddressInfo).port}`;

/** React 의 긴 설명에서 실제로 다른 줄(+ 브라우저 · - 서버)과 그 바로 위 부품 줄만 남긴다 */
function diffLines(message: string): string[] {
  const lines = message.split('\n');
  const at = lines.findIndex((l) => l.includes('react.dev/link/hydration-mismatch'));
  if (at < 0) return lines.slice(0, 3);
  // 링크 아래가 부품 나무와 +(브라우저) · -(서버) 차이 — 차이 줄 둘레만
  const tree = lines.slice(at + 1).filter((l) => l.trim());
  const first = tree.findIndex((l) => /^[+-]/.test(l));
  return first < 0 ? tree.slice(0, 12) : tree.slice(Math.max(0, first - 3), first + 6);
}

const failures: string[] = [];
const browser = await chromium.launch(chromeLaunch);
try {
  for (const [i, combo] of COMBOS.entries()) {
    console.log(`▸ ${combo.name} — ${targets.length}페이지`);
    const ctx = await browser.newContext({ timezoneId: combo.timezoneId, locale: combo.locale, viewport: { width: 1280, height: 900 } });
    // 브라우저 시계를 서버보다 90초 뒤로 — 렌더 중에 지금 시각을 읽으면 서버와 다른 글이 나온다
    await ctx.clock.install({ time: Date.now() + 90_000 });
    const page = await ctx.newPage();
    const pageErrors: string[] = [];
    page.on('pageerror', (e) => pageErrors.push(e.message));
    let bad = 0;
    for (const path of targets) {
      pageErrors.length = 0;
      await page.goto(`${base}/__hydration?p=${encodeURIComponent(path)}&m=${i}`);
      const done = await page
        .waitForFunction(() => window.__hydration?.done, null, { timeout: 10_000 })
        .then(() => true)
        .catch(() => false);
      const r = await page.evaluate(() => window.__hydration ?? { done: false, mismatches: [], errors: [] });
      const serverError = serverErrors.get(`${combo.name} ${path}`);
      const problems = [
        ...(serverError ? [`서버 그림 실패: ${serverError.split('\n').slice(0, 3).join(' ')}`] : []),
        ...r.mismatches.map((m) => `서버 그림과 다름:\n      ${diffLines(m).join('\n      ')}`),
        ...r.errors.map((m) => `오류: ${m}`),
        ...(!done ? [`이어받기가 끝나지 않음${pageErrors.length ? ` — ${pageErrors.join(' | ')}` : ''}`] : []),
      ];
      if (problems.length) {
        bad++;
        failures.push(`[${combo.name}] ${path}`);
        console.log(`  ✗ ${path}\n    ${problems.join('\n    ')}`);
      }
    }
    if (!bad) console.log(`  ✓ ${targets.length}페이지 모두 서버 그림과 같음`);
    await ctx.close();
  }
} finally {
  await browser.close();
  http.close();
}

if (failures.length) {
  console.log(`\n✗ 하이드레이션 어긋남 ${failures.length}건`);
  process.exit(1);
}
console.log('\n✓ 하이드레이션 어긋남 0');
