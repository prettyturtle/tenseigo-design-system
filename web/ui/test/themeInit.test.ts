// 첫 화면 스크립트 — 저장소·쿠키에 모르는 값이 있어도 그대로 걸지 않는다 (parseThemeCookie 와 같은 허용 목록)
import { describe, expect, it } from 'vitest';
import { makeThemeInitScript, themeCookieValue } from '../src/lib/themeInit.ts';

const run = (script: string, { cookie = '', stored = '{}', getItem }: { cookie?: string; stored?: string; getItem?: (k: string) => string | null } = {}) => {
  const dataset: Record<string, string> = {};
  new Function('document', 'localStorage', 'matchMedia', script)({ documentElement: { dataset }, cookie }, { getItem: getItem ?? (() => stored) }, () => ({ matches: false }));
  return dataset;
};

describe('makeThemeInitScript — 값 검사', () => {
  it('저장소의 모르는 밝기·계절·밀도는 버리고 기본값', () => {
    const d = run(makeThemeInitScript({ density: 'site' }), { stored: '{"theme":"purple","season":"monsoon","density":"x","reducedMotion":"yes"}' });
    expect(d.theme).toBe('light');
    expect(['spring', 'summer', 'autumn', 'winter']).toContain(d.season);
    expect(d.density).toBe('site');
    expect(d.motion).toBe('full');
  });
  it('쿠키의 모르는 값도 버린다', () => {
    const d = run(makeThemeInitScript({ cookie: 'tsg' }), { cookie: `tsg=${encodeURIComponent('{"theme":"\\"><b>","season":"winter"}')}` });
    expect(d.theme).toBe('light');
    expect(d.season).toBe('winter');
  });
  it('허용된 값은 그대로', () => {
    const d = run(makeThemeInitScript(), { stored: '{"theme":"dark","season":"autumn","density":"admin","reducedMotion":true}' });
    expect(d).toEqual({ theme: 'dark', season: 'autumn', density: 'admin', motion: 'reduce' });
  });
  it('저장 키에 따옴표가 있어도 스크립트가 깨지지 않고 그 키로 읽는다', () => {
    let asked = '';
    const d = run(makeThemeInitScript({ storageKey: "a'b\"</script>" }), {
      getItem: (k) => {
        asked = k;
        return '{"theme":"dark"}';
      },
    });
    expect(asked).toBe("a'b\"</script>");
    expect(d.theme).toBe('dark');
    expect(makeThemeInitScript({ storageKey: '</script>' })).not.toContain('</script>');
  });
  it('쿠키 값이 허용되면 저장소보다 먼저', () => {
    expect(run(makeThemeInitScript({ cookie: 'tsg' }), { cookie: `tsg=${themeCookieValue({ theme: 'light' })}`, stored: '{"theme":"dark"}' }).theme).toBe('light');
  });
});
