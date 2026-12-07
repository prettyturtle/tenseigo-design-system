'use client';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { cn } from '../lib/cn.ts';
import { PresenceReset, useMotionTokens } from '../lib/motion.ts';
import { clamp, clampRatio } from '../lib/number.ts';

export type ProgressVariant = 'bar' | 'ring';
export type ProgressSize = 'sm' | 'md' | 'lg';

/** value / max 를 0–1 로 자른다 (max 가 0 이하거나 값이 수가 아니면 0) */
export const progressRatio = (value: number, max: number): number => clampRatio(value, max);

export interface ProgressProps {
  variant?: ProgressVariant;
  value?: number;
  max?: number;
  /** 얼마나 남았는지 모를 때. value 를 무시하고 계속 흐른다 */
  indeterminate?: boolean;
  size?: ProgressSize;
  /** 읽어 주는 이름 (예: 수업 진행) — 반드시 준다 */
  label: string;
  /** 읽어 주는 값 (기본 "3 / 8") */
  valueText?: string;
  /** 막대 위에 이름과 값을 글자로 보여 준다 / 고리 가운데 내용 */
  showLabel?: boolean;
  /** 고리 가운데 자리 (기본은 백분율) */
  children?: ReactNode;
  /** 기준 눈금 (예: 목표 80) — Gauge 와 같다. 0~max 안의 값만 그리고, 모를 때(indeterminate)는 그리지 않는다. 뜻은 valueText 에도 적는다 */
  thresholds?: number[];
  className?: string;
}

const barHeight: Record<ProgressSize, string> = { sm: 'h-1', md: 'h-2', lg: 'h-3' };
const ring: Record<ProgressSize, { box: number; stroke: number; text: string }> = {
  sm: { box: 24, stroke: 3, text: 'hidden' },
  md: { box: 48, stroke: 5, text: 'text-caption font-semibold' },
  lg: { box: 72, stroke: 6, text: 'text-label' },
};

/**
 * 진행 막대 · 고리. 채워질 때 gentle 스프링으로 따라가고, 모를 때(indeterminate)는 조각이 흐른다.
 * 채움은 accentStrong, 바탕은 surface2 (UI 대비 3 이상).
 */
export function Progress({ variant = 'bar', value = 0, max = 100, indeterminate = false, size = 'md', label, valueText, showLabel = false, children, thresholds = [], className }: ProgressProps) {
  const m = useMotionTokens();
  const ratio = progressRatio(value, max);
  const marks = indeterminate ? [] : thresholds.filter((t) => t >= 0 && t <= max);
  const aria = {
    role: 'progressbar' as const,
    'aria-label': label,
    'aria-valuemin': indeterminate ? undefined : 0,
    'aria-valuemax': indeterminate ? undefined : max,
    'aria-valuenow': indeterminate ? undefined : clamp(value, 0, max),
    'aria-valuetext': indeterminate ? undefined : (valueText ?? `${Math.round(clamp(value, 0, max))} / ${max}`),
    'aria-busy': indeterminate || undefined,
  };
  const loop = { duration: m.duration('deliberate') * 2, ease: m.ease('standard'), repeat: Infinity };

  if (variant === 'ring') {
    const r = ring[size];
    const radius = (r.box - r.stroke) / 2;
    return (
      <div {...aria} className={cn('relative inline-grid shrink-0 place-items-center', className)} style={{ width: r.box, height: r.box }}>
        {/* 끝없이 돌기 — 막힌 자리에서 처음 그려지면 멈춘다. 첫 모습은 같다(0° · 360°) */}
        <PresenceReset>
          <motion.svg
            viewBox={`0 0 ${r.box} ${r.box}`}
            width={r.box}
            height={r.box}
            aria-hidden
            className={cn('absolute inset-0', marks.length > 0 && 'overflow-visible')}
            animate={indeterminate && !m.reduced ? { rotate: [0, 360] } : undefined}
            transition={indeterminate ? { duration: m.duration('deliberate') * 1.5, ease: 'linear', repeat: Infinity } : undefined}
          >
            <circle cx={r.box / 2} cy={r.box / 2} r={radius} fill="none" strokeWidth={r.stroke} className="stroke-surface-2" />
            {/* 12시 방향에서 시작 */}
            <g transform={`rotate(-90 ${r.box / 2} ${r.box / 2})`}>
            <motion.circle
              cx={r.box / 2}
              cy={r.box / 2}
              r={radius}
              fill="none"
              strokeWidth={r.stroke}
              strokeLinecap="round"
              className="stroke-accent-strong"
              // 동작 줄이기의 숨쉬기는 initial={false} 면 붙을 때 막혀 영영 시작하지 않는다 — 첫 모습이 같은 값으로 준다
              initial={indeterminate && m.reduced ? { pathLength: 0.3, opacity: 1 } : false}
              animate={indeterminate ? (m.reduced ? { pathLength: 0.3, opacity: [1, 0.4, 1] } : { pathLength: 0.3 }) : { pathLength: Math.max(ratio, 0.001), opacity: ratio > 0 ? 1 : 0 }}
              transition={indeterminate && m.reduced ? { opacity: loop } : m.spring('gentle')}
            />
            </g>
            {marks.map((t) => {
              // 12시에서 시계 방향 — 길 안쪽 끝에서 바깥으로 조금 넘게, 채움 위에서도 보이게 바탕색 테 (Gauge 와 같은 모양)
              const a = 2 * Math.PI * progressRatio(t, max);
              const at = (d: number) => ({ x: r.box / 2 + d * Math.sin(a), y: r.box / 2 - d * Math.cos(a) });
              const p = at(radius - r.stroke / 2);
              const q = at(radius + r.stroke / 2 + r.stroke / 3);
              return (
                <g key={t} data-threshold>
                  <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} strokeWidth={4} strokeLinecap="round" className="stroke-surface" />
                  <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} strokeWidth={2} strokeLinecap="round" className="stroke-text-subtle" />
                </g>
              );
            })}
          </motion.svg>
        </PresenceReset>
        {size !== 'sm' && (children ?? (!indeterminate && <Reserved text={`${Math.round(ratio * 100)}%`} widest="100%" className={cn('relative text-center text-text', r.text)} />))}
      </div>
    );
  }

  return (
    <div className={cn('w-full', className)}>
      {showLabel && (
        <div className="mb-2 flex items-baseline justify-between gap-3 text-caption">
          <span className="text-text-muted">{label}</span>
          {!indeterminate && <Reserved text={valueText ?? `${Math.round(clamp(value, 0, max))} / ${max}`} widest={valueText ? undefined : `${max} / ${max}`} className="text-right font-semibold text-text" />}
        </div>
      )}
      <BarMarks marks={marks} max={max}>
        <div {...aria} className={cn('relative w-full overflow-hidden rounded-full bg-surface-2', barHeight[size])}>
          {indeterminate ? (
            <motion.span
              aria-hidden
              className="absolute inset-y-0 left-0 w-2/5 rounded-full bg-accent-strong"
              animate={m.reduced ? { opacity: [1, 0.4, 1] } : { x: ['-100%', '250%'] }}
              transition={loop}
            />
          ) : (
            // 폭을 바꾸지 않고 꽉 찬 막대를 왼쪽으로 밀어 둔다 — 레이아웃이 아니라 이동이라 이웃이 다시 배치되지 않는다
            <motion.span
              aria-hidden
              className="absolute inset-0 rounded-full bg-accent-strong"
              initial={false}
              animate={{ x: `${(ratio - 1) * 100}%` }}
              transition={m.spring('gentle')}
            />
          )}
        </div>
      </BarMarks>
    </div>
  );
}

/** 막대의 기준 눈금 — 막대는 둥근 끝을 자르므로(overflow-hidden) 눈금은 바깥 칸에 겹쳐 그려 위아래로 조금 넘친다. 눈금이 없으면 막대 그대로 */
function BarMarks({ marks, max, children }: { marks: number[]; max: number; children: ReactNode }) {
  if (!marks.length) return children;
  return (
    <div className="relative">
      {children}
      {marks.map((t) => (
        <span
          key={t}
          data-threshold
          aria-hidden
          className="pointer-events-none absolute -inset-y-1 w-0 -translate-x-1/2 rounded-full border-l-2 border-text-subtle ring-1 ring-surface"
          style={{ left: `${progressRatio(t, max) * 100}%` }}
        />
      ))}
    </div>
  );
}

/** 값 글자가 바뀌어도 폭이 그대로이도록 가장 넓은 글자의 자리를 잡아 둔다 */
function Reserved({ text, widest, className }: { text: string; widest?: string; className?: string }) {
  return (
    <span className={cn('inline-grid tabular-nums', className)}>
      {widest && (
        <span aria-hidden className="invisible [grid-area:1/1]">
          {widest}
        </span>
      )}
      <span className="[grid-area:1/1]">{text}</span>
    </span>
  );
}
