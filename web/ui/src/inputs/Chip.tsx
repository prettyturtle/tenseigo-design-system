'use client';
import { Check } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { Icon, type LucideIcon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { usePress } from '../lib/usePress.ts';
import { useControllable } from './hooks.ts';

export type ChipVariant = 'choice' | 'filter';
export type ChipSize = 'md' | 'sm';

export interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-pressed' | 'onChange'> {
  children: ReactNode;
  /** choice = 고르면 체크가 들어오는 선택 칩 · filter = 고르면 채워지는 필터 칩 (개수 표시) */
  variant?: ChipVariant;
  selected?: boolean;
  defaultSelected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  /** 필터 칩 오른쪽 개수 — 자리 구분을 넣은 글자(formatNumber)로 줘도 된다 */
  count?: number | string;
  /** md(기본) = 34 · sm = 28, 글자 type.caption — 표 위 필터 막대처럼 촘촘한 곳 */
  size?: ChipSize;
  /** 앞 아이콘 (선택 칩은 고르면 체크로 바뀐다) */
  icon?: LucideIcon;
  /**
   * false 면 행동 칩 — 누르면 일을 하는 평범한 버튼(답변 예시 칩 등). 고름 상태가 없어 aria-pressed 를 달지 않고
   * selected 도 그리지 않는다. 기본 true(고르는 칩)
   */
  toggle?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * 칩 — 골라도 바깥 너비가 그대로다. 선택 칩은 체크가 왼쪽 여백(21) 안에서 나타나고 글자는 7 만큼 옮겨 간다
 * (8 + 체크 16 + 간격 4 = 28 = 21 + 7, 오른쪽 여백 21 → 14). 옮김은 레이아웃 밖(translate)이라 이웃 칩이 밀리지 않는다.
 */
export function Chip({ children, variant = 'choice', size = 'md', selected: selectedProp, defaultSelected = false, onSelectedChange, count, icon, toggle = true, disabled, className, onClick, onPointerDown, onKeyDown, onKeyUp, type = 'button', ref, ...rest }: ChipProps) {
  const [selectedState, setSelected] = useControllable(selectedProp, defaultSelected, onSelectedChange);
  const selected = toggle && selectedState;
  const { pressProps } = usePress<HTMLButtonElement>({ onPointerDown, onKeyDown, onKeyUp, disabled });
  const choice = variant === 'choice';
  // 선택 칩: 체크(또는 아이콘)가 들어올 자리만큼 글자를 옮긴다. 아이콘이 있으면 처음부터 그 자리에 있다.
  // 꺼져 있을 때도 translate 를 0 으로 걸어 두어, 고를 때 안쪽 요소의 기준 상자가 바뀌지 않게 한다
  const shift = choice && (selected || !!icon);
  return (
    <button
      ref={ref}
      type={type}
      aria-pressed={toggle ? selected : undefined}
      disabled={disabled}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || !toggle) return;
        haptic('selection');
        setSelected(!selected);
      }}
      {...pressProps}
      {...rest}
      className={cn(
        `hit-area pressable relative inline-flex h-(--chip-height) shrink-0 cursor-pointer items-center rounded-full px-(--chip-padding-x) ${size === 'sm' ? 'text-caption' : 'text-label'} font-medium whitespace-nowrap select-none`,
        // sm 은 높이 · 좌우 여백 변수만 바꾼다(백오피스 필터 막대의 28 · 10) — 체크 자리 · 글자 옮김 셈이 같은 변수를 따라간다
        size === 'sm' && '[--chip-height:calc(var(--spacing)*7)]',
        // sm 필터 칩은 여백 10. sm 선택 칩은 체크 자리(space 3 + 아이콘)만큼 글자가 옮겨 가도 넘치지 않게 18(오른쪽에 8 이 남는다) — 고르든 안 고르든 폭이 같다(md 와 같은 방식)
        size === 'sm' && (choice ? '[--chip-padding-x:calc(var(--spacing)*4.5)]' : '[--chip-padding-x:calc(var(--spacing)*2.5)]'),
        'disabled-state outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus',
        choice
          ? selected
            ? 'bg-accent-soft text-accent-strong inset-ring inset-ring-accent-strong/40 hover:bg-[color-mix(in_srgb,var(--color-accent-soft)_80%,var(--color-accent))]'
            : 'text-text inset-ring inset-ring-border-input hover:bg-surface-2'
          : selected
            ? 'bg-text text-bg inset-ring inset-ring-text'
            : 'text-text inset-ring inset-ring-border-input hover:bg-surface-2',
        className,
      )}
    >
      {choice && (
        <span aria-hidden className="absolute top-1/2 left-2 grid size-(--icon-size-sm) -translate-y-1/2 place-items-center">
          {icon && (
            <Icon icon={icon} size={16} className={cn('col-start-1 row-start-1 transition-[opacity,scale] duration-fast ease-standard', selected ? 'scale-50 opacity-0' : 'opacity-100')} />
          )}
          <Icon
            icon={Check}
            size={16}
            className={cn('col-start-1 row-start-1 transition-[opacity,scale] spring-snappy', selected ? 'scale-100 opacity-100' : 'scale-50 opacity-0')}
          />
        </span>
      )}
      <span className={cn('inline-flex items-center gap-2 transition-[translate] spring-snappy', shift ? 'translate-x-[calc(var(--spacing)*3+var(--icon-size-sm)-var(--chip-padding-x))]' : 'translate-x-0')}>
        {children}
        {count !== undefined && <span className={cn('tabular-nums', selected ? 'opacity-80' : 'text-text-muted')}>{count}</span>}
      </span>
    </button>
  );
}
