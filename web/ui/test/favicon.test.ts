import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FAVICON_FILE, faviconHref, faviconSvg } from '../src/lib/favicon.ts';

// 저장소의 모든 HTML(앱·문서·시안·테스트 페이지)은 공용 파비콘 한 장을 쓴다 — DESIGN.md 3장 "파비콘"
const ROOT = resolve(import.meta.dirname, '../../..');
const CANON = FAVICON_FILE.pathname;
const SKIP = new Set(['node_modules', '.git', '.next', '.claude', '.hako', '.tools', '.turbo', 'dist', 'build', '.hydration', '.release']);
// 아직 옮기지 않은 곳 — 옮기면 여기서 지운다
const PENDING = new Set<string>();

function walk(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const files = walk(ROOT);
const rel = (p: string) => relative(ROOT, p);
const same = (p: string) => readFileSync(p, 'utf8').trim() === faviconSvg;

describe('공용 파비콘', () => {
  it('데이터 주소가 원본 그림 그대로', () => {
    expect(decodeURIComponent(faviconHref.replace('data:image/svg+xml,', ''))).toBe(faviconSvg);
  });

  // 복사본이 하나도 없어도 된다 — 지금 저장소의 페이지는 모두 원본을 직접 가리키거나 tenseigoFavicon() 으로 넣는다
  it('파비콘 복사본(app/icon.svg, public/favicon.svg)이 있다면 원본과 같다', () => {
    const copies = files.filter((p) => /(^|\/)(favicon\.svg|icon\.svg)$/.test(p) && p !== CANON && !p.includes('/src/assets/'));
    for (const p of copies) expect(same(p), `${rel(p)} 가 web/ui/brand/favicon.svg 와 다름`).toBe(true);
  });

  for (const html of files.filter((p) => p.endsWith('.html'))) {
    const name = rel(html);
    if (PENDING.has(name)) continue;
    it(name, () => {
      const src = readFileSync(html, 'utf8');
      const links = [...src.matchAll(/<link\b[^>]*\brel="(?:shortcut )?icon"[^>]*>/g)].map((m) => m[0]);
      if (links.length === 0) {
        // Vite 앱은 index.html 대신 설정에서 넣는다
        const config = join(dirname(html), 'vite.config.ts');
        expect(existsSync(config) && readFileSync(config, 'utf8').includes('tenseigoFavicon()'), `${name}: 파비콘 없음 — <link rel="icon"> 또는 vite.config 의 tenseigoFavicon()`).toBe(true);
        return;
      }
      expect(links, `${name}: 파비콘 링크는 하나만`).toHaveLength(1);
      const href = /\bhref="([^"]+)"/.exec(links[0]!)?.[1] ?? '';
      const target = href.startsWith('/') ? join(dirname(html), 'public', href) : resolve(dirname(html), href);
      expect(existsSync(target) && same(target), `${name}: ${href} 가 공용 파비콘이 아님`).toBe(true);
    });
  }
});
