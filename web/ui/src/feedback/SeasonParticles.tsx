'use client';
import { useEffect, useRef } from 'react';
import { cn } from '../lib/cn.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { useHydrated } from '../lib/useHydrated.ts';
import { fallParticles, type ParticleDensity } from '../overlays/particles.ts';
import { useTheme, type Season } from '../theme/ThemeProvider.tsx';

export type { ParticleDensity };

export interface SeasonParticlesProps {
  /** 계절 — 기본은 지금 모드(ThemeProvider)의 계절. 봄 꽃잎 · 여름 반딧불 · 가을 단풍 · 겨울 눈 */
  season?: Season;
  /** 빽빽함 — 칸 넓이에 비례해 조각 수가 정해진다 */
  density?: ParticleDensity;
  className?: string;
}

/**
 * 칸 위에 계절 조각을 계속 내리는 장식 층. 부모(position: relative)를 가득 덮고, 읽어 주지 않으며 누름을 가로막지 않는다.
 * 화면이 뜬 뒤에 시작하고, 동작 줄이기에서는 그리지 않는다. 색은 지금 모드의 강조색 토큰.
 */
export function SeasonParticles({ season: seasonProp, density = 'normal', className }: SeasonParticlesProps) {
  const theme = useTheme();
  const m = useMotionTokens();
  const hydrated = useHydrated();
  const canvas = useRef<HTMLCanvasElement>(null);
  const season = seasonProp ?? theme.season;
  const on = hydrated && !m.reduced;

  useEffect(() => {
    const el = canvas.current;
    if (!on || !el) return;
    let stop = () => {};
    // 칸 크기가 바뀌면 그 크기로 다시 — 늘어난 캔버스는 조각이 번져 보인다
    const start = () => {
      stop();
      stop = fallParticles(el, { season, density });
    };
    start();
    const ro = new ResizeObserver(start);
    ro.observe(el);
    // 화면 밖에 있으면 그리지 않는다
    const io = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) start();
      else stop();
    });
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
      stop();
    };
    // 밝기가 바뀌면 조각 색(토큰)을 다시 읽는다
  }, [on, season, density, theme.theme]);

  if (!on) return null;
  return <canvas ref={canvas} aria-hidden className={cn('pointer-events-none absolute inset-0 size-full', className)} />;
}
