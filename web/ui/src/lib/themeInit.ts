/** ThemeProvider 와 첫 화면 스크립트가 함께 쓰는 저장 키 */
export const STORAGE_KEY = 'tenseigo.theme';

export interface ThemeInitOptions {
  /** 저장 키 — 같은 주소(origin)를 쓰는 다른 화면(예: 메인 사이트와 백오피스)과 기억을 나눌 때. ThemeProvider 의 storageKey 와 같게 */
  storageKey?: string;
  /** 저장된 밀도가 없을 때 쓸 밀도 (기본 app) */
  density?: 'app' | 'site' | 'admin';
  /** 서버에서 그리는 앱의 밝기 쿠키 이름(ThemeProvider 의 cookie 와 같게) — 있으면 쿠키 값이 저장소보다 먼저다. 서버가 쿠키로 그린 첫 화면과 맞추기 위해 */
  cookie?: string;
  /** ThemeProvider defaults.themeMode 와 같게 — 'system' 이면 예전 형식 저장값(themeMode 없이 밝기만)의 밝기 대신 기기 밝기로 그린다 */
  themeMode?: 'system';
}

/** 쿠키 · 저장소에서 받아 주는 값 — ThemeProvider 의 THEMES · SEASONS · DENSITIES 도 이 목록이다 */
export const COOKIE_VALUES = {
  theme: ['light', 'dark'],
  season: ['spring', 'summer', 'autumn', 'winter'],
  density: ['app', 'site', 'admin'],
} as const;

/** 밝기를 고르는 방법 — 'system' 이면 기기(OS)의 밝기를 따라가고, 'light' · 'dark' 면 그 밝기로 고정한다 */
export type ThemeMode = 'system' | 'light' | 'dark';
export const THEME_MODES = ['system', 'light', 'dark'] as const satisfies readonly ThemeMode[];

/** 저장값 · 쿠키에 적힌 고른 방법 — 없거나 모르는 값이면 undefined (0.5.0 이하가 자동으로 적은 예전 형식) */
export const chosenThemeMode = (v: unknown): ThemeMode | undefined => THEME_MODES.find((m) => m === v);

export interface FirstThemeInput {
  /** 저장소(또는 쿠키)에 적힌 값 */
  stored?: { theme?: unknown; themeMode?: unknown };
  /** 첫 화면 스크립트가 <html data-theme> 에 건 값 */
  html?: string;
  /** ThemeProvider defaults */
  defaults?: { theme?: string; themeMode?: string };
  /** 지금 기기가 어두운 화면인지 (prefers-color-scheme: dark). 모르면(서버) 적힌 밝기를 짐작으로 쓴다 */
  osDark?: boolean;
}

/**
 * 첫 밝기와 고른 방법 — 첫 화면 스크립트 · ThemeProvider 가 같은 규칙을 쓴다.
 * 적힌 themeMode(사용자가 고름) > 예전 형식의 밝기(defaults.themeMode 가 'system' 이면 고르지 않은 것으로 보고 기기) > html > defaults.theme > 기기 밝기
 */
export function firstTheme({ stored, html, defaults, osDark }: FirstThemeInput): { theme: (typeof COOKIE_VALUES.theme)[number]; themeMode: ThemeMode } {
  const ok = (v: unknown) => COOKIE_VALUES.theme.find((t) => t === v);
  const last = ok(stored?.theme);
  // system 일 때 적힌 theme 은 마지막으로 본 밝기일 뿐이라, 기기를 아는 곳(브라우저)에서는 쓰지 않는다
  const os = osDark === undefined ? (last ?? ok(html) ?? ok(defaults?.theme) ?? 'light') : osDark ? 'dark' : 'light';
  const mode = chosenThemeMode(stored?.themeMode);
  if (mode === 'system') return { theme: os, themeMode: 'system' };
  if (mode) return { theme: mode, themeMode: mode };
  if (defaults?.themeMode === 'system') return { theme: os, themeMode: 'system' };
  const theme = last ?? ok(html) ?? ok(defaults?.theme) ?? os;
  return { theme, themeMode: theme };
}

/** 스크립트 안에 넣는 값 — `</script>` 로 태그를 닫아 버리지 않게 < 를 이스케이프한다 */
const js = (v: unknown) => JSON.stringify(v).replace(/</g, '\\u003c');

/**
 * <head> 에 그대로 넣는 스크립트를 만든다. 첫 화면이 그려지기 전에 저장된 모드를 <html> 에 걸어 밝기가 번쩍 바뀌지 않게 한다.
 * 기본값은 ThemeProvider 와 같다: OS 밝기, 달로 정한 계절, app 밀도, OS 동작 줄이기. 밝기는 firstTheme 과 같은 규칙 — 저장된 themeMode 가 'light' · 'dark' 면 그 밝기,
 * 'system' 이면 지금 OS 밝기, 없으면(예전 형식) 저장된 밝기 — 단 themeMode: 'system' 을 주면 그때도 OS 밝기.
 */
export function makeThemeInitScript({ storageKey = STORAGE_KEY, density = 'app', cookie, themeMode }: ThemeInitOptions = {}): string {
  // 쿠키가 밝기를 적었으면 themeMode 도 쿠키 것으로 바꾼다 — 쿠키의 light 가 저장소의 system 에 지지 않게
  const fromCookie = cookie
    ? `var c=(document.cookie.match(/(?:^|; )${cookie.replace(/[^\w-]/g, '')}=([^;]*)/)||[])[1];if(c){try{var k=JSON.parse(decodeURIComponent(c));if(k&&(k.theme||k.themeMode))s.themeMode=k.themeMode;for(var p in k)s[p]=k[p];}catch(e){}}`
    : '';
  // 계절 규칙은 modeVars 의 seasonOfMonth 와 같아야 한다 (스크립트 글자라 함수를 부를 수 없어 테스트가 맞춰 본다)
  // 저장소·쿠키는 누구나 고칠 수 있으므로 parseThemeCookie 와 같은 허용 목록에 있는 값만 건다
  return `(function(){try{var d=document.documentElement,s=JSON.parse(localStorage.getItem(${js(storageKey)})||'{}'),m=new Date().getMonth()+1,mq=function(q){return matchMedia(q).matches};if(!s||typeof s!=='object')s={};var A=${js(COOKIE_VALUES)},ok=function(k){var v=s[k];return typeof v==='string'&&A[k].indexOf(v)>=0?v:''};${fromCookie}
var t=s.themeMode;d.dataset.theme=(t==='light'||t==='dark'?t:t==='system'?'':${themeMode === 'system' ? "''" : "ok('theme')"})||(mq('(prefers-color-scheme: dark)')?'dark':'light');
d.dataset.season=ok('season')||(m>=3&&m<=5?'spring':m>=6&&m<=8?'summer':m>=9&&m<=11?'autumn':'winter');
d.dataset.density=ok('density')||${js(density)};
d.dataset.motion=(typeof s.reducedMotion==='boolean'?s.reducedMotion:mq('(prefers-reduced-motion: reduce)'))?'reduce':'full';}catch(e){}})();`;
}

/** 기본 스크립트 (tenseigo.theme · app 밀도) */
export const themeInitScript = makeThemeInitScript();

/** 쿠키에 담는 밝기 상태 — 서버에서 그리는 앱(Next)이 첫 그림을 브라우저와 같게 그리려고 읽는다 */
export interface ThemeCookieState {
  /** 마지막으로 그린 밝기. themeMode 가 'system' 이면 서버가 첫 그림에 쓰는 짐작일 뿐이고 브라우저는 기기 밝기로 맞춘다 */
  theme?: 'light' | 'dark';
  /** 사용자가 고른 방법 — 'system' 이면 기기 밝기를 따라가고, 'light' · 'dark' 면 그 밝기로 고정. 없으면 고르기 전에 자동으로 적은 값(예전 형식) */
  themeMode?: ThemeMode;
  season?: 'spring' | 'summer' | 'autumn' | 'winter';
  density?: 'app' | 'site' | 'admin';
  reducedMotion?: boolean;
}

/** 쿠키 값 (encodeURIComponent 한 JSON) */
export function themeCookieValue(s: ThemeCookieState): string {
  return encodeURIComponent(JSON.stringify(s));
}

/** 쿠키 값 → 상태. 모르는 값·깨진 값은 버린다 (서버가 믿고 그리므로) */
export function parseThemeCookie(value: string | undefined): ThemeCookieState {
  if (!value) return {};
  let raw: Record<string, unknown>;
  try {
    raw = JSON.parse(decodeURIComponent(value)) as Record<string, unknown>;
  } catch {
    return {};
  }
  if (!raw || typeof raw !== 'object') return {};
  const out: ThemeCookieState = {};
  for (const k of ['theme', 'season', 'density'] as const) {
    const v = raw[k];
    if (typeof v === 'string' && (COOKIE_VALUES[k] as readonly string[]).includes(v)) (out as Record<string, string>)[k] = v;
  }
  const mode = chosenThemeMode(raw.themeMode);
  if (mode) out.themeMode = mode;
  if (typeof raw.reducedMotion === 'boolean') out.reducedMotion = raw.reducedMotion;
  return out;
}

export interface FirstDensityInput {
  /** ThemeProvider defaults.density */
  want?: string;
  /** 저장소에 저장된 밀도 */
  stored?: string;
  /** 첫 화면 스크립트가 <html data-density> 에 건 값 */
  html?: string;
  /** 쿠키에서 읽은 initial.density */
  initial?: string;
  storageKey: string;
}

/**
 * 첫 밀도와, defaults.density 와 다르게 그렸을 때의 경고 문구(아니면 null). 우선순위는 ThemeProvider 와 같다 — initial > 저장값 > html > defaults > app.
 * 저장값 · 쿠키는 ThemeProvider 가 앞서 그린 밀도를 적은 것일 수 있어, 그때도 첫 화면 스크립트를 함께 의심하게 한다
 */
export function firstDensity({ want, stored, html, initial, storageKey }: FirstDensityInput): { density: (typeof COOKIE_VALUES.density)[number]; warning: string | null } {
  const ok = (v: string | undefined) => COOKIE_VALUES.density.find((d) => d === v);
  const density = ok(initial) ?? ok(stored) ?? ok(html) ?? ok(want) ?? 'app';
  if (want === undefined || want === density) return { density, warning: null };
  const script = `첫 화면 스크립트가 makeThemeInitScript({ density: '${want}' }) 인지 확인하세요 — 아니면 스크립트의 밀도가 이겨요.`;
  const causes = ok(initial)
    ? [`쿠키(initial)에 '${density}' 이 적혀 있어요. 사용자가 직접 고른 값이 아니라면 앞서 그린 밀도가 적힌 것이에요.`, script]
    : ok(stored)
      ? [`저장된 값(storageKey '${storageKey}')에 '${density}' 이 남아 있어요. 사용자가 직접 고른 값이 아니라면 앞서 그린 밀도가 적힌 것이니 저장값을 지우세요.`, script]
      : [script];
  return { density, warning: [`ThemeProvider: defaults.density 는 '${want}' 인데 '${density}' 으로 그렸어요.`, ...causes].join('\n') };
}
