'use client';
import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { cn } from '../lib/cn.ts';

export interface FogEdges {
  start: boolean;
  end: boolean;
}

export interface ScrollFogProps extends HTMLAttributes<HTMLDivElement> {
  /** 가로로 넘치는 줄 (Chip · 탭 여러 개) */
  children: ReactNode;
  /** 스크롤 막대를 숨긴다 — 손가락·트랙패드로만 미는 모바일 칩 줄에서. 기본은 보인다 */
  hideScrollbar?: boolean;
  /** 흐린 폭 — md = space.8 (기본) · lg = space.12. 칩처럼 안쪽 여백이 있는 칸은 md 면 흐림이 여백에만 걸려 잘린 것처럼 보이므로 lg 로 글자까지 흐린다 */
  fade?: FogFade;
  ref?: Ref<HTMLDivElement>;
}

export type FogFade = 'md' | 'lg';

/** 어느 쪽 끝에 더 볼 것이 있나. 반 픽셀 차이는 끝으로 본다. rtl 화면은 scrollLeft 가 0 에서 음수로 가므로 크기만 본다 */
export function fogEdges({ scrollLeft, scrollWidth, clientWidth }: { scrollLeft: number; scrollWidth: number; clientWidth: number }): FogEdges {
  const pos = Math.abs(scrollLeft);
  const rest = scrollWidth - clientWidth - pos;
  return { start: pos > 1, end: rest > 1 };
}

const FADE: Record<FogFade, string> = { md: 'var(--space-8)', lg: 'var(--space-12)' };

/** 흐릴 쪽만 투명해지는 마스크. 흐릴 곳이 없으면 undefined (마스크를 달지 않는다) */
export function fogMask({ start, end }: FogEdges, rtl: boolean, fade: FogFade = 'md'): string | undefined {
  if (!start && !end) return undefined;
  const dir = rtl ? 'to left' : 'to right';
  const w = FADE[fade];
  return `linear-gradient(${dir}, ${start ? 'transparent' : 'black'} 0, black ${start ? w : '0'}, black calc(100% - ${end ? w : '0px'}), ${end ? 'transparent' : 'black'} 100%)`;
}

/** 포커스로 들어온 칸이 멈출 안쪽 폭. md 는 class(scroll-px-8)가 맡고, lg 는 흐릴 때만 단다 — 서버 첫 그림을 md 와 같게 */
export const fogScrollPadding = (fade: FogFade, fogged: boolean): string | undefined => (fade === 'lg' && fogged ? FADE.lg : undefined);

/**
 * 가로로 넘치는 줄의 끝을 흐려 「더 있어요」를 알린다 — 더 볼 것이 있는 쪽만. 스크롤 상태는 화면이 뜬 뒤에 재므로 서버 첫 그림에는 흐림이 없다.
 * 포커스로 칸이 들어오면 흐린 폭만큼 안쪽에 멈춘다 (scroll-padding).
 */
export function ScrollFog({ children, hideScrollbar = false, fade = 'md', className, style, ref, ...rest }: ScrollFogProps) {
  const el = useRef<HTMLDivElement | null>(null);
  const [mask, setMask] = useState<string | undefined>(undefined);

  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const measure = () => setMask(fogMask(fogEdges(node), getComputedStyle(node).direction === 'rtl', fade));
    measure();
    node.addEventListener('scroll', measure, { passive: true });
    // Chrome 은 일부만 보이는 칸에 포커스가 와도 굴리지 않는다 — 키보드 포커스면 scroll-padding(흐린 폭) 안쪽까지 직접 굴린다.
    // 마우스로 누른 칸은 굴리지 않는다(누르는 사이 칸이 움직이면 누름이 빗나간다)
    // 양쪽 흐린 폭을 뺀 자리보다 넓은 칸은 nearest 면 WebKit 이 처음 쪽에 붙여 끝이 줄 밖으로 나간다 — 그때는 가운데로
    const reveal = (e: FocusEvent) => {
      const t = e.target;
      if (!(t instanceof Element) || t === node || !t.matches(':focus-visible')) return;
      const wide = t.getBoundingClientRect().width > node.clientWidth - 2 * (parseFloat(getComputedStyle(node).scrollPaddingLeft) || 0);
      t.scrollIntoView({ block: 'nearest', inline: wide ? 'center' : 'nearest' });
    };
    node.addEventListener('focusin', reveal);
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    // 안의 줄이 늘고 줄어도 다시 잰다
    if (node.firstElementChild) ro.observe(node.firstElementChild);
    return () => {
      node.removeEventListener('scroll', measure);
      node.removeEventListener('focusin', reveal);
      ro.disconnect();
    };
  }, [fade]);

  const padding = fogScrollPadding(fade, !!mask);

  return (
    <div
      ref={(node) => {
        el.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      }}
      {...rest}
      style={mask ? { ...style, maskImage: mask, WebkitMaskImage: mask, ...(padding && { scrollPaddingInline: padding }) } : style}
      // 넘침을 자르는 상자라 포커스 윤곽(2+2)이 잘린다 — 네 쪽 모두 space.1 을 안쪽으로 주고 바깥에서 같은 만큼 빼 자리는 그대로. 세로는 막아 윤곽만큼 세로 막대가 생기지 않게
      className={cn('-m-1 min-w-0 overflow-x-auto overflow-y-hidden overscroll-x-contain scroll-px-8 p-1', hideScrollbar && '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden', className)}
    >
      {children}
    </div>
  );
}
