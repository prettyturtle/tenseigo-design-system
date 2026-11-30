'use client';
import { useEffect, useRef, useSyncExternalStore, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../lib/cn.ts';
import { useInScreenStack } from './ScreenStack.tsx';

export interface AppScreenProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** 위 막대 — 보통 TopBar. 위에 붙는다 (큰 제목 TopBar 면 큰 제목만큼 올라간 자리에서) */
  top?: ReactNode;
  /** 아래 칸 — BottomCTA 또는 TabBar. 아래에 붙는다 */
  bottom?: ReactNode;
  children: ReactNode;
  /** page = 문서가 굴러감(기본) · self = 이 틀이 스스로 굴러감. ScreenStack 안에서는 늘 self */
  scroll?: 'page' | 'self';
  /** 본문 여백 (좌우 space.5 · 위 space.4 · 아래 space.8). 끄면 목록 줄처럼 가장자리까지 */
  padded?: boolean;
  /** 본문 요소 — 화면이 하나면 main(기본), 이미 main 안에 놓이면 div */
  contentAs?: 'main' | 'div';
  /** 옆 패널 — 넓은 화면(lg)에서는 본문 오른쪽에 붙어 따라오고(위 막대 아래), 좁은 화면에서는 본문 아래로 */
  aside?: ReactNode;
}

/** 휴대폰 가로 — 화면 높이 480 미만이고 폭이 높이의 1.5배 이상. 이때는 위 막대 · 아래 칸을 붙이지 않는다 (DESIGN.md 6장 「가로 화면」) */
export function phoneLandscape(width: number, height: number): boolean {
  return height < 480 && width >= height * 1.5;
}

const onResize = (cb: () => void) => {
  window.addEventListener('resize', cb);
  return () => window.removeEventListener('resize', cb);
};
// 서버와 첫 그림은 세로 화면(붙임) — 가로인지는 화면이 뜬 뒤에 안다
const usePhoneLandscape = () => useSyncExternalStore(onResize, () => phoneLandscape(window.innerWidth, window.innerHeight), () => false);

/**
 * 학습 앱 화면 틀 — 위 막대 · 굴러가는 본문 · 아래 칸. 높이는 dvh, 화면 가장자리에 닿는 쪽만 안전 영역만큼 띄운다.
 * 붙은 막대 뒤로 초점이 숨지 않게 scroll-padding 을 막대 높이만큼 준다. 넓은 화면에서 본문은 가운데 열(sheet.maxWidth).
 */
export function AppScreen({ top, bottom, aside, children, scroll, padded = true, contentAs: Content = 'main', className, style, ...rest }: AppScreenProps) {
  const inStack = useInScreenStack();
  const self = (scroll ?? (inStack ? 'self' : 'page')) === 'self';
  const hasTop = !!top;
  const hasBottom = !!bottom;
  const hasAside = !!aside;
  const pinned = !usePhoneLandscape();
  const root = useRef<HTMLDivElement>(null);
  const topBox = useRef<HTMLDivElement>(null);
  const bottomBox = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = self ? root.current : document.documentElement;
    if (!target) return;
    const before = { top: target.style.scrollPaddingTop, bottom: target.style.scrollPaddingBottom };
    const read = () => {
      const t = topBox.current;
      const b = bottomBox.current;
      // 큰 제목 TopBar — 막대 줄만 남도록 큰 제목 높이만큼 위로 올라간 자리에서 붙인다
      const lift = pinned ? (t?.querySelector<HTMLElement>('[data-top-bar-large-title]')?.offsetHeight ?? 0) : 0;
      if (t) t.style.top = lift ? `${-lift}px` : '';
      target.style.scrollPaddingTop = pinned && t ? `${t.offsetHeight - lift}px` : before.top;
      // 옆 패널이 붙을 자리 — 붙은 위 막대 아래
      root.current?.style.setProperty('--app-screen-top', pinned && t ? `${t.offsetHeight - lift}px` : '0px');
      target.style.scrollPaddingBottom = pinned && b ? `${b.offsetHeight}px` : before.bottom;
    };
    read();
    const ro = new ResizeObserver(read);
    if (topBox.current) ro.observe(topBox.current);
    if (bottomBox.current) ro.observe(bottomBox.current);
    return () => {
      ro.disconnect();
      target.style.scrollPaddingTop = before.top;
      target.style.scrollPaddingBottom = before.bottom;
    };
  }, [self, pinned, hasTop, hasBottom]);

  const padTop = top ? padded && 'pt-4' : padded ? 'pt-[max(var(--space-4),env(safe-area-inset-top))]' : 'pt-[env(safe-area-inset-top)]';
  const padBottom = bottom ? padded && 'pb-8' : padded ? 'pb-[max(var(--space-8),env(safe-area-inset-bottom))]' : 'pb-[env(safe-area-inset-bottom)]';

  return (
    <div
      ref={root}
      {...rest}
      style={hasAside ? ({ '--app-screen-top': '0px', ...style } as CSSProperties) : style}
      className={cn(
        'flex flex-col bg-bg text-text',
        self ? cn(inStack ? 'h-full' : 'h-dvh', 'overflow-y-auto overscroll-y-contain') : 'min-h-dvh',
        'pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]',
        className,
      )}
    >
      {top && (
        <div ref={topBox} className={cn('z-20 shrink-0', pinned && 'sticky top-0')}>
          {top}
        </div>
      )}
      <Content
        className={cn(
          'mx-auto flex w-full max-w-(--sheet-max-width) min-w-0 flex-1 flex-col',
          hasAside && 'lg:grid lg:max-w-(--breakpoint-lg) lg:grid-cols-[minmax(0,1fr)_minmax(0,var(--popover-max-width))] lg:items-start lg:gap-8',
          padded && 'px-5',
          padTop,
          padBottom,
        )}
      >
        {hasAside ? (
          <>
            <div className="flex min-w-0 flex-col">{children}</div>
            <aside className="mt-6 flex min-w-0 flex-col gap-4 lg:sticky lg:top-[calc(var(--app-screen-top)+var(--space-6))] lg:mt-0">{aside}</aside>
          </>
        ) : (
          children
        )}
      </Content>
      {bottom && (
        <div ref={bottomBox} className={cn('z-20 shrink-0', pinned && 'sticky bottom-0')}>
          {bottom}
        </div>
      )}
    </div>
  );
}
