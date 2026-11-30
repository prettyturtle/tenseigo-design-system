'use client';
import { Pause, Play } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { IconButton } from '../actions/IconButton.tsx';
import { cn } from '../lib/cn.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { useHydrated } from '../lib/useHydrated.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface MarqueeProps {
  /** 한 벌의 내용 — 후기 카드 · 낱말 여러 개. 끝없이 이어 보이도록 복사본을 붙인다(복사본은 읽어 주지 않고 누를 수 없다) */
  children: ReactNode;
  /** 흐르는 빠르기 (초당 px) */
  speed?: number;
  /** 흐르는 쪽 */
  direction?: 'start' | 'end';
  /** 묶음의 읽어 주는 이름 */
  label?: string;
  /** 멈춤 · 다시 시작 버튼 (기본 보임 — 손가락으로는 올려 두기로 멈출 수 없다) */
  pauseButton?: boolean;
  className?: string;
}

/** 복사본 상한 — 칸 폭이 내용을 따라 늘어나는 배치에서도 끝없이 붙지 않게 */
const MAX_COPIES = 24;

/** 칸을 다 채우고도 한 벌이 더 남도록 — 한 벌이 빠져나가는 순간에도 빈 곳이 보이지 않는다 */
export function marqueeCopies(containerWidth: number, copyWidth: number): number {
  if (copyWidth <= 0) return 2;
  return Math.min(MAX_COPIES, Math.max(2, Math.ceil(containerWidth / copyWidth) + 1));
}

/**
 * 옆으로 끝없이 흐르는 띠 — 후기 · 낱말을 늘어놓는 메인 사이트용. 마우스를 올리거나 안에 포커스가 오면 멈추고, 멈춤 버튼도 있다.
 * 동작 줄이기에서는 흐르지 않고 한 벌만 놓여 옆으로 굴려 볼 수 있다. 복사본은 화면 읽기 프로그램과 키보드에서 빠진다.
 */
export function Marquee({ children, speed = 40, direction = 'start', label, pauseButton = true, className }: MarqueeProps) {
  const t = useUiText();
  const m = useMotionTokens();
  // 동작 줄이기는 기기 설정이라 서버가 모른다 — 화면이 뜬 뒤에 흐르기 시작한다
  const still = !useHydrated() || m.reduced;
  const frame = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLDivElement>(null);
  const [copies, setCopies] = useState(2);
  const [width, setWidth] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const anim = useRef<Animation | null>(null);

  // 칸 · 한 벌의 폭을 재어 복사본 수와 한 바퀴 시간을 정한다
  useLayoutEffect(() => {
    if (still || !frame.current || !first.current) return;
    const measure = () => {
      const w = first.current?.offsetWidth ?? 0;
      setWidth(w);
      setCopies(marqueeCopies(frame.current?.offsetWidth ?? 0, w));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(frame.current);
    ro.observe(first.current);
    return () => ro.disconnect();
  }, [still]);

  useEffect(() => {
    const el = track.current;
    if (still || !el || width <= 0) return;
    // 한 벌 폭만큼 밀면 처음과 같은 그림 — 거기서 다시 시작하니 이음매가 없다
    // hako-debt: 오른쪽에서 왼쪽으로 쓰는 화면(RTL)에서도 왼쪽으로 민다, RTL 언어를 들일 때 dir 을 읽어 부호를 바꾼다
    const a = el.animate([{ transform: 'translateX(0)' }, { transform: `translateX(-${width}px)` }], {
      duration: (width / Math.max(1, speed)) * 1000,
      iterations: Infinity,
      easing: 'linear',
      direction: direction === 'end' ? 'reverse' : 'normal',
    });
    anim.current = a;
    return () => {
      a.cancel();
      anim.current = null;
    };
  }, [still, width, speed, direction]);

  const stopped = paused || hover || focusWithin;
  useEffect(() => {
    const a = anim.current;
    if (!a) return;
    if (stopped) a.pause();
    else a.play();
  }, [stopped, width, still]);

  return (
    <div
      role="group"
      aria-label={label}
      // 폭은 늘 부모 폭 — 내용 폭을 따르면 복사본이 늘수록 칸이 넓어져 다시 복사본을 붙인다
      className={cn('flex w-full min-w-0 items-center gap-2', className)}
    >
      <div
        ref={frame}
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)}
        onPointerLeave={() => setHover(false)}
        onFocus={() => setFocusWithin(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocusWithin(false)}
        className={cn('min-w-0 flex-1 contain-inline-size', still ? 'overflow-x-auto' : 'overflow-hidden')}
      >
        <div ref={track} className="flex w-max">
          {/* 사이 간격을 오른쪽 여백으로도 두어 복사본 이음매도 같은 간격이다 */}
          <div ref={first} className="flex shrink-0 items-center gap-6 pe-6">
            {children}
          </div>
          {!still &&
            Array.from({ length: copies - 1 }, (_, i) => (
              <div key={i} aria-hidden inert className="flex shrink-0 items-center gap-6 pe-6">
                {children}
              </div>
            ))}
        </div>
      </div>
      {pauseButton && !still && (
        <IconButton label={paused ? t.carouselPlay : t.carouselPause} icon={paused ? Play : Pause} size="sm" onClick={() => setPaused(!paused)} />
      )}
    </div>
  );
}
