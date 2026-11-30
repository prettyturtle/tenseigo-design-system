// 서버에서 그리는 앱(Next)의 밝기 — 쿠키로 받은 첫 상태로 서버와 브라우저의 첫 그림이 같아야 한다(하이드레이션 불일치 0)
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ThemeToggle } from '../src/actions/ThemeToggle.tsx';
import { makeThemeInitScript, parseThemeCookie, themeCookieValue } from '../src/lib/themeInit.ts';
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
