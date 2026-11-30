'use client';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { cn } from '../lib/cn.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { clampRatio } from '../lib/number.ts';

export type GaugeSize = 'sm' | 'md' | 'lg';
export type GaugeTone = 'accent' | 'success' | 'warning' | 'danger';

export interface GaugeProps {
  value: number;
  min?: number;
  max?: number;
  /** 읽어 주는 이름 (예: 말하기 점수) — 반드시 준다 */
  label: string;
  /** 읽어 주는 값이자 가운데 글자 (기본은 숫자 그대로, 예: 「72점」) */
  valueText?: string;
  /** 가운데에 값을 보여 준다. 기본 true */
  showValue?: boolean;
  /** 가운데 자리를 바꾼다 (기본은 valueText) */
  children?: ReactNode;
  /** 왼쪽 · 오른쪽 끝 아래 글자 (기본 min · max 숫자). null 이면 숨긴다 */
  minLabel?: ReactNode;
  maxLabel?: ReactNode;
  /** 기준 눈금 (예: 목표 80) — 범위 안의 값만 그린다. 뜻은 valueText 에도 적는다(눈금은 보이기만 한다) */
  thresholds?: number[];
  tone?: GaugeTone;
  size?: GaugeSize;
  className?: string;
}

/** value 가 min~max 의 어디쯤인지 0–1. 범위가 없거나 숫자가 아니면 0 */
export function gaugeRatio(value: number, min: number, max: number): number {
  return clampRatio(value, max, min);
}

/** 반원 위의 점 — 0 은 왼쪽 끝, 0.5 는 맨 위, 1 은 오른쪽 끝 (SVG 좌표, y 는 아래로) */
export function gaugePoint(ratio: number, cx: number, cy: number, r: number): { x: number; y: number } {
  const a = Math.PI * ratio;
  return { x: cx - r * Math.cos(a), y: cy - r * Math.sin(a) };
}

const px: Record<GaugeSize, { box: number; stroke: number; text: string }> = {
  sm: { box: 96, stroke: 8, text: 'text-label' },
  md: { box: 160, stroke: 12, text: 'text-headline' },
  lg: { box: 224, stroke: 16, text: 'text-title' },
};
const tones: Record<GaugeTone, string> = { accent: 'stroke-accent-strong', success: 'stroke-success', warning: 'stroke-warning', danger: 'stroke-danger' };

/**
 * 반원 게이지 — 범위 안의 값(점수 · 정확도 · 사용량)을 왼쪽에서 오른쪽으로 채운다. 양 끝 아래에 최소 · 최대, 원하면 기준 눈금.
 * 바뀔 때 gentle 스프링으로 따라가고(Progress 와 같다), 바탕은 surface2. 얼마나 끝났는지(진행)는 Progress 를 쓴다.
 */
export function Gauge({
  value,
  min = 0,
  max = 100,
  label,
  valueText,
  showValue = true,
  children,
  minLabel,
  maxLabel,
  thresholds = [],
  tone = 'accent',
  size = 'md',
  className,
}: GaugeProps) {
  const m = useMotionTokens();
  const s = px[size];
  const ratio = gaugeRatio(value, min, max);
  const now = Math.min(max, Math.max(min, value));
  const text = valueText ?? String(now);
  const r = (s.box - s.stroke) / 2;
  const cx = s.box / 2;
  const cy = s.box / 2;
  const height = cy + s.stroke / 2;
  const from = gaugePoint(0, cx, cy, r);
  const to = gaugePoint(1, cx, cy, r);
  const arc = `M ${from.x} ${from.y} A ${r} ${r} 0 0 1 ${to.x} ${to.y}`;
  const marks = thresholds.filter((t) => t >= min && t <= max);
  const low = minLabel === undefined ? String(min) : minLabel;
  const high = maxLabel === undefined ? String(max) : maxLabel;
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={now}
      aria-valuetext={valueText}
      className={cn('inline-flex shrink-0 flex-col', className)}
      style={{ width: s.box }}
    >
      <div className="relative" style={{ height }}>
        <svg viewBox={`0 0 ${s.box} ${height}`} width={s.box} height={height} aria-hidden className="absolute inset-0 overflow-visible">
          <path d={arc} fill="none" strokeWidth={s.stroke} strokeLinecap="round" className="stroke-surface-2" />
          <motion.path
            d={arc}
            fill="none"
            strokeWidth={s.stroke}
            strokeLinecap="round"
            className={tones[tone]}
            initial={false}
            animate={{ pathLength: Math.max(ratio, 0.001), opacity: ratio > 0 ? 1 : 0 }}
            transition={m.spring('gentle')}
          />
          {marks.map((t) => {
            const k = gaugeRatio(t, min, max);
            // 길 안쪽 끝에서 바깥쪽으로 조금 넘게 — 채움 위에서도 보이게 바탕색 테를 두른다
            const a = gaugePoint(k, cx, cy, r - s.stroke / 2);
            const b = gaugePoint(k, cx, cy, r + s.stroke / 2 + s.stroke / 3);
            return (
              <g key={t} data-threshold>
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={4} strokeLinecap="round" className="stroke-surface" />
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={2} strokeLinecap="round" className="stroke-text-subtle" />
              </g>
            );
          })}
        </svg>
        {(children ?? showValue) && (
          <span aria-hidden className={cn('absolute inset-x-0 bottom-0 text-center leading-none text-text tabular-nums', s.text)}>
            {children ?? text}
          </span>
        )}
      </div>
      {(low !== null || high !== null) && (
        <div aria-hidden className="mt-1 flex justify-between gap-2 text-caption text-text-subtle tabular-nums">
          <span>{low}</span>
          <span>{high}</span>
        </div>
      )}
    </div>
  );
}
