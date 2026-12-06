'use client';
import { ChevronRight } from 'lucide-react';
import { use, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { Icon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { usePress } from '../lib/usePress.ts';
import { SwipeRowContext } from './swipeRow.ts';

export interface ListProps extends HTMLAttributes<HTMLDivElement> {
  /** 묶음 제목 (목록 위 작은 글자) */
  header?: string;
  /** 목록 아래 도움말 */
  footer?: string;
  /** inset = 둥근 면 위에 묶음 (설정 화면) · plain = 면 없이 가장자리까지 */
  variant?: 'inset' | 'plain';
  children: ReactNode;
}

/** 한 줄씩 쌓는 목록. 줄 사이 선은 글자 시작점부터 그어진다 (앞 칸 아래는 비움). */
export function List({ header, footer, variant = 'inset', className, children, ...rest }: ListProps) {
  return (
    <div className={cn('min-w-0', className)} {...rest}>
      {header && <h3 className="px-4 pb-2 text-caption font-semibold text-text-subtle">{header}</h3>}
      <ul className={cn('min-w-0 overflow-hidden', variant === 'inset' && 'rounded-lg bg-surface shadow-[inset_0_0_0_1px_var(--color-border)]')}>
        {/* 바깥 SwipeActions 의 줄 문맥은 여기서 끊는다 — 안쪽 목록(줄에서 포털로 뜬 Popover · Menu 포함)은 제 바탕을 칠한다 */}
        <SwipeRowContext value={null}>{children}</SwipeRowContext>
      </ul>
      {footer && <p className="px-4 pt-2 text-caption text-text-muted">{footer}</p>}
    </div>
  );
}

export interface ListItemProps extends Omit<HTMLAttributes<HTMLLIElement>, 'title'> {
  title: ReactNode;
  /** 제목 아래 한두 줄 */
  description?: ReactNode;
  /** 앞 칸 (아이콘 · 아바타) */
  leading?: ReactNode;
  /** 뒤 칸 (값 글자 · 태그 · 스위치). 눌리는 줄 안에는 다른 버튼을 두지 않는다 */
  trailing?: ReactNode;
  /** 줄과 따로 눌리는 뒤 칸 (읽음 · 되돌리기 버튼) — 줄의 누름 영역 밖, › 뒤에 놓인다 */
  trailingAction?: ReactNode;
  /** 뒤에 › 를 붙인다 (다른 화면으로 넘어감) */
  chevron?: boolean;
  /** 주면 줄 전체가 버튼 */
  onPress?: (e: MouseEvent<HTMLElement>) => void;
  /** 주면 줄 전체가 링크 */
  href?: string;
  /** 고른 줄 (목록에서 하나 고르기) — 주면 aria-current */
  selected?: boolean;
  /** 지우기 같은 위험한 동작 줄 */
  destructive?: boolean;
  disabled?: boolean;
  /** 줄 요소 — 목록(List) 안이면 li(기본). 다른 줄(SwipeActions as="li") 안에 넣을 때는 div — 줄 사이 선은 감싼 줄이 긋는다 */
  as?: 'li' | 'div';
}

/** 목록 한 줄 — 앞 칸 · 제목 · 설명 · 뒤 칸. 눌리면 바탕이 옅게 어두워진다 (크기는 그대로). */
export function ListItem({ title, description, leading, trailing, trailingAction, chevron, onPress, href, selected: selectedProp, destructive, disabled, as: Row = 'li', className, ...rest }: ListItemProps) {
  const swipeRow = use(SwipeRowContext);
  // SwipeActions selected 면 줄 바탕이 이미 고른 색이라 aria-current 도 함께 준다 (ListItem 의 selected={false} 보다 먼저) — 바탕과 읽기가 어긋나지 않게
  const selected = !!swipeRow?.selected || selectedProp;
  // SwipeActions 안이면 올림 · 누름 · 고른 바탕을 밀리는 줄이 칠한다 — 여기서 칠하면 「더 보기」 칸 앞에서 끊긴다
  const paints = !swipeRow;
  const interactive = !!(onPress || href) && !disabled;
  const hasAction = !!trailingAction;
  // 줄 사이 선은 목록의 줄(li)이 긋는다 — div 로 다른 줄 안에 들어가면 감싼 줄이 긋는다
  const divider = Row === 'li' && 'shadow-[inset_0_-1px_0_var(--color-border)] [li:last-child_&]:shadow-none';
  const { pressProps } = usePress<HTMLElement>({ disabled: !interactive });
  // 글자 · 숫자 값만 칸이 모자라면 말줄임으로 줄인다 — 부품(태그 · 스위치 · 배지 · 아이콘)은 전처럼 줄이지도 자르지도 않는다
  const textValue = (typeof trailing === 'string' && trailing !== '') || typeof trailing === 'number';
  const row = (
    <>
      {leading && <span className={cn('flex shrink-0 items-center py-3 pl-4', destructive ? 'text-danger' : 'text-text-muted')}>{leading}</span>}
      <span
        className={cn(
          'flex min-h-(--list-min-height) min-w-0 flex-1 items-center gap-3 py-3',
          divider,
          hasAction ? 'pr-3' : 'pr-4',
          leading ? 'ml-3' : 'pl-4',
        )}
      >
        {/* 값 글자 줄에서는 제목이 가장 긴 어절(제목 · 값 칸 폭의 절반까지)보다 좁아지지 않는다 — 최소 폭을 자동(min-width: auto)으로 두고, 그 상한을 width 로 준다(flex-1 이라 너비 자체엔 안 쓰인다).
            break-keep 은 일본어 · 영어 화면에서도 최소 폭을 한 글자가 아닌 어절로 — 칸보다 긴 어절은 wrap-break-word 로 끊는다 */}
        <span className={textValue ? 'w-1/2 flex-1 break-keep wrap-break-word' : 'min-w-0 flex-1'}>
          <span className={cn('block text-body', destructive ? 'text-danger' : 'text-text',)}>{title}</span>
          {description && <span className="mt-1 block text-caption text-text-muted">{description}</span>}
        </span>
        {textValue ? (
          // 글은 그대로 DOM 에 있어 화면 낭독기는 다 읽는다. title 은 잘린 값을 마우스로 볼 수 있게
          <span className="min-w-0 truncate text-body text-text-muted" title={String(trailing)}>
            {trailing}
          </span>
        ) : (
          trailing && <span className="flex shrink-0 items-center text-body text-text-muted">{trailing}</span>
        )}
        {chevron && <Icon icon={ChevronRight} size={20} className="shrink-0 text-text-subtle" />}
      </span>
    </>
  );
  const cls = cn(
    'flex w-full min-w-0 items-stretch text-left',
    hasAction && 'flex-1',
    interactive &&
      (paints
        ? 'cursor-pointer transition-colors duration-instant ease-standard -outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus data-[pressed]:bg-surface-2 hover:bg-[color-mix(in_srgb,var(--color-surface-2)_50%,transparent)]'
        : 'cursor-pointer -outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus'),
    // 누르지 않는 줄은 밀리는 줄이 알아챌 표시(data-swipe-target)가 없으니 고른 바탕을 제 칸에 깐다 (전과 같음)
    (paints || !interactive) && selected && !hasAction && 'bg-accent-soft',
    disabled && 'opacity-38',
  );
  return (
    // 뒤 동작이 있으면 줄과 나란히 놓는다 — 버튼 안에 버튼을 넣지 않고, 고른 줄 바탕은 두 칸에 함께 깐다
    <Row className={cn('min-w-0', hasAction && 'flex items-stretch', (paints || !interactive) && hasAction && selected && 'bg-accent-soft', className)} {...(rest as HTMLAttributes<HTMLElement>)}>
      {href && interactive ? (
        <a href={href} aria-current={selected ? 'page' : undefined} data-swipe-target={swipeRow ? '' : undefined} onClick={onPress} {...pressProps} className={cls}>
          {row}
        </a>
      ) : onPress ? (
        <button type="button" aria-current={selected || undefined} data-swipe-target={swipeRow && interactive ? '' : undefined} disabled={disabled} onClick={onPress} {...pressProps} className={cls}>
          {row}
        </button>
      ) : (
        <div className={cls}>{row}</div>
      )}
      {hasAction && <span className={cn('flex shrink-0 items-center pr-4', divider)}>{trailingAction}</span>}
    </Row>
  );
}
