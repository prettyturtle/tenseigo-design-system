'use client';
import { useRef, type CSSProperties, type KeyboardEvent } from 'react';
import { Icon, type LucideIcon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { rovingIndex } from '../lib/roving.ts';
import { usePress } from '../lib/usePress.ts';
import { useControllable } from './hooks.ts';

export interface SegmentOption {
  value: string;
  label: string;
  icon?: LucideIcon;
  disabled?: boolean;
}

export interface SegmentedControlProps {
  /** 읽어 주는 묶음 이름 */
  label: string;
  options: SegmentOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  size?: 'md' | 'lg';
  /** 부모 너비를 꽉 채운다 */
  block?: boolean;
  disabled?: boolean;
  className?: string;
}

function Segment({ option, checked, tabbable, size, disabled, onSelect, onKeyDown, refCb }: { option: SegmentOption; checked: boolean; tabbable: boolean; size: 'md' | 'lg'; disabled: boolean; onSelect: () => void; onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void; refCb: (el: HTMLButtonElement | null) => void }) {
  const { pressProps } = usePress<HTMLButtonElement>({ onKeyDown, disabled });
  return (
    <button
      ref={refCb}
      type="button"
      role="radio"
      aria-checked={checked}
      tabIndex={tabbable ? 0 : -1}
      disabled={disabled}
      onClick={onSelect}
      {...pressProps}
      className={cn(
        'hit-area pressable relative z-1 inline-flex min-w-0 cursor-pointer items-center justify-center rounded-full px-1 py-1 select-none',
        'disabled-state outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus',
        // 높이는 최소값 — 칸이 좁아 글이 두 줄이 될 때만 늘어난다 (한 줄이면 py-1 을 더해도 토큰 높이 안이다)
        size === 'md' ? 'min-h-(--segmented-height-md) text-caption font-semibold' : 'min-h-(--segmented-height-lg) text-label',
        checked ? 'text-text' : 'text-text-muted hover:text-text',
      )}
    >
      {/* 옆 여백(md 12 · lg 16) = px-1 + 빈 칸. 칸이 좁으면 빈 칸이 먼저 줄어 글자 자리를 내준다 — 넓을 때 모양은 그대로 */}
      <span aria-hidden className={size === 'md' ? 'w-2' : 'w-3'} />
      <span className="inline-flex max-w-full shrink-0 items-center gap-1">
        {option.icon && <Icon icon={option.icon} size={16} />}
        {/* 들어가면 한 줄, 그래도 모자라면 낱말 단위로(낱말이 칸보다 길면 글자 단위로) 줄을 바꾼다 — 자르지 않는다 */}
        <span className="min-w-0 text-center break-keep wrap-anywhere">{option.label}</span>
      </span>
      <span aria-hidden className={size === 'md' ? 'w-2' : 'w-3'} />
    </button>
  );
}

/**
 * 몇 개 중 하나 고르기 (보기 방식·결제 주기). 칸은 모두 같은 너비라 고른 표시(손잡이)가 칸 번호만큼 옮겨 가면 되고,
 * 글자 길이를 재지 않으므로 SwiftUI · Compose 에서도 같은 식으로 그린다. 옮겨 갈 때 snappy 스프링.
 */
export function SegmentedControl({ label, options, value: valueProp, defaultValue, onValueChange, size = 'md', block, disabled, className }: SegmentedControlProps) {
  // 첫 칸이 비활성이면 기본값·Tab 자리는 첫 활성 칸 — 비활성 칸만 Tab 을 받으면 묶음에 들어올 수 없다
  const firstEnabled = Math.max(0, options.findIndex((o) => !o.disabled));
  const [value, setValue] = useControllable(valueProp, defaultValue ?? options[firstEnabled]?.value ?? '', onValueChange);
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  const tabIndexAt = options[index]?.disabled ? firstEnabled : index;
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const n = options.length;

  // 화살표로 옮기면 바로 골라진다 (라디오 묶음 규칙). 비활성 칸은 건너뛴다
  const move = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const next = rovingIndex(e.key, i, options, { orientation: 'both' });
    if (next === null) return;
    e.preventDefault();
    refs.current[next]?.focus();
    haptic('selection');
    setValue(options[next]!.value);
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled || undefined}
      className={cn(
        'relative isolate auto-cols-fr grid-flow-col rounded-full bg-surface-2 p-(--segmented-padding)',
        block ? 'grid w-full' : 'inline-grid',
        className,
      )}
      style={{ '--n': n, '--i': index } as CSSProperties}
    >
      <span
        aria-hidden
        className="absolute inset-y-(--segmented-padding) left-(--segmented-padding) z-0 w-[calc((100%-var(--segmented-padding)*2)/var(--n))] translate-x-[calc(var(--i)*100%)] rounded-full bg-surface shadow-1 inset-ring inset-ring-border-input transition-[translate] spring-snappy"
      />
      {options.map((o, i) => (
        <Segment
          key={o.value}
          option={o}
          checked={i === index}
          tabbable={i === tabIndexAt}
          size={size}
          disabled={!!(disabled || o.disabled)}
          onSelect={() => {
            if (o.value !== value) haptic('selection');
            setValue(o.value);
          }}
          onKeyDown={(e) => move(e, i)}
          refCb={(el) => {
            refs.current[i] = el;
          }}
        />
      ))}
    </div>
  );
}
