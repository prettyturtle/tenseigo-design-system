'use client';
import { useEffect, useLayoutEffect, useRef } from 'react';

/* 밀어서 넘기는 장(scroll-snap) — Carousel 의 장 · Tabs 의 밀어 넘기는 패널이 같이 쓴다.
   지금 장은 스크롤 자리에서 정하고(가장 많이 보이는 장), 고른 장이 바뀌면 그 장으로 굴린다. */

/** 가장 많이 보이는 장 — 동률이면 앞 장, 하나도 안 보이면(재기 전) current */
export function mostVisibleIndex(ratios: readonly number[], current: number): number {
  let best = -1;
  let max = 0;
  ratios.forEach((r, i) => {
    if (r > max) {
      max = r;
      best = i;
    }
  });
  return best < 0 ? current : best;
}

export interface SnapPagerOptions {
  /** 장 수 */
  count: number;
  /** 고른 장 — 바뀌면 그 장으로 굴린다 (밀어서 넘긴 것은 되감지 않는다) */
  index: number;
  /** 밀기가 멈춘 장 (가장 많이 보이는 장이 바뀔 때) */
  onPage: (index: number) => void;
  /** false 면 재지도 굴리지도 않는다 (기본 true) */
  enabled?: boolean;
  /** 처음 뒤의 굴림 — instant 는 바로, smooth 는 부드럽게, auto 는 CSS(scroll-smooth)에 맡긴다. 처음 자리는 늘 바로 */
  behavior?: ScrollBehavior;
  /** 고른 장으로 굴러가는 동안 지나가는 장을 고른 것으로 치지 않는다 — 손가락 · 휠로 다시 밀면 풀린다 */
  guard?: boolean;
}

/** 굴리는 칸에 track, 장마다 page(i) 를 ref 로 단다. 장 요소에는 data-index 가 있어야 한다 */
export function useSnapPager({ count, index, onPage, enabled = true, behavior = 'auto', guard = false }: SnapPagerOptions) {
  const track = useRef<HTMLDivElement>(null);
  const pages = useRef<(HTMLElement | null)[]>([]);
  // 스크롤 자리에서 마지막으로 잰 장 — 이것과 다를 때만 굴린다
  const observed = useRef<number | null>(null);
  // 고른 장으로 굴러가는 중 (guard)
  const target = useRef<number | null>(null);
  const report = useRef(onPage);
  useEffect(() => {
    report.current = onPage;
  });

  useEffect(() => {
    const root = track.current;
    if (!enabled || !root) return;
    const ratios = new Array<number>(count).fill(0);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) ratios[Number((e.target as HTMLElement).dataset.index)] = e.intersectionRatio;
        const i = mostVisibleIndex(ratios, observed.current ?? -1);
        if (i < 0 || i === observed.current) return;
        if (target.current !== null && i !== target.current) return;
        target.current = null;
        observed.current = i;
        report.current(i);
      },
      { root, threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    for (const el of pages.current.slice(0, count)) if (el) io.observe(el);
    if (!guard) return () => io.disconnect();
    const release = () => (target.current = null);
    root.addEventListener('pointerdown', release);
    root.addEventListener('wheel', release, { passive: true });
    return () => {
      io.disconnect();
      root.removeEventListener('pointerdown', release);
      root.removeEventListener('wheel', release);
    };
  }, [enabled, count, guard]);

  // 화면이 그려지기 전에 고른 장으로 — 첫 자리는 바로
  useLayoutEffect(() => {
    const root = track.current;
    const el = pages.current[index];
    if (!enabled || !root || !el || index === observed.current) return;
    const first = observed.current === null;
    const instant = first || behavior === 'instant';
    // hako-debt: 가로 자리를 왼쪽→오른쪽 화면으로만 잰다, 오른쪽→왼쪽 언어를 더하면 scrollLeft 음수를 처리
    const left = el.offsetLeft - (Number.parseFloat(getComputedStyle(root).scrollPaddingLeft) || 0);
    if (guard) target.current = instant ? null : index;
    // hako-debt: WebKit 첫 로드에 레이아웃이 잡히기 전 offsetLeft 로 굴려 defaultIndex 가 0 으로 돌아감 — 레이아웃 확정 뒤 한 번 더 맞추면 해결
    root.scrollTo({ left, behavior: instant ? 'instant' : behavior });
    // 바로 간 자리는 이미 잰 것으로 친다 — 첫 관찰이 onPage 를 괜히 부르지 않게
    if (instant) observed.current = index;
  }, [enabled, index, behavior, guard]);

  const page = (i: number) => (el: HTMLElement | null) => {
    pages.current[i] = el;
  };
  return { track, page };
}
