// 밝기 「시스템 설정」(themeMode 'system') — 기기 밝기를 따라간다. 예전 저장값 · 기본 첫 그림은 그대로여야 한다
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ThemeToggle } from '../src/actions/ThemeToggle.tsx';
import { firstTheme, makeThemeInitScript, parseThemeCookie, THEME_MODES, themeCookieValue } from '../src/lib/themeInit.ts';
import { ThemeProvider, THEMES, useTheme, type ThemeProviderProps } from '../src/theme/ThemeProvider.tsx';

const run = (script: string, { cookie = '', stored = '{}', dark = false } = {}) => {
  const dataset: Record<string, string> = {};
  new Function('document', 'localStorage', 'matchMedia', script)({ documentElement: { dataset }, cookie }, { getItem: () => stored }, (q: string) => ({ matches: dark && q.includes('dark') }));
  return dataset;
};

describe('첫 화면 스크립트 — 기본 결과는 예전과 같다', () => {
  it.each([
    ['빈 저장소 · 밝은 기기', {}, 'light'],
    ['빈 저장소 · 어두운 기기', { dark: true }, 'dark'],
    ['예전 저장값 dark · 밝은 기기', { stored: '{"theme":"dark","season":"winter","density":"app"}' }, 'dark'],
    ['예전 저장값 light · 어두운 기기', { stored: '{"theme":"light"}', dark: true }, 'light'],
  ] as const)('%s', (_n, env, theme) => {
    expect(run(makeThemeInitScript(), env).theme).toBe(theme);
    expect(run(makeThemeInitScript({ cookie: 'tsg' }), env).theme).toBe(theme);
  });
});

describe('첫 화면 스크립트 — system', () => {
  it('저장값이 system 이면 적힌 밝기 대신 지금 기기 밝기', () => {
    const s = makeThemeInitScript();
    expect(run(s, { stored: '{"themeMode":"system","theme":"dark"}' }).theme).toBe('light');
    expect(run(s, { stored: '{"themeMode":"system","theme":"light"}', dark: true }).theme).toBe('dark');
  });
  it('쿠키가 system 이면 기기 밝기, 쿠키가 밝기를 골랐으면 저장소의 system 을 이긴다', () => {
    const s = makeThemeInitScript({ cookie: 'tsg' });
    expect(run(s, { cookie: `tsg=${themeCookieValue({ themeMode: 'system', theme: 'light' })}`, dark: true }).theme).toBe('dark');
    expect(run(s, { cookie: `tsg=${themeCookieValue({ theme: 'light' })}`, stored: '{"themeMode":"system","theme":"dark"}', dark: true }).theme).toBe('light');
    expect(run(s, { cookie: `tsg=${themeCookieValue({ themeMode: 'system', theme: 'dark' })}`, stored: '{"theme":"dark"}' }).theme).toBe('light');
  });
  it('모르는 themeMode 는 버리고 예전 규칙', () => {
    expect(run(makeThemeInitScript(), { stored: '{"themeMode":"auto","theme":"dark"}' }).theme).toBe('dark');
  });
});

describe('firstTheme — 첫 밝기와 고른 방법', () => {
  it('예전 규칙 그대로: 저장값 > html > defaults.theme > 기기, 고른 방법은 그 밝기', () => {
    expect(firstTheme({ osDark: true })).toEqual({ theme: 'dark', themeMode: 'dark' });
    expect(firstTheme({ stored: { theme: 'light' }, html: 'dark', osDark: true })).toEqual({ theme: 'light', themeMode: 'light' });
    expect(firstTheme({ html: 'dark', defaults: { theme: 'light' }, osDark: false })).toEqual({ theme: 'dark', themeMode: 'dark' });
    expect(firstTheme({ defaults: { theme: 'dark' }, osDark: false })).toEqual({ theme: 'dark', themeMode: 'dark' });
  });
  it('저장값이 system 이면 기기 밝기를 따라간다', () => {
    expect(firstTheme({ stored: { themeMode: 'system', theme: 'light' }, html: 'light', osDark: true })).toEqual({ theme: 'dark', themeMode: 'system' });
  });
  it('defaults.themeMode 가 system 이면 저장값이 없을 때만 기기를 따라간다', () => {
    expect(firstTheme({ defaults: { themeMode: 'system' }, osDark: true })).toEqual({ theme: 'dark', themeMode: 'system' });
    expect(firstTheme({ defaults: { themeMode: 'system' }, stored: { theme: 'light' }, osDark: true })).toEqual({ theme: 'light', themeMode: 'light' });
  });
  it('모르는 값은 건너뛴다', () => {
    expect(firstTheme({ stored: { themeMode: 'auto', theme: 'purple' }, defaults: { themeMode: 'x' }, osDark: true })).toEqual({ theme: 'dark', themeMode: 'dark' });
  });
});

describe('쿠키 — themeMode', () => {
  it('system 은 남기고 모르는 값은 버린다', () => {
    expect(parseThemeCookie(themeCookieValue({ themeMode: 'system', theme: 'dark', season: 'spring' }))).toEqual({ themeMode: 'system', theme: 'dark', season: 'spring' });
    expect(parseThemeCookie(encodeURIComponent('{"themeMode":"auto","theme":"light"}'))).toEqual({ theme: 'light' });
    expect(parseThemeCookie(encodeURIComponent('{"themeMode":"dark"}'))).toEqual({});
  });
});

describe('ThemeProvider 서버 그림', () => {
  function Probe() {
    const { theme, themeMode } = useTheme();
    return createElement('i', null, `${themeMode}/${theme}`);
  }
  const html = (props: Omit<ThemeProviderProps, 'children'>) => renderToString(createElement(ThemeProvider, { ...props, children: [createElement(Probe, { key: 'p' }), createElement(ThemeToggle, { key: 't' })] }));

  it('목록 — THEMES 는 그대로 두 값', () => {
    expect([...THEMES]).toEqual(['light', 'dark']);
    expect([...THEME_MODES]).toEqual(['system', 'light', 'dark']);
  });
  it('기본(쿠키 없음)은 밝은 화면 · 고른 밝기 light — defaults system 이어도 서버 그림의 토글은 같다', () => {
    const plain = html({ initial: {} });
    expect(plain).toContain('light/light');
    expect(plain).toContain('aria-pressed="false"');
    const sys = html({ initial: {}, defaults: { themeMode: 'system' } });
    expect(sys).toContain('system/light');
    expect(sys.replace('system/light', 'light/light')).toBe(plain);
  });
  it('system 쿠키는 적힌 밝기로 그리고 고른 방법은 system', () => {
    expect(html({ initial: parseThemeCookie(themeCookieValue({ themeMode: 'system', theme: 'dark' })) })).toMatch(/system\/dark.*aria-pressed="true"/);
  });
  it('밝기만 적힌 예전 쿠키는 그 밝기를 고른 것 — defaults system 보다 먼저', () => {
    expect(html({ initial: { theme: 'dark' }, defaults: { themeMode: 'system' } })).toContain('dark/dark');
  });
  it('initial 없이 그리는 서버 그림도 defaults 를 따른다', () => {
    expect(html({ defaults: { themeMode: 'system' } })).toContain('system/light');
    expect(html({ defaults: { themeMode: 'dark' } })).toContain('dark/dark');
    expect(html({})).toContain('light/light');
  });
  it('Provider 밖에서는 light/light', () => {
    expect(renderToString(createElement(Probe))).toContain('light/light');
  });
});
