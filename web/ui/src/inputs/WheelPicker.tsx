'use client';
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { nearestEnabled, rovingIndex } from '../lib/roving.ts';
import { useControllable } from './hooks.ts';

export interface WheelOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface WheelColumn {
  id: string;
  /** 읽어 주는 열 이름 (시 · 분) */
  label: string;
  options: WheelOption[];
}

export interface WheelPickerProps {
  /** 읽어 주는 묶음 이름 */
  label: string;
  columns: WheelColumn[];
  /** 열마다 고른 값 (columns 와 같은 순서) */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** 보이는 줄 수 (가운데가 고른 줄). 기본 5 */
  rows?: 3 | 5;
  disabled?: boolean;
  className?: string;
}

const PAGE = 5;

/** 스핀 버튼 키 — ↑ 다음 값, ↓ 이전 값, PageUp·PageDown 다섯 칸, Home·End 처음·끝. 다른 키는 undefined */
export function wheelKeyTarget(key: string, index: number, count: number): number | undefined {
  return rovingIndex(key, index, count, { orientation: 'vertical', upIsNext: true, wrap: false, page: PAGE, fromNone: 'first' }) ?? undefined;
}

/** index 가 비활성이면 dir 쪽으로 가장 가까운 활성 칸, 그쪽에 없으면 반대쪽. 모두 비활성이면 index 그대로 */
export function wheelStep(options: WheelOption[], index: number, dir: 1 | -1): number {
  return nearestEnabled(index, dir, options) ?? index;
}

/** 굴린 거리(scrollTop)를 가운데 줄의 칸 번호로 */
export const wheelIndexAt = (scrollTop: number, itemHeight: number, count: number) => Math.max(0, Math.min(count - 1, Math.round(scrollTop / itemHeight)));

function Column({ column, index, rows, disabled, onPick }: { column: WheelColumn; index: number; rows: number; disabled?: boolean; onPick: (i: number) => void }) {
  const m = useMotionTokens();
  const el = useRef<HTMLDivElement>(null);
  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // 굴리는 동안 가운데에 온 줄 — 손을 떼고 멈추면 그 줄을 고른다
  const [center, setCenter] = useState(index);
  const n = column.options.length;
  const itemHeight = () => (el.current ? el.current.clientHeight / rows : 0);

  // 고른 칸을 가운데로. 처음(하이드레이션 직후)은 바로, 그 뒤는 부드럽게 (동작 줄이기는 바로)
  // hako-debt: 서버 그림에서는 첫 줄이 가운데라 인라인으로 둔 바퀴는 하이드레이션 때 한 번 뛴다, 서버에서 그리는 화면에 바퀴를 펼쳐 두게 되면 첫 그림을 transform 으로 맞춘다
  const first = useRef(true);
  const current = useRef(index);
  current.current = index;
  useLayoutEffect(() => {
    const box = el.current;
    const h = itemHeight();
    setCenter(index);
    if (!box || !h) return;
    const instant = first.current || m.reduced;
    first.current = false;
    if (Math.abs(box.scrollTop - index * h) >= 1) box.scrollTo({ top: index * h, behavior: instant ? 'instant' : 'smooth' });
  }, [index, m.reduced]);
  // 숨겨 둔 겹침(TimePicker) 안에서는 처음에 높이가 0 이라 못 맞춘다 — 크기가 생기거나 바뀌면 고른 칸으로 바로 다시 맞춘다
  useEffect(() => {
    const box = el.current;
    if (!box || typeof ResizeObserver !== 'function') return;
    const ro = new ResizeObserver(() => {
      const h = itemHeight();
      if (!h) return;
      first.current = false;
      box.scrollTo({ top: current.current * h, behavior: 'instant' });
    });
    ro.observe(box);
    return () => {
      ro.disconnect();
      clearTimeout(settle.current);
    };
  }, []);

  const onScroll = () => {
    const box = el.current;
    const h = itemHeight();
    if (!box || !h) return;
    setCenter(wheelIndexAt(box.scrollTop, h, n));
    clearTimeout(settle.current);
    // 손을 뗀 뒤 맞춰 멈출 때까지 기다린다 (scrollend 는 Safari 가 늦게 지원해서 쓰지 않는다)
    settle.current = setTimeout(() => {
      const at = wheelIndexAt(box.scrollTop, h, n);
      const ok = wheelStep(column.options, at, at >= index ? 1 : -1);
      if (ok !== index) onPick(ok);
      else if (Math.abs(box.scrollTop - index * h) >= 1) box.scrollTo({ top: index * h, behavior: m.reduced ? 'instant' : 'smooth' });
    }, m.duration('fast') * 1000);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const to = wheelKeyTarget(e.key, index, n);
    if (to === undefined || disabled) return;
    e.preventDefault();
    const ok = wheelStep(column.options, to, to >= index ? 1 : -1);
    if (ok !== index) onPick(ok);
  };

  const pad = `calc(var(--size-touch) * ${(rows - 1) / 2})`;
  return (
    <div
      ref={el}
      role="spinbutton"
      tabIndex={disabled ? -1 : 0}
      aria-label={column.label}
      aria-valuemin={0}
      aria-valuemax={Math.max(0, n - 1)}
      aria-valuenow={index}
      aria-valuetext={column.options[index]?.label}
      aria-disabled={disabled || undefined}
      onScroll={onScroll}
      onKeyDown={onKeyDown}
      className={cn(
        'relative z-1 min-w-16 flex-1 snap-y snap-mandatory overscroll-contain rounded-md outline-offset-2 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-focus [&::-webkit-scrollbar]:hidden',
        disabled ? 'cursor-not-allowed overflow-hidden' : 'overflow-y-auto',
      )}
      style={{ height: `calc(var(--size-touch) * ${rows})`, paddingBlock: pad }}
    >
      {/* 줄 하나하나는 읽지 않는다 — 열(스핀 버튼)이 고른 줄의 글자를 읽어 준다 */}
      {/* hako-debt: 줄 높이는 size.touch 고정(굴린 거리로 칸을 세려고), type.label 은 글자 200% 까지 들어간다, 그보다 큰 글자를 받게 되면 줄 높이를 글자 줄 높이로 */}
      {column.options.map((o, i) => (
        <div
          key={o.value}
          aria-hidden
          onClick={() => !disabled && !o.disabled && i !== index && onPick(i)}
          className={cn(
            'flex h-(--size-touch) snap-center items-center justify-center px-2 text-label whitespace-nowrap tabular-nums select-none',
            'transition-colors duration-fast ease-standard',
            i === center ? 'font-semibold text-text' : 'font-normal text-text-subtle',
            o.disabled ? 'opacity-(--state-disabled)' : !disabled && 'cursor-pointer',
          )}
        >
          {o.label}
        </div>
      ))}
    </div>
  );
}

/**
 * 바퀴 고르기 — 열마다 위아래로 굴려 가운데 줄을 고른다 (휴대폰 시계 앱의 바퀴). 손을 떼면 가장 가까운 줄에 맞춰 멈추고,
 * 줄을 누르거나 키보드(↑↓ · PageUp · PageDown · Home · End)로도 고른다. 열 하나가 스핀 버튼 하나다.
 */
export function WheelPicker({ label, columns, value: valueProp, defaultValue, onValueChange, rows = 5, disabled, className }: WheelPickerProps) {
  const [value, setValue] = useControllable(valueProp, defaultValue ?? columns.map((c) => c.options[wheelStep(c.options, 0, 1)]?.value ?? ''), onValueChange);
  return (
    <div role="group" aria-label={label} aria-disabled={disabled || undefined} className={cn('relative flex w-full gap-1', disabled && 'opacity-(--state-disabled)', className)}>
      {/* 가운데 줄 띠 — 모든 열에 걸친다 */}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 h-(--size-touch) -translate-y-1/2 rounded-md bg-surface-2" />
      {columns.map((c, ci) => {
        const found = c.options.findIndex((o) => o.value === value[ci]);
        const index = found < 0 ? wheelStep(c.options, 0, 1) : found;
        return (
          <Column
            key={c.id}
            column={c}
            index={index}
            rows={rows}
            disabled={disabled}
            onPick={(i) => {
              const next = columns.map((col, k) => (k === ci ? (col.options[i]?.value ?? '') : (value[k] ?? col.options[wheelStep(col.options, 0, 1)]?.value ?? '')));
              haptic('selection');
              setValue(next);
            }}
          />
        );
      })}
    </div>
  );
}
