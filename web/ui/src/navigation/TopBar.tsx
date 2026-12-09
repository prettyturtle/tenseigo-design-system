'use client';
import { ChevronLeft, X } from 'lucide-react';
import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { IconButton } from '../actions/IconButton.tsx';
import { cn } from '../lib/cn.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { clamp, clampRatio } from '../lib/number.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface TopBarProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title: string;
  /** 제목 아래 한 줄 (예: 장면 이름, 진행) */
  subtitle?: string;
  /** 주면 왼쪽에 뒤로 버튼이 생긴다 */
  onBack?: () => void;
  backLabel?: string;
  /** 아래에서 올라온 화면(시트 · 전체 화면 덮개)이면 뒤로 대신 닫기(X) 버튼 — onBack 이 있으면 onBack 이 이긴다 */
  onClose?: () => void;
  closeLabel?: string;
  /** 뒤로 버튼 대신 왼쪽에 둘 것 (홈의 아바타 등) */
  leading?: ReactNode;
  /** 오른쪽 동작 — IconButton 1~2개 */
  actions?: ReactNode;
  /** 제목 자리에 둘 내용 (학습 중 진행 점 ProgressDots 등). 주면 막대 제목 · 부제는 보이지 않고, 제목은 읽어 주기만 한다 */
  center?: ReactNode;
  /** center = 가운데 제목(기본) · start = 왼쪽 정렬 제목 */
  align?: 'center' | 'start';
  /** 아래가 스크롤되어 내용이 막대 밑으로 들어갔을 때 — 아래 선이 나타난다 */
  scrolled?: boolean;
  /** 위 안전 영역(상태 표시줄 · 노치)만큼 띄운다 */
  safeArea?: boolean;
  /** 제목 요소 — 화면의 첫 제목이면 h1 (기본), 문서 안 예시처럼 이미 h1 이 있으면 h2 */
  titleAs?: 'h1' | 'h2' | 'span';
  /**
   * 큰 제목 — 막대 아래에 큰 제목을 두고, 스크롤하면 큰 제목이 막대 밑으로 들어가며 막대 제목이 나타난다.
   * TopBar 가 스스로 위에 붙으므로(sticky) 굴러가는 칸 안 맨 위에 둔다
   */
  large?: boolean;
}

/** 큰 제목이 막대 밑으로 들어간 정도 0~1 — 막대 아랫선과 큰 제목 윗선의 거리를 큰 제목 높이로 나눈다 */
export function largeTitleProgress(barBottom: number, titleTop: number, titleHeight: number): number {
  return clampRatio(barBottom - titleTop, titleHeight);
}

/** 막대 제목의 투명도 — 큰 제목이 반쯤 들어간 뒤부터 따라 나타난다. 동작 줄이기면 중간 없이 다 들어갔을 때 한 번에 */
export function barTitleOpacity(progress: number, reduced: boolean): number {
  if (reduced) return progress >= 1 ? 1 : 0;
  return clamp(progress * 2 - 1, 0, 1);
}

/** 앱 화면 위 막대 — 뒤로 · 제목 · 동작. 높이 56 (+ 안전 영역), 스크롤되면 아래 선이 서서히 나타난다. */
export function TopBar({
  title,
  subtitle,
  onBack,
  backLabel,
  onClose,
  closeLabel,
  leading,
  actions,
  center,
  align = 'center',
  scrolled = false,
  safeArea = true,
  titleAs: Title = 'h1',
  large = false,
  className,
  style,
  ...rest
}: TopBarProps) {
  const t = useUiText();
  const m = useMotionTokens();
  const bar = useRef<HTMLDivElement>(null);
  const big = useRef<HTMLDivElement>(null);
  // 서버와 첫 그림은 펼친 상태(0) — 스크롤 자리는 화면이 뜬 뒤에 잰다
  const [progress, setProgress] = useState(0);
  const [bigHeight, setBigHeight] = useState(0);

  useEffect(() => {
    if (!large || !bar.current || !big.current) return;
    const barEl = bar.current;
    const bigEl = big.current;
    let frame = 0;
    const read = () => {
      frame = 0;
      const h = bigEl.offsetHeight;
      setBigHeight(h);
      setProgress(largeTitleProgress(barEl.getBoundingClientRect().bottom, bigEl.getBoundingClientRect().top, h));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    // 어느 칸이 굴러가든(문서 · 화면 틀 · 미리보기 상자) 잡히게 문서에서 capture 로 듣는다 — scroll 은 거슬러 오르지 않는다
    document.addEventListener('scroll', schedule, { capture: true, passive: true });
    window.addEventListener('resize', schedule);
    const ro = new ResizeObserver(schedule);
    ro.observe(bigEl);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('scroll', schedule, { capture: true });
      window.removeEventListener('resize', schedule);
      ro.disconnect();
    };
  }, [large]);

  const start = onBack ? (
    <IconButton label={backLabel ?? t.back} icon={ChevronLeft} onClick={onBack} />
  ) : onClose ? (
    <IconButton label={closeLabel ?? t.close} icon={X} onClick={onClose} />
  ) : (
    leading
  );
  const dismissButton = Boolean(onBack ?? onClose);

  if (large) {
    const opacity = barTitleOpacity(progress, m.reduced);
    return (
      // 머리 전체가 큰 제목 높이만큼 위로 올라간 자리에서 붙고, 막대 줄은 그 안에서 맨 위에 다시 붙는다 — 큰 제목은 스크롤과 함께 저절로 흘러 막대 밑으로 들어간다
      <header data-top-bar-large="" className={cn('sticky z-20 bg-surface', className)} style={bigHeight ? { ...style, top: -bigHeight } : style} {...rest}>
        <div
          ref={bar}
          className={cn(
            'sticky top-0 z-10 border-b bg-surface transition-colors duration-base ease-standard',
            scrolled || progress >= 1 ? 'border-border' : 'border-transparent',
            safeArea && 'pt-[env(safe-area-inset-top)]',
          )}
        >
          <div
            className={cn(
              'grid min-h-(--top-bar-height) items-center gap-1 px-2',
              align === 'center' ? 'grid-cols-[1fr_minmax(0,max-content)_1fr]' : 'grid-cols-[auto_minmax(0,1fr)_auto]',
            )}
          >
            <div className="flex min-w-0 items-center gap-1 justify-self-start">{start}</div>
            {/* 읽어 주는 제목은 아래 큰 제목 하나 — 막대 제목은 보이기만 한다 */}
            {center !== undefined ? (
              <div className={cn('flex min-w-0 items-center', align === 'center' ? 'justify-center' : 'justify-start')}>{center}</div>
            ) : (
              <div aria-hidden="true" className={cn('min-w-0 py-1', align === 'center' ? 'text-center' : cn('text-left', !dismissButton && 'pl-2'))}>
                <span className={cn('block truncate text-body font-semibold', m.reduced && 'transition-opacity duration-base ease-standard')} style={{ opacity }}>
                  {title}
                </span>
              </div>
            )}
            <div className="flex min-w-0 items-center gap-1 justify-self-end">{actions}</div>
          </div>
        </div>
        <div ref={big} data-top-bar-large-title="" className="px-4 pt-1 pb-2">
          <Title className="block text-title break-keep text-text">{title}</Title>
          {subtitle && <p className="mt-1 text-caption text-text-muted">{subtitle}</p>}
        </div>
      </header>
    );
  }

  return (
    <header
      className={cn(
        'border-b bg-surface transition-colors duration-base ease-standard',
        scrolled ? 'border-border' : 'border-transparent',
        safeArea && 'pt-[env(safe-area-inset-top)]',
        className,
      )}
      style={style}
      {...rest}
    >
      <div
        className={cn(
          'grid min-h-(--top-bar-height) items-center gap-1 px-2',
          align === 'center' ? 'grid-cols-[1fr_minmax(0,max-content)_1fr]' : 'grid-cols-[auto_minmax(0,1fr)_auto]',
        )}
      >
        <div className="flex min-w-0 items-center gap-1 justify-self-start">{start}</div>
        {/* 왼쪽 정렬: 뒤로 버튼은 자체 여백이 있어 4, 아바타 같은 leading 은 글과 붙어 보이지 않게 12(gap 4 + 8) */}
        {center !== undefined ? (
          <div className={cn('flex min-w-0 items-center', align === 'center' ? 'justify-center' : 'justify-start')}>
            <Title className="sr-only">{title}</Title>
            {center}
          </div>
        ) : (
          <div className={cn('min-w-0 py-1', align === 'center' ? 'text-center' : cn('text-left', !dismissButton && 'pl-2'))}>
            <Title className="block truncate text-body font-semibold" title={title}>
              {title}
            </Title>
            {subtitle && <p className="truncate text-caption text-text-muted">{subtitle}</p>}
          </div>
        )}
        <div className="flex min-w-0 items-center gap-1 justify-self-end">{actions}</div>
      </div>
    </header>
  );
}
