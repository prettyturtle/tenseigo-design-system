'use client';
import { useRef, type KeyboardEvent } from 'react';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { rovingIndex } from '../lib/roving.ts';
import { usePress } from '../lib/usePress.ts';
import { useControllable } from './hooks.ts';

export interface SwatchOption {
  value: string;
  /** 읽어 주는 색 이름 (예: 밤색) — 색만으로 고르지 않게 반드시 준다 */
  label: string;
  /** 칸에 칠할 색 (CSS 색). 내용 자료라 부르는 쪽이 준다 — 머리색 · 옷 색 같은 인물 자료 */
  color: string;
  disabled?: boolean;
}

export interface SwatchPickerProps {
  /** 읽어 주는 묶음 이름 (예: 머리색) */
  label: string;
  options: SwatchOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  className?: string;
}

/** 누른 키로 갈 칸 번호 — →↓ 다음 · ←↑ 앞 · Home · End, 끝에서는 반대쪽으로 돌고 꺼진 칸은 건너뛴다. 다른 키 · 다 꺼졌으면 null */
export function swatchMove(key: string, index: number, disabled: boolean[]): number | null {
  return rovingIndex(key, index, disabled, { orientation: 'both' });
}

function Swatch({ option, checked, tabbable, disabled, onSelect, onKeyDown, refCb }: { option: SwatchOption; checked: boolean; tabbable: boolean; disabled: boolean; onSelect: () => void; onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void; refCb: (el: HTMLButtonElement | null) => void }) {
  const { pressProps } = usePress<HTMLButtonElement>({ onKeyDown, disabled });
  return (
    <button
      ref={refCb}
      type="button"
      role="radio"
      aria-checked={checked}
      aria-label={option.label}
      tabIndex={tabbable ? 0 : -1}
      disabled={disabled}
      onClick={onSelect}
      {...pressProps}
      className={cn(
        'hit-area pressable disabled-state size-8 shrink-0 cursor-pointer rounded-full inset-ring inset-ring-border-strong',
        // 고른 표시는 바탕과 칸 사이를 한 겹 띄운 accent 고리 — 포커스 고리는 그 바깥에 따로 보인다
        checked && 'ring-2 ring-accent-strong ring-offset-2 ring-offset-surface',
        'outline-offset-4 focus-visible:outline-2 focus-visible:outline-focus',
      )}
      style={{ backgroundColor: option.color }}
    />
  );
}

/**
 * 색 칸 몇 개 중 하나 고르기 (인물 머리색 등). 라디오 묶음이라 Tab 은 고른 칸 하나에 서고, 방향키로 옮기면 바로 골라진다.
 * 칸 색은 부르는 쪽 자료에서 온다. 고른 표시는 accent 고리, 이름은 각 칸이 읽어 준다.
 */
export function SwatchPicker({ label, options, value: valueProp, defaultValue, onValueChange, disabled, className }: SwatchPickerProps) {
  const firstEnabled = Math.max(0, options.findIndex((o) => !o.disabled));
  const [value, setValue] = useControllable(valueProp, defaultValue ?? '', onValueChange);
  const index = options.findIndex((o) => o.value === value);
  // 고른 칸이 없거나 꺼져 있으면 Tab 자리는 첫 활성 칸
  const tabIndexAt = index === -1 || options[index]?.disabled ? firstEnabled : index;
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const move = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const next = swatchMove(
      e.key,
      i,
      options.map((o) => !!(disabled || o.disabled)),
    );
    if (next === null) return;
    e.preventDefault();
    refs.current[next]?.focus();
    if (options[next]!.value !== value) haptic('selection');
    setValue(options[next]!.value);
  };

  return (
    <div role="radiogroup" aria-label={label} aria-disabled={disabled || undefined} className={cn('flex flex-wrap gap-3', className)}>
      {options.map((o, i) => (
        <Swatch
          key={o.value}
          option={o}
          checked={i === index}
          tabbable={i === tabIndexAt}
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
