'use client';
import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { snapToStep } from '../lib/number.ts';
import { useControllable } from './hooks.ts';

export type Range = [number, number];

export interface RangeBounds {
  min: number;
  max: number;
  step: number;
  /** 두 손잡이 사이 최소 간격 (기본 0 — 겹칠 수 있다) */
  minDistance?: number;
}

/** 가장 가까운 칸(min 부터 step 간격)에 맞추고 범위 안으로. 소수 칸도 떠다니는 오차를 남기지 않는다 */
export const snapValue = (v: number, b: RangeBounds): number => snapToStep(v, b);

/** 손잡이 하나를 옮긴다 — 다른 손잡이를 넘지 않고 minDistance 만큼 떨어져 있다 */
export function moveThumb(range: readonly [number, number], which: 0 | 1, next: number, b: RangeBounds): Range {
  const d = b.minDistance ?? 0;
  const v = snapValue(next, b);
  if (which === 0) return [Math.max(b.min, Math.min(v, range[1] - d)), range[1]];
  return [range[0], Math.min(b.max, Math.max(v, range[0] + d))];
}

/** 누른 값에서 가까운 손잡이. 두 손잡이가 겹쳐 있으면 누른 쪽 방향의 손잡이 — 단 범위 끝에서 겹치면 움직일 수 있는 쪽(최댓값은 작은 쪽, 최솟값은 큰 쪽) */
export function nearestThumb(v: number, [a, b]: readonly [number, number], bounds?: Pick<RangeBounds, 'min' | 'max'>): 0 | 1 {
  if (a === b) {
    if (bounds && a >= bounds.max) return 0;
    if (bounds && a <= bounds.min) return 1;
    return v < a ? 0 : 1;
  }
  return Math.abs(v - a) <= Math.abs(v - b) ? 0 : 1;
}

/** 키 하나가 보내는 목표 값 (범위 · 다른 손잡이 제한은 moveThumb 가 건다). 다루지 않는 키는 undefined */
export function keyTarget(key: string, current: number, b: RangeBounds, bigStep: number): number | undefined {
  switch (key) {
    case 'ArrowRight':
    case 'ArrowUp':
      return current + b.step;
    case 'ArrowLeft':
    case 'ArrowDown':
      return current - b.step;
    case 'PageUp':
      return current + bigStep;
    case 'PageDown':
      return current - bigStep;
    case 'Home':
      return b.min;
    case 'End':
      return b.max;
    default:
      return undefined;
  }
}

export interface RangeSliderProps {
  label: string;
  hideLabel?: boolean;
  value?: Range;
  /** 처음 값 (기본 [min, max]) */
  defaultValue?: Range;
  onValueChange?: (value: Range) => void;
  min?: number;
  max?: number;
  step?: number;
  /** 두 손잡이 사이 최소 간격 */
  minDistance?: number;
  /** PageUp · PageDown 한 번의 폭 (기본 범위의 1/10, step 의 배수) */
  bigStep?: number;
  /** 보이고 읽어 주는 값 (예: v => `${v}분`) */
  format?: (value: number) => string;
  hideValue?: boolean;
  disabled?: boolean;
  /** 폼 이름 — 같은 이름의 숨은 입력 둘(작은 값, 큰 값 순서) */
  name?: string;
  className?: string;
}

/** 손잡이 가운데 자리 — 길 양끝에서 손잡이 반지름만큼 들어간다 (Slider 의 브라우저 range 와 같은 자리) */
const at = (p: number) => `calc(var(--slider-thumb) / 2 + (100% - var(--slider-thumb)) * ${p})`;

/**
 * 범위 고르기 — 손잡이 둘로 [작은 값, 큰 값] 을 고른다. 길 · 손잡이 모양은 Slider 와 같다.
 * 손잡이는 서로 넘어가지 않고, 길 아무 곳이나 누르면 가까운 손잡이가 그리로 간다.
 */
export function RangeSlider({
  label,
  hideLabel,
  value: valueProp,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  minDistance = 0,
  bigStep: bigStepProp,
  format = String,
  hideValue,
  disabled,
  name,
  className,
}: RangeSliderProps) {
  const ui = useUiText();
  const labelId = `${useId()}-label`;
  const [range, setRange] = useControllable<Range>(valueProp, defaultValue ?? [min, max], onValueChange);
  const [dragging, setDragging] = useState<0 | 1 | null>(null);
  const track = useRef<HTMLDivElement>(null);
  const thumbs = useRef<(HTMLDivElement | null)[]>([]);
  // 끌기 중에는 그림이 따라오기 전에 다음 움직임이 올 수 있어 최신 값을 따로 들고 있는다
  const latest = useRef(range);
  latest.current = range;
  const bounds: RangeBounds = { min, max, step, minDistance };
  const bigStep = bigStepProp ?? Math.max(step, Math.round((max - min) / 10 / step) * step);
  const pct = (v: number) => (max > min ? (v - min) / (max - min) : 0);
  const [lo, hi] = range;

  const update = (next: Range) => {
    const [a, b] = latest.current;
    if (next[0] === a && next[1] === b) return;
    latest.current = next;
    haptic('selection');
    setRange(next);
  };
  const valueAt = (clientX: number) => {
    const r = track.current!.getBoundingClientRect();
    const t = thumbs.current[0]?.offsetWidth ?? 0;
    const p = r.width > t ? (clientX - r.left - t / 2) / (r.width - t) : 0;
    return min + Math.min(1, Math.max(0, p)) * (max - min);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled || e.button !== 0) return;
    e.preventDefault();
    const v = valueAt(e.clientX);
    const which = nearestThumb(v, latest.current, bounds);
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(which);
    thumbs.current[which]?.focus({ preventScroll: true });
    update(moveThumb(latest.current, which, v, bounds));
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging === null) return;
    update(moveThumb(latest.current, dragging, valueAt(e.clientX), bounds));
  };
  const endDrag = () => setDragging(null);

  const onKeyDown = (which: 0 | 1) => (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const target = keyTarget(e.key, latest.current[which], bounds, bigStep);
    if (target === undefined) return;
    e.preventDefault();
    update(moveThumb(latest.current, which, target, bounds));
  };

  const thumbProps = [
    { v: lo, label: fill(ui.rangeSliderMin, { label }), vmin: min, vmax: hi - minDistance },
    { v: hi, label: fill(ui.rangeSliderMax, { label }), vmin: lo + minDistance, vmax: max },
  ] as const;

  return (
    <div className={cn('flex min-w-0 flex-col gap-1', disabled && 'opacity-(--state-disabled)', className)}>
      <div className={cn('flex items-baseline justify-between gap-3', hideLabel && hideValue && 'sr-only')}>
        <span id={labelId} className={cn('text-label text-text', hideLabel && 'sr-only')}>
          {label}
        </span>
        {!hideValue && (
          // 손잡이마다 값을 읽어 주므로 이 줄은 눈으로만 본다
          <output aria-hidden className="font-mono text-caption text-text-muted tabular-nums">
            {fill(ui.rangeSliderValue, { from: format(lo), to: format(hi) })}
          </output>
        )}
      </div>
      <div
        ref={track}
        role="group"
        aria-labelledby={labelId}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        className={cn('relative h-(--size-touch) w-full touch-pan-y select-none', disabled ? 'cursor-not-allowed' : 'cursor-pointer')}
      >
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 h-(--slider-track-height) -translate-y-1/2 rounded-full bg-border-input" />
        <div aria-hidden className="pointer-events-none absolute top-1/2 h-(--slider-track-height) -translate-y-1/2 rounded-full bg-accent-strong" style={{ left: at(pct(lo)), right: at(1 - pct(hi)) }} />
        {thumbProps.map((t, i) => (
          <div
            key={i}
            ref={(el) => {
              thumbs.current[i] = el;
            }}
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-label={t.label}
            aria-valuemin={t.vmin}
            aria-valuemax={t.vmax}
            aria-valuenow={t.v}
            aria-valuetext={format(t.v)}
            aria-orientation="horizontal"
            aria-disabled={disabled || undefined}
            onKeyDown={onKeyDown(i as 0 | 1)}
            style={{ left: at(pct(t.v)) }}
            className={cn(
              'absolute top-1/2 size-(--slider-thumb) -translate-1/2 rounded-full bg-knob shadow-2 ring-1 ring-border-input transition-[scale] spring-snappy',
              'outline-offset-2 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-focus',
              dragging === i && 'z-10 scale-(--slider-thumb-pressed-scale) reduced:scale-100',
            )}
          />
        ))}
      </div>
      {name && (
        <>
          <input type="hidden" name={name} value={lo} />
          <input type="hidden" name={name} value={hi} />
        </>
      )}
    </div>
  );
}
