'use client';
import { Star } from 'lucide-react';
import { useRef, type KeyboardEvent } from 'react';
import { Icon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { rovingIndex } from '../lib/roving.ts';
import { fill } from '../lib/uiText.ts';
import { usePress } from '../lib/usePress.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { useControllable } from './hooks.ts';

export type RatingSize = 'sm' | 'md';

export interface RatingProps {
  /** 읽어 주는 이름 (장면 평가) */
  label: string;
  /** 고른 별 수. 읽기 전용이면 소수도 받는다 (0.5 단위로 그린다) */
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** 별 수. 기본 5 */
  max?: number;
  size?: RatingSize;
  /** 보여 주기만 (평균 평가) — 반 별까지 그린다 */
  readOnly?: boolean;
  disabled?: boolean;
  className?: string;
}

/** i 번째 별(0부터)을 얼마나 채우나 — 값을 가까운 0.5 로 맞춘 뒤 1 · 0.5 · 0 */
export function starFill(value: number, i: number): 0 | 0.5 | 1 {
  const v = Math.round(Math.max(0, value) * 2) / 2;
  return v >= i + 1 ? 1 : v >= i + 0.5 ? 0.5 : 0;
}

/** 라디오 묶음 키 — → ↑ 하나 올림, ← ↓ 하나 내림 (1 ~ max), Home · End. 안 골랐으면(0) 화살표는 첫 별. 다른 키는 undefined */
export function ratingKey(key: string, value: number, max: number): number | undefined {
  const i = rovingIndex(key, value - 1, max, { orientation: 'both', upIsNext: true, wrap: false, fromNone: 'first' });
  return i === null ? undefined : i + 1;
}

const glyph: Record<RatingSize, 16 | 24> = { sm: 16, md: 24 };

function Glyph({ fillRatio, size }: { fillRatio: 0 | 0.5 | 1; size: RatingSize }) {
  return (
    <span className="relative inline-grid shrink-0">
      <Icon icon={Star} size={glyph[size]} className={cn('transition-[color,fill] duration-fast ease-standard', fillRatio === 1 ? 'fill-current text-accent-strong' : 'fill-transparent text-text-subtle')} />
      {fillRatio === 0.5 && (
        <span className="absolute inset-y-0 left-0 w-1/2 overflow-hidden text-accent-strong">
          <Icon icon={Star} size={glyph[size]} className="fill-current" />
        </span>
      )}
    </span>
  );
}

function StarRadio({ n, checked, on, tabbable, size, disabled, onSelect, onKeyDown, refCb }: { n: number; checked: boolean; on: boolean; tabbable: boolean; size: RatingSize; disabled?: boolean; onSelect: () => void; onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void; refCb: (el: HTMLButtonElement | null) => void }) {
  const { pressProps } = usePress<HTMLButtonElement>({ onKeyDown, disabled });
  const t = useUiText();
  return (
    <button
      ref={refCb}
      type="button"
      role="radio"
      aria-checked={checked}
      aria-label={fill(t.ratingStar, { n })}
      tabIndex={tabbable ? 0 : -1}
      disabled={disabled}
      onClick={onSelect}
      {...pressProps}
      className="pressable disabled-state grid size-(--size-touch) cursor-pointer place-items-center rounded-full outline-offset-2 [--press-scale:var(--motion-press-scale-icon)] focus-visible:outline-2 focus-visible:outline-focus"
    >
      <Glyph fillRatio={on ? 1 : 0} size={size} />
    </button>
  );
}

/**
 * 별점 — 1 ~ max 개 중 고르기(라디오 묶음: ←→ · Home · End) 또는 보여 주기(readOnly, 반 별까지).
 * 고르는 별은 하나하나가 44 누름 칸이라 크기(sm · md)는 별 그림만 바꾼다.
 */
export function Rating({ label, value: valueProp, defaultValue = 0, onValueChange, max = 5, size = 'md', readOnly, disabled, className }: RatingProps) {
  const t = useUiText();
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  if (readOnly) {
    const shown = Math.round(Math.max(0, Math.min(max, value)) * 2) / 2;
    return (
      <span role="img" aria-label={fill(t.ratingOf, { label, max, n: shown })} className={cn('inline-flex items-center gap-1', className)}>
        {Array.from({ length: max }, (_, i) => (
          <Glyph key={i} fillRatio={starFill(value, i)} size={size} />
        ))}
      </span>
    );
  }

  const checkedN = Math.round(Math.max(0, Math.min(max, value)));
  const select = (n: number) => {
    if (n !== checkedN) haptic('selection');
    setValue(n);
  };
  return (
    <div role="radiogroup" aria-label={label} aria-disabled={disabled || undefined} className={cn('inline-flex items-center', className)}>
      {Array.from({ length: max }, (_, i) => (
        <StarRadio
          key={i}
          n={i + 1}
          checked={i + 1 === checkedN}
          on={i < checkedN}
          tabbable={checkedN ? i + 1 === checkedN : i === 0}
          size={size}
          disabled={disabled}
          onSelect={() => select(i + 1)}
          onKeyDown={(e) => {
            const n = ratingKey(e.key, checkedN, max);
            if (n === undefined) return;
            e.preventDefault();
            refs.current[n - 1]?.focus();
            select(n);
          }}
          refCb={(el) => {
            refs.current[i] = el;
          }}
        />
      ))}
    </div>
  );
}
