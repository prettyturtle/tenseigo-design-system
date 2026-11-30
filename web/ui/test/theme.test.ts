// 서버에서 그리는 앱(Next)의 밝기 — 쿠키로 받은 첫 상태로 서버와 브라우저의 첫 그림이 같아야 한다(하이드레이션 불일치 0)
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ThemeToggle } from '../src/actions/ThemeToggle.tsx';
import { isProduction } from '../src/lib/env.ts';
import { firstDensity, makeThemeInitScript, parseThemeCookie, themeCookieValue } from '../src/lib/themeInit.ts';
import { ThemeProvider } from '../src/theme/ThemeProvider.tsx';

describe('theme cookie', () => {
  it('round-trips the theme state and ignores unknown or broken values', () => {
    const v = themeCookieValue({ theme: 'dark', season: 'autumn', density: 'admin', reducedMotion: true });
    expect(parseThemeCookie(v)).toEqual({ theme: 'dark', season: 'autumn', density: 'admin', reducedMotion: true });
    expect(parseThemeCookie(themeCookieValue({ theme: 'light', season: 'spring', density: 'admin' }))).toEqual({ theme: 'light', season: 'spring', density: 'admin' });
    expect(parseThemeCookie(encodeURIComponent('{"theme":"purple","season":"spring"}'))).toEqual({ season: 'spring' });
    expect(parseThemeCookie('%7Bnot json')).toEqual({});
    expect(parseThemeCookie(undefined)).toEqual({});
  });

  it('server render uses the cookie state, so the toggle matches what the browser will draw', () => {
    const html = renderToString(createElement(ThemeProvider, { initial: { theme: 'dark' }, defaults: { density: 'admin' }, children: createElement(ThemeToggle, { label: '어두운 화면' }) }));
    expect(html).toContain('aria-pressed="true"');
    const light = renderToString(createElement(ThemeProvider, { initial: {}, children: createElement(ThemeToggle, { label: '어두운 화면' }) }));
    expect(light).toContain('aria-pressed="false"');
  });
});

describe('첫 화면 스크립트 — 쿠키가 있으면 쿠키가 이긴다', () => {
  const run = (script: string, { cookie = '', stored = '{}', dark = false } = {}) => {
    const dataset: Record<string, string> = {};
    const env = {
      document: { documentElement: { dataset }, cookie },
      localStorage: { getItem: () => stored },
      matchMedia: (q: string) => ({ matches: dark && q.includes('dark') }),
    };
    new Function('document', 'localStorage', 'matchMedia', script)(env.document, env.localStorage, env.matchMedia);
    return dataset;
  };
  it('쿠키가 어두움이면 저장소가 비어 있어도 어두움', () => {
    const s = makeThemeInitScript({ storageKey: 'k', density: 'admin', cookie: 'tsg' });
    expect(run(s, { cookie: `a=1; tsg=${themeCookieValue({ theme: 'dark' })}` }).theme).toBe('dark');
  });
  it('쿠키가 저장소보다 먼저', () => {
    const s = makeThemeInitScript({ storageKey: 'k', cookie: 'tsg' });
    expect(run(s, { cookie: `tsg=${themeCookieValue({ theme: 'light' })}`, stored: '{"theme":"dark"}' }).theme).toBe('light');
  });
  it('쿠키가 없으면 지금처럼 저장소 → OS', () => {
    const s = makeThemeInitScript({ storageKey: 'k', cookie: 'tsg' });
    expect(run(s, { stored: '{"theme":"dark"}' }).theme).toBe('dark');
    expect(run(s, { dark: true }).theme).toBe('dark');
    expect(run(makeThemeInitScript(), { cookie: `tsg=${themeCookieValue({ theme: 'dark' })}` }).theme).toBe('light');
  });
});

describe('밀도 경고 판정 — defaults.density 와 실제로 그린 밀도가 다를 때', () => {
  const k = 'tsg';
  it.each([
    ['스크립트가 app 을 걸고 defaults 가 admin', { want: 'admin', html: 'app' }, 'app', 'makeThemeInitScript'],
    ['저장값이 남아 있음', { want: 'admin', stored: 'site', html: 'site' }, 'site', "storageKey 'tsg'"],
    ['쿠키가 이김', { want: 'admin', initial: 'site', stored: 'app', html: 'app' }, 'site', '쿠키'],
  ] as const)('%s → 이긴 쪽 원인과 스크립트 확인을 함께 말한다', (_n, input, density, cause) => {
    const r = firstDensity({ ...input, storageKey: k });
    expect(r.density).toBe(density);
    const lines = r.warning?.split('\n') ?? [];
    expect(lines[1]).toContain(cause);
    expect(lines.at(-1)).toContain("makeThemeInitScript({ density: 'admin' })");
  });
  it('스크립트만 어긋나면 스크립트 한 줄만, 사용자가 고른 값이라고 단정하지 않는다', () => {
    const onlyScript = firstDensity({ want: 'admin', html: 'app', storageKey: k }).warning ?? '';
    expect(onlyScript.split('\n')).toHaveLength(2);
    expect(onlyScript).not.toContain('쿠키');
    expect(firstDensity({ want: 'admin', stored: 'app', html: 'app', storageKey: k }).warning).not.toContain('그대로 둬도');
  });
  it('일치하거나 defaults.density 가 없으면 null', () => {
    expect(firstDensity({ want: 'admin', html: 'admin', storageKey: k })).toEqual({ density: 'admin', warning: null });
    expect(firstDensity({ want: 'admin', storageKey: k })).toEqual({ density: 'admin', warning: null });
    expect(firstDensity({ html: 'site', storageKey: k })).toEqual({ density: 'site', warning: null });
    expect(firstDensity({ storageKey: k })).toEqual({ density: 'app', warning: null });
  });
  it('모르는 값은 건너뛴다', () => {
    expect(firstDensity({ want: 'admin', stored: 'x', html: 'y', initial: 'z', storageKey: k }).density).toBe('admin');
  });
});

describe('밀도 경고 — ThemeProvider 연결', () => {
  afterEach(() => vi.restoreAllMocks());
  it('서버 그림은 효과를 돌리지 않으므로 조용하다', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderToString(createElement(ThemeProvider, { initial: {}, defaults: { density: 'admin' }, children: null }));
    expect(warn).not.toHaveBeenCalled();
  });
});

describe('isProduction', () => {
  const env = process.env.NODE_ENV;
  afterEach(() => {
    process.env.NODE_ENV = env;
  });
  it('NODE_ENV 가 production 이면 true, development 면 false', () => {
    process.env.NODE_ENV = 'production';
    expect(isProduction()).toBe(true);
    process.env.NODE_ENV = 'development';
    expect(isProduction()).toBe(false);
  });
});
