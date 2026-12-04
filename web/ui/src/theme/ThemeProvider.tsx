'use client';
import type { Density, Season, Theme } from '@tenseigo/design-tokens';
import { seasonOfMonth } from '../lib/modeVars.ts';
import { isProduction } from '../lib/env.ts';
import { chosenThemeMode, COOKIE_VALUES, firstDensity, firstTheme, STORAGE_KEY, THEME_MODES as MODES, themeCookieValue, type ThemeMode } from '../lib/themeInit.ts';
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';

export type { Density, Season, Theme, ThemeMode };
// 첫 화면 스크립트(makeThemeInitScript)·쿠키 도우미(parseThemeCookie)는 서버에서 쓰므로 'use client' 가 아닌 lib/themeInit 에서 가져다 쓴다.
// 여기서는 값을 다시 내보내지 않는다 — 서버가 이 모듈에서 가져다 부르면 "클라이언트 함수" 오류가 난다
export type { ThemeCookieState } from '../lib/themeInit.ts';

export interface ThemeState {
  /** 지금 그리는 밝기. themeMode 가 'system' 이어도 늘 'light' | 'dark' 중 하나다 */
  theme: Theme;
  /**
   * 밝기를 고른 방법. 'system' 이면 기기(OS) 밝기를 따라가고 기기가 바뀌면 theme 도 바로 바뀐다.
   * defaults 로 'system' 을 주면 직접 고른 적 없는 사용자(예전 형식 저장값 포함)는 기기를 따라간다. 주지 않으면 theme 을 고른 것으로 본다
   */
  themeMode?: ThemeMode;
  season: Season;
  density: Density;
  /** 사이트 토글 또는 OS 의 "동작 줄이기". 켜지면 이동·확대 대신 투명도만 쓴다 */
  reducedMotion: boolean;
}

export interface ThemeContextValue extends ThemeState {
  themeMode: ThemeMode;
  /** 그 밝기로 고정한다 (setThemeMode(theme) 과 같다) */
  setTheme: (theme: Theme) => void;
  /** 'system' 이면 기기 밝기를 따라가고, 'light' · 'dark' 면 그 밝기로 고정한다 */
  setThemeMode: (mode: ThemeMode) => void;
  /** 지금 보이는 밝기의 반대로 고정한다 — 'system' 이던 것도 고른 밝기가 된다 */
  toggleTheme: () => void;
  setSeason: (season: Season) => void;
  setDensity: (density: Density) => void;
  setReducedMotion: (reduced: boolean) => void;
}

export const THEMES: readonly Theme[] = COOKIE_VALUES.theme;
export const SEASONS: readonly Season[] = COOKIE_VALUES.season;
export const DENSITIES: readonly Density[] = COOKIE_VALUES.density;
export const THEME_MODES: readonly ThemeMode[] = MODES;


/** 3–5월 봄, 6–8월 여름, 9–11월 가을, 12–2월 겨울 */
export function seasonOf(date = new Date()): Season {
  return seasonOfMonth(date.getMonth() + 1);
}

const fallback: ThemeContextValue = {
  theme: 'light',
  themeMode: 'light',
  season: 'spring',
  density: 'app',
  reducedMotion: false,
  setTheme: () => {},
  setThemeMode: () => {},
  toggleTheme: () => {},
  setSeason: () => {},
  setDensity: () => {},
  setReducedMotion: () => {},
};

const ThemeContext = createContext<ThemeContextValue>(fallback);

type Stored = Partial<ThemeState>;
/** chosen — 사용자가 밝기를 직접 골랐는지(적힌 themeMode 가 있거나 고르는 함수를 불렀다). 고른 밝기만 themeMode 를 함께 적는다 */
type State = ThemeState & { themeMode: ThemeMode; chosen: boolean };

const DARK = '(prefers-color-scheme: dark)';

/** defaults 의 'light' · 'dark' 와 그 theme 은 같은 값이다 — 한쪽만 준 값을 채운다 */
function withMode(s: Partial<ThemeState>): Partial<ThemeState> {
  if (s.themeMode === 'light' || s.themeMode === 'dark') return { ...s, theme: s.themeMode };
  if (s.themeMode == null && s.theme) return { ...s, themeMode: s.theme };
  return s;
}

function osTheme(): Theme | undefined {
  return typeof matchMedia === 'function' ? (matchMedia(DARK).matches ? 'dark' : 'light') : undefined;
}

/** 밝기 첫 상태 — 규칙은 firstTheme 한 곳에. osDark 를 모르면(서버) 적힌 밝기를 짐작으로 그린다 */
function themeOf(src: Stored | undefined, defaults: Partial<ThemeState>, html?: string, osDark?: boolean) {
  return { ...firstTheme({ stored: src, html, defaults, osDark }), chosen: !!chosenThemeMode(src?.themeMode) };
}

/** 서버에서 그리는 첫 상태 — 서버와 브라우저의 첫 그림이 같아야 하므로 브라우저 값을 보지 않는다 */
function serverInitial(defaults: Partial<ThemeState>, initial: Partial<ThemeState> | undefined): State {
  const { theme: _t, themeMode: _m, ...rest } = initial ?? {};
  return { ...fallback, ...defaults, ...rest, ...themeOf(initial, defaults) };
}

/** 브라우저의 첫 상태. initial(쿠키)에 있는 값은 그대로 이기고 — 밝기는 쿠키가 밝기를 적었을 때 — 없는 값만 저장소 · 첫 화면 스크립트 · OS 로 채운다 */
function readInitial(defaults: Partial<ThemeState>, storageKey: string, initial?: Partial<ThemeState>): State {
  if (typeof document === 'undefined') return serverInitial(defaults, initial);
  let stored: Stored = {};
  try {
    stored = JSON.parse(localStorage.getItem(storageKey) ?? '{}') as Stored;
  } catch {
    stored = {};
  }
  if (!stored || typeof stored !== 'object') stored = {};
  const d = document.documentElement.dataset;
  const mq = (q: string) => typeof matchMedia === 'function' && matchMedia(q).matches;
  const pick = <T extends string>(list: readonly T[], ...cands: Array<string | undefined>) => cands.find((c): c is T => !!c && list.includes(c as T));
  return {
    ...themeOf(initial?.theme || initial?.themeMode ? initial : stored, defaults, d.theme, mq(DARK)),
    season: pick(SEASONS, initial?.season, stored.season, d.season, defaults.season) ?? seasonOf(),
    density: pick(DENSITIES, initial?.density, stored.density, d.density, defaults.density) ?? 'app',
    reducedMotion: initial?.reducedMotion ?? stored.reducedMotion ?? (d.motion ? d.motion === 'reduce' : (defaults.reducedMotion ?? mq('(prefers-reduced-motion: reduce)'))),
  };
}

/** 저장 · 쿠키에 적는 상태가 아닌 키 — 다른 버전이 적은 모르는 키는 지우지 않고 남긴다 */
const OWN_KEYS = new Set(['theme', 'themeMode', 'season', 'density', 'reducedMotion']);

export interface ThemeProviderProps {
  children: ReactNode;
  /**
   * 저장된 값도, OS 설정도 없을 때 쓸 값. { themeMode: 'system' } 이면 사용자가 직접 고르기 전까지(0.5.0 이하가 자동으로 적은 저장값 포함) 기기 밝기를 따라간다 —
   * 첫 화면 스크립트에도 makeThemeInitScript({ themeMode: 'system' }) 를
   */
  defaults?: Partial<ThemeState>;
  /** false 면 localStorage 에 기억하지 않는다 */
  persist?: boolean;
  /** 기억하는 키 — 같은 주소를 쓰는 다른 화면과 기억을 나눌 때 (첫 화면 스크립트는 makeThemeInitScript 에 같은 키를) */
  storageKey?: string;
  /**
   * 서버에서 그리는 앱(Next)용 — 서버가 쿠키에서 읽은 첫 상태(parseThemeCookie). 주면 서버와 브라우저의 첫 그림을 이 값으로 똑같이 그리고,
   * 쿠키에 있는 값은 그대로 이긴다(저장소도 그린 뒤 쿠키 값으로 맞춘다). 쿠키에 없는 값만 그린 직후 저장소·OS 설정으로 맞춘다(하이드레이션 불일치 없이).
   * 주지 않으면 지금처럼 첫 그림부터 저장된 값(브라우저 전용 앱)
   */
  initial?: Partial<ThemeState>;
  /** 주면 상태가 바뀔 때마다 이 쿠키에도 적는다 — 다음 요청에서 서버가 initial 로 읽는다 */
  cookie?: { name: string; path?: string };
}

/**
 * 밝기·계절·밀도·동작 줄이기를 <html> 의 data-theme · data-season · data-density · data-motion 에 건다.
 * 토큰 CSS 가 이 속성을 보고 값을 바꾸므로, 부품은 모드를 몰라도 된다. 앱마다 루트에 한 번만 둔다.
 */
export function ThemeProvider({ children, defaults: defaultsProp = {}, persist = true, storageKey = STORAGE_KEY, initial, cookie }: ThemeProviderProps) {
  const ssr = initial !== undefined;
  const defaults = withMode(defaultsProp);
  const [state, setState] = useState<State>(() => (ssr ? serverInitial(defaults, initial) : readInitial(defaults, storageKey)));
  // 서버가 그린 첫 상태를 브라우저에 저장된 값과 한 번 맞췄는지 — 맞추기 전에는 <html> 에 쓰지 않는다(첫 화면 스크립트가 건 값을 덮지 않게)
  const synced = useRef(!ssr);
  // 개발 모드 경고용 — 첫 효과에서 <html> 을 덮어쓰기 전에 본 밀도 정보
  const densityWarning = useRef<string | null>(null);
  const seenFirst = useRef(false);
  // 사용자가 직접 고르기 전에는 OS 의 동작 줄이기 설정을 따라간다.
  const [motionExplicit, setMotionExplicit] = useState(() => {
    if (initial?.reducedMotion != null) return true;
    if (typeof localStorage === 'undefined') return false;
    try {
      return (JSON.parse(localStorage.getItem(storageKey) ?? '{}') as Stored).reducedMotion != null;
    } catch {
      return false;
    }
  });

  useLayoutEffect(() => {
    if (!seenFirst.current) {
      seenFirst.current = true;
      if (!isProduction() && defaults.density !== undefined) {
        let stored: string | undefined;
        try {
          stored = (JSON.parse(localStorage.getItem(storageKey) ?? '{}') as Stored).density;
        } catch {
          /* 저장소를 못 읽으면 저장값은 없는 것으로 */
        }
        densityWarning.current = firstDensity({ want: defaults.density, stored, html: document.documentElement.dataset.density, initial: initial?.density, storageKey }).warning;
      }
    }
    if (!synced.current) {
      synced.current = true;
      // 쿠키(initial)에 있는 값은 서버가 그린 그대로 두고, 없는 값만 저장소·OS 로 채운다 — 저장소는 아래에서 이 상태로 다시 적힌다.
      // system 이면 쿠키의 theme 은 서버가 그린 짐작일 뿐이라 지금 기기 밝기로
      const real = readInitial(defaults, storageKey, initial);
      if (real.theme !== state.theme || real.themeMode !== state.themeMode || real.chosen !== state.chosen || real.season !== state.season || real.density !== state.density || real.reducedMotion !== state.reducedMotion) {
        setState(real);
        return;
      }
    }
    const d = document.documentElement.dataset;
    d.theme = state.theme;
    d.season = state.season;
    d.density = state.density;
    d.motion = state.reducedMotion ? 'reduce' : 'full';
    if (!persist) return;
    try {
      const { theme, themeMode, chosen, season, density, reducedMotion } = state;
      // 고르기 전의 자동 저장은 예전 모양 그대로({ theme, … }). 사용자가 고른 밝기 · system 이면 themeMode 를 더하고, theme 은 서버가 첫 그림에 쓸 마지막 밝기로 남긴다
      const saved = { theme, ...((chosen || themeMode === 'system') && { themeMode }), season, density, ...(motionExplicit && { reducedMotion }) };
      let other: Record<string, unknown> = {};
      try {
        const prev: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
        if (prev && typeof prev === 'object') other = Object.fromEntries(Object.entries(prev).filter(([k]) => !OWN_KEYS.has(k)));
      } catch {
        /* 깨진 저장값은 덮어쓴다 */
      }
      localStorage.setItem(storageKey, JSON.stringify({ ...saved, ...other }));
      if (cookie) document.cookie = `${cookie.name}=${themeCookieValue(saved)}; path=${cookie.path ?? '/'}; max-age=31536000; samesite=lax${location.protocol === 'https:' ? '; secure' : ''}`;
    } catch {
      /* 저장소를 못 쓰는 환경에서는 기억만 하지 않는다 */
    }
    // defaults·initial 은 첫 맞추기에만 쓰므로 의존 목록에 넣지 않는다
  }, [state, persist, motionExplicit, storageKey, cookie?.name, cookie?.path]);

  const warnedDensity = useRef(false);
  useEffect(() => {
    if (warnedDensity.current) return;
    warnedDensity.current = true;
    if (densityWarning.current) console.warn(densityWarning.current);
    // 첫 그림 뒤 한 번만 본다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 첫 그림 뒤에 data-ready 를 걸어, 그때부터만 색이 부드럽게 건너가게 한다 (첫 화면 번쩍임 방지).
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.setAttribute('data-ready', '')));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (motionExplicit || typeof matchMedia !== 'function') return;
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setState((s) => ({ ...s, reducedMotion: mq.matches }));
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [motionExplicit]);

  // 기기 밝기는 사용자가 system 을 고른 동안만 구독한다 — 렌더 중이 아니라 효과에서 읽어 하이드레이션과 어긋나지 않는다
  useEffect(() => {
    if (state.themeMode !== 'system' || typeof matchMedia !== 'function') return;
    const mq = matchMedia(DARK);
    const sync = () =>
      setState((s) => {
        const theme = mq.matches ? 'dark' : 'light';
        return s.themeMode === 'system' && s.theme !== theme ? { ...s, theme } : s;
      });
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [state.themeMode]);

  const setThemeMode = useCallback((themeMode: ThemeMode) => {
    const theme = themeMode === 'system' ? osTheme() : themeMode;
    setState((s) => ({ ...s, themeMode, theme: theme ?? s.theme, chosen: true }));
  }, []);
  const setTheme = useCallback((theme: Theme) => setThemeMode(theme), [setThemeMode]);
  const toggleTheme = useCallback(
    () =>
      setState((s) => {
        const theme = s.theme === 'dark' ? 'light' : 'dark';
        return { ...s, theme, themeMode: theme, chosen: true };
      }),
    [],
  );
  const setSeason = useCallback((season: Season) => setState((s) => ({ ...s, season })), []);
  const setDensity = useCallback((density: Density) => setState((s) => ({ ...s, density })), []);
  const setReducedMotion = useCallback((reducedMotion: boolean) => {
    setMotionExplicit(true);
    setState((s) => ({ ...s, reducedMotion }));
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme: state.theme, themeMode: state.themeMode, season: state.season, density: state.density, reducedMotion: state.reducedMotion, setTheme, setThemeMode, toggleTheme, setSeason, setDensity, setReducedMotion }),
    [state, setTheme, setThemeMode, toggleTheme, setSeason, setDensity, setReducedMotion],
  );
  return <ThemeContext value={value}>{children}</ThemeContext>;
}

/** 현재 모드와 바꾸는 함수. Provider 밖에서는 기본값(light · spring · app)을 돌려준다. */
export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
