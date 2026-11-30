'use client';
import { useId, type CSSProperties } from 'react';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { useControllable } from './hooks.ts';

export interface SliderProps {
  label: string;
  hideLabel?: boolean;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** 오른쪽에 보이고 읽어 주는 값 (예: v => `${v.toFixed(1)}×`) */
  format?: (value: number) => string;
  /** 값 표시를 숨긴다 */
  hideValue?: boolean;
  disabled?: boolean;
  name?: string;
  className?: string;
}

// Tailwind 는 소스의 글자 그대로를 찾으므로 손잡이 클래스는 엔진별로 풀어 쓴다
const webkitThumb =
  '[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:size-(--slider-thumb) [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:bg-knob [&::-webkit-slider-thumb]:shadow-2 [&::-webkit-slider-thumb]:ring-1 [&::-webkit-slider-thumb]:ring-border-input [&::-webkit-slider-thumb]:transition-[scale] [&::-webkit-slider-thumb]:spring-snappy';
const mozThumb =
  '[&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:size-(--slider-thumb) [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-knob [&::-moz-range-thumb]:shadow-2 [&::-moz-range-thumb]:ring-1 [&::-moz-range-thumb]:ring-border-input [&::-moz-range-thumb]:transition-[scale] [&::-moz-range-thumb]:spring-snappy';

/**
 * 범위 고르기 (재생 속도 등). 브라우저 기본 range 를 그대로 써서 키보드(←→ · Home · End · PageUp/Down)와 읽어 주기가 따라온다.
 * 채운 길은 accentStrong, 남은 길은 color.borderInput, 손잡이는 color.knob — 누르는 동안 1.15배.
 */
export function Slider({ label, hideLabel, value: valueProp, defaultValue = 50, onValueChange, min = 0, max = 100, step = 1, format = String, hideValue, disabled, name, className }: SliderProps) {
  const id = useId();
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;
  const text = format(value);
  return (
    <div className={cn('flex min-w-0 flex-col gap-1', disabled && 'opacity-(--state-disabled)', className)}>
      <div className={cn('flex items-baseline justify-between gap-3', hideLabel && hideValue && 'sr-only')}>
        <label htmlFor={id} className={cn('text-label text-text', hideLabel && 'sr-only')}>
          {label}
        </label>
        {!hideValue && (
          <output htmlFor={id} className="font-mono text-caption text-text-muted tabular-nums">
            {text}
          </output>
        )}
      </div>
      <input
        id={id}
        type="range"
        name={name}
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-valuetext={text}
        onChange={(e) => {
          haptic('selection');
          setValue(Number(e.target.value));
        }}
        style={{ '--v': `${pct}%` } as CSSProperties}
        className={cn(
          'h-(--size-touch) w-full cursor-pointer appearance-none bg-transparent outline-none disabled:cursor-not-allowed',
          '[&::-webkit-slider-runnable-track]:h-(--slider-track-height) [&::-webkit-slider-runnable-track]:rounded-full',
          '[&::-webkit-slider-runnable-track]:bg-[linear-gradient(90deg,var(--color-accent-strong)_var(--v),var(--color-border-input)_var(--v))]',
          webkitThumb,
          '[&::-webkit-slider-thumb]:mt-[calc((var(--slider-track-height)-var(--slider-thumb))/2)]',
          'active:[&::-webkit-slider-thumb]:scale-(--slider-thumb-pressed-scale) focus-visible:[&::-webkit-slider-thumb]:outline-2 focus-visible:[&::-webkit-slider-thumb]:outline-offset-2 focus-visible:[&::-webkit-slider-thumb]:outline-focus',
          '[&::-moz-range-track]:h-(--slider-track-height) [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-border-input',
          '[&::-moz-range-progress]:h-(--slider-track-height) [&::-moz-range-progress]:rounded-full [&::-moz-range-progress]:bg-accent-strong',
          mozThumb,
          'active:[&::-moz-range-thumb]:scale-(--slider-thumb-pressed-scale) focus-visible:[&::-moz-range-thumb]:outline-2 focus-visible:[&::-moz-range-thumb]:outline-offset-2 focus-visible:[&::-moz-range-thumb]:outline-focus',
          'reduced:active:[&::-webkit-slider-thumb]:scale-100 reduced:active:[&::-moz-range-thumb]:scale-100',
        )}
      />
    </div>
  );
}
