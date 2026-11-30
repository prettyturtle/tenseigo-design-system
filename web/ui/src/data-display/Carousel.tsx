'use client';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useEffect, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { IconButton } from '../actions/IconButton.tsx';
import { cn } from '../lib/cn.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { rovingIndex } from '../lib/roving.ts';
import { fill } from '../lib/uiText.ts';
import { useControllable } from '../lib/useControllable.ts';
import { useSnapPager } from '../lib/useSnapPager.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export { mostVisibleIndex } from '../lib/useSnapPager.ts';

export interface CarouselProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** 읽어 주는 이름 (「이번 주 장면」) */
  label: string;
  /** 장마다 내용 (보통 Card) */
  slides: ReactNode[];
  /** 지금 장 — 주면 제어 */
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** 다음 장 가장자리를 살짝 보여 넘길 수 있음을 알린다 (기본 true) */
  peek?: boolean;
  /** 마우스가 있는 기기에서 이전 · 다음 단추 (기본 true). 터치 기기는 밀어서 넘긴다 */
  controls?: boolean;
  /** 주면 이 ms 마다 저절로 넘긴다. 마우스를 올리거나 안에 포커스가 있거나 동작 줄이기면 멈추고, 멈춤 단추가 생긴다 */
  autoplay?: number;
}

/**
 * 옆으로 밀어 넘기는 카드 묶음. CSS scroll-snap 으로 장마다 멈추고, 아래 점(page control)이 지금 장을 보여 준다.
 * 지금 장은 스크롤 자리에서 정한다(IntersectionObserver). 키보드는 묶음에 포커스한 뒤 ←→ · Home · End.
 */
export function Carousel({ label, slides, index, defaultIndex = 0, onIndexChange, peek = true, controls = true, autoplay, className, ...rest }: CarouselProps) {
  const t = useUiText();
  const m = useMotionTokens();
  const count = slides.length;
  const [active, setActive] = useControllable(index, defaultIndex, onIndexChange);
  // 처음 뒤의 굴림은 scroll-smooth 에 맡긴다 (동작 줄이기면 styles.css 가 바로 가게 한다)
  const { track: scroller, page } = useSnapPager({ count, index: active, onPage: setActive });
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const go = (i: number) => setActive(Math.max(0, Math.min(count - 1, i)));

  const canRotate = autoplay !== undefined && autoplay > 0 && count > 1 && !m.reduced;
  const rotating = canRotate && !paused && !hover && !focusWithin;
  useEffect(() => {
    if (!rotating) return;
    const timer = setTimeout(() => setActive((active + 1) % count), autoplay);
    return () => clearTimeout(timer);
  }, [rotating, autoplay, active, count, setActive]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    const to = rovingIndex(e.key, active, count, { orientation: 'horizontal', wrap: false });
    if (to === null) return;
    e.preventDefault();
    go(to);
  };

  return (
    <section
      aria-roledescription={t.carouselRole}
      aria-label={label}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setFocusWithin(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocusWithin(false)}
      className={cn('min-w-0', className)}
      {...rest}
    >
      <div
        ref={scroller}
        tabIndex={0}
        onKeyDown={onKey}
        className="relative flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-smooth rounded-lg outline-offset-2 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-focus"
      >
        {slides.map((slide, i) => (
          <div
            role="group"
            aria-roledescription={t.carouselSlideRole}
            aria-label={fill(t.carouselSlide, { n: i + 1, total: count })}
            key={i}
            ref={page(i)}
            data-index={i}
            className={cn('min-w-0 shrink-0 snap-start', peek && count > 1 ? 'basis-[calc(100%-var(--space-8))]' : 'basis-full')}
          >
            {slide}
          </div>
        ))}
      </div>
      {count > 1 && (
        <div className="mt-3 flex items-center justify-center gap-2">
          {canRotate && <IconButton label={paused ? t.carouselPlay : t.carouselPause} icon={paused ? Play : Pause} size="sm" onClick={() => setPaused(!paused)} />}
          {controls && (
            <span className="hidden pointer-fine:flex">
              <IconButton label={t.carouselPrev} icon={ChevronLeft} size="sm" disabled={active <= 0} onClick={() => go(active - 1)} />
            </span>
          )}
          {/* 점은 보여 주기만 한다 — 넘기기는 밀기 · 단추 · 키보드. 장 번호는 장마다 「1/5」 로 읽힌다 */}
          <span aria-hidden="true" className="flex items-center gap-2 px-2">
            {slides.map((_, i) => (
              // 크기는 그대로 두고 색만 바꾼다 — 점이 넓어지면 이웃 점과 단추가 옆으로 밀린다
              <span key={i} className={cn('size-2 rounded-full transition-colors duration-fast ease-standard', i === active ? 'bg-text' : 'bg-border-strong')} />
            ))}
          </span>
          {controls && (
            <span className="hidden pointer-fine:flex">
              <IconButton label={t.carouselNext} icon={ChevronRight} size="sm" disabled={active >= count - 1} onClick={() => go(active + 1)} />
            </span>
          )}
        </div>
      )}
    </section>
  );
}
