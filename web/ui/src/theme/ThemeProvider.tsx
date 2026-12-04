'use client';
import type { Density, Season, Theme } from '@tenseigo/design-tokens';
import { seasonOfMonth } from '../lib/modeVars.ts';
import { isProduction } from '../lib/env.ts';
import { COOKIE_VALUES, firstDensity, firstTheme, STORAGE_KEY, THEME_MODES as MODES, themeCookieValue, type ThemeMode } from '../lib/themeInit.ts';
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
   * defaults 로 'system' 을 주면 저장된 값이 없는 사용자는 기기를 따라간다. 주지 않으면 theme 을 고른 것으로 본다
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
type State = ThemeState & { themeMode: ThemeMode };

const DARK = '(prefers-color-scheme: dark)';

/** 'light' · 'dark' 를 고른 것과 그 theme 은 같은 값이다 — 한쪽만 준 값(예전 저장값 · 쿠키 포함)을 채운다 */
function withMode(s: Partial<ThemeState>): Partial<ThemeState> {
  if (s.themeMode === 'light' || s.themeMode === 'dark') return { ...s, theme: s.themeMode };
  if (s.themeMode == null && s.theme) return { ...s, themeMode: s.theme };
  return s;
}

function osTheme(): Theme | undefined {
  return typeof matchMedia === 'function' ? (matchMedia(DARK).matches ? 'dark' : 'light') : undefined;
}

function readInitial(defaults: Partial<ThemeState>, storageKey: string): State {
  if (typeof document === 'undefined') return { ...fallback, ...defaults };
  let stored: Stored = {};
  try {
    stored = JSON.parse(localStorage.getItem(storageKey) ?? '{}') as Stored;
  } catch {
    stored = {};
  }
  const d = document.documentElement.dataset;
  const mq = (q: string) => typeof matchMedia === 'function' && matchMedia(q).matches;
  const pick = <T extends string>(list: readonly T[], ...cands: Array<string | undefined>) => cands.find((c): c is T => !!c && list.includes(c as T));
  return {
    ...firstTheme({ stored, html: d.theme, defaults, osDark: mq(DARK) }),
    season: pick(SEASONS, stored.season, d.season, defaults.season) ?? seasonOf(),
    density: pick(DENSITIES, stored.density, d.density, defaults.density) ?? 'app',
    reducedMotion: stored.reducedMotion ?? (d.motion ? d.motion === 'reduce' : (defaults.reducedMotion ?? mq('(prefers-reduced-motion: reduce)'))),
  };
}

export interface ThemeProviderProps {
  children: ReactNode;
  /** 저장된 값도, OS 설정도 없을 때 쓸 값. { themeMode: 'system' } 이면 사용자가 고르기 전까지 기기 밝기를 따라간다 */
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
export function ThemeProvider({ children, defaults: defaultsProp = {}, persist = true, storageKey = STORAGE_KEY, initial: initialProp, cookie }: ThemeProviderProps) {
  const ssr = initialProp !== undefined;
  const defaults = withMode(defaultsProp);
  const initial = initialProp && withMode(initialProp);
  const [state, setState] = useState<State>(() => (ssr ? { ...fallback, ...defaults, ...initial } : readInitial(defaults, storageKey)));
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
      // 쿠키(initial)에 있는 값은 서버가 그린 그대로 두고, 없는 값만 저장소·OS 로 채운다 — 저장소는 아래에서 이 상태로 다시 적힌다
      const real = { ...readInitial({ ...defaults, ...initial }, storageKey), ...initial };
      // system 이면 쿠키의 theme 은 서버가 그린 짐작일 뿐 — 지금 기기 밝기로
      if (real.themeMode === 'system') real.theme = osTheme() ?? real.theme;
      if (real.theme !== state.theme || real.themeMode !== state.themeMode || real.season !== state.season || real.density !== state.density || real.reducedMotion !== state.reducedMotion) {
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
      const { theme, themeMode, season, density, reducedMotion } = state;
      // 고른 밝기는 예전 모양 그대로({ theme, … }). system 이면 표시를 더하고 theme 은 서버가 첫 그림에 쓸 마지막 밝기로 남긴다
      const saved = { theme, ...(themeMode === 'system' && { themeMode }), season, density, ...(motionExplicit && { reducedMotion }) };
      localStorage.setItem(storageKey, JSON.stringify(saved));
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
    setState((s) => ({ ...s, themeMode, theme: theme ?? s.theme }));
  }, []);
  const setTheme = useCallback((theme: Theme) => setThemeMode(theme), [setThemeMode]);
  const toggleTheme = useCallback(
    () =>
      setState((s) => {
        const theme = s.theme === 'dark' ? 'light' : 'dark';
        return { ...s, theme, themeMode: theme };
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
    () => ({ ...state, setTheme, setThemeMode, toggleTheme, setSeason, setDensity, setReducedMotion }),
    [state, setTheme, setThemeMode, toggleTheme, setSeason, setDensity, setReducedMotion],
  );
  return <ThemeContext value={value}>{children}</ThemeContext>;
}

/** 현재 모드와 바꾸는 함수. Provider 밖에서는 기본값(light · spring · app)을 돌려준다. */
export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
