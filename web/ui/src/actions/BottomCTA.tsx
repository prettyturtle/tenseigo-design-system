import type { HTMLAttributes, ReactNode, Ref } from 'react';
import { cn } from '../lib/cn.ts';
import { Button, type ButtonProps } from './Button.tsx';

/** 버튼 하나 — Button 의 속성을 그대로 받되 크기·폭은 BottomCTA 가 정한다 (size, 꽉 채움) */
export interface BottomCTAAction extends Omit<ButtonProps, 'size' | 'block' | 'children'> {
  label: ReactNode;
}

export interface BottomCTAProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** 주요 버튼 (기본 variant primary) */
  primary: BottomCTAAction;
  /** 보조 버튼 (기본 variant secondary) — 가로면 왼쪽, 세로면 아래 */
  secondary?: BottomCTAAction;
  /** row: 나란히(폭이 모자라면 주요 버튼이 위로 감긴다) · column: 위아래로 쌓기(주요 버튼이 위) */
  layout?: 'row' | 'column';
  /** 버튼 위(또는 아래) 짧은 안내 한 줄 */
  helper?: ReactNode;
  /** 안내 줄 자리 — above: 버튼 위(기본) · below: 버튼 아래 */
  helperPlacement?: 'above' | 'below';
  /** 위쪽 가장자리를 화면 바탕색으로 서서히 덮어, 아래로 지나가는 내용이 칸에 잘려 보이지 않게 한다 (static 이면 늘 없음) */
  fade?: boolean;
  /** sticky: 굴러가는 칸의 아래에 붙음(기본) · fixed: 화면 아래에 고정 · static: 붙지 않고 바탕도 없다 (이미 붙어 있는 부모 안에 둘 때) */
  position?: 'sticky' | 'fixed' | 'static';
  /** 버튼 크기 (기본 lg) */
  size?: 'md' | 'lg';
  /** 아래 탭 막대(TabBar) 바로 위에 둘 때 — 홈 표시줄 여백은 탭 막대가 가지므로 아래 여백을 작게(space.3) 줄인다 */
  aboveTabs?: boolean;
  ref?: Ref<HTMLDivElement>;
}

/**
 * 모바일 화면 아래에 붙는 큰 주요 버튼 칸. 버튼은 폭을 꽉 채우고(lg), 홈 표시줄(안전 영역)만큼 아래를 띄운다.
 * 버튼 순서는 Dialog 와 같다 — 가로는 보조 왼쪽·주요 오른쪽, 좁거나 세로면 주요 버튼이 위.
 */
export function BottomCTA({ primary, secondary, layout = 'row', helper, helperPlacement = 'above', fade = true, position = 'sticky', size = 'lg', aboveTabs = false, className, ref, ...rest }: BottomCTAProps) {
  const { label: primaryLabel, variant: primaryVariant = 'primary', className: primaryClass, ...primaryRest } = primary;
  const main = (
    <Button key="primary" size={size} block variant={primaryVariant} {...primaryRest} className={cn(layout === 'row' && 'flex-1', primaryClass)}>
      {primaryLabel}
    </Button>
  );
  let other: ReactNode = null;
  if (secondary) {
    const { label, variant = 'secondary', className: c, ...r } = secondary;
    other = (
      <Button key="secondary" size={size} block variant={variant} {...r} className={cn(layout === 'row' && 'flex-1', c)}>
        {label}
      </Button>
    );
  }
  const note = helper && <p className="text-center text-caption text-text-muted">{helper}</p>;
  return (
    <div
      ref={ref}
      {...rest}
      className={cn(
        position !== 'static' && 'z-10 bg-bg',
        position === 'sticky' ? 'sticky bottom-0' : position === 'fixed' && 'fixed inset-x-0 bottom-0',
        fade && position !== 'static' && 'before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-6 before:bg-linear-to-t before:from-bg before:to-transparent',
        className,
      ) || undefined}
    >
      <div className={cn('mx-auto flex w-full max-w-(--sheet-max-width) flex-col gap-2 px-5 pt-3', aboveTabs ? 'pb-3' : 'pb-[max(var(--space-5),env(safe-area-inset-bottom))]')}>
        {helperPlacement === 'above' && note}
        {/* 가로: DOM 은 보조 → 주요(읽는 순서 = 보이는 순서), 감기면 wrap-reverse 로 주요가 윗줄 */}
        <div className={cn('flex gap-2', layout === 'row' ? 'flex-wrap-reverse' : 'flex-col')}>{layout === 'row' ? [other, main] : [main, other]}</div>
        {helperPlacement === 'below' && note}
      </div>
    </div>
  );
}
