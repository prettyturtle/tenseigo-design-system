import type { SVGAttributes } from 'react';
import { toneClass, type SparklineTone } from '../lib/chart.ts';
import { cn } from '../lib/cn.ts';

export interface SparklineProps extends Omit<SVGAttributes<SVGSVGElement>, 'values'> {
  values: number[];
  /** 기본 72 × 24 */
  width?: number;
  height?: number;
  /** 읽어 주는 이름. 없으면 장식(옆 숫자가 이미 말하므로) */
  label?: string;
  tone?: SparklineTone;
}

/** 축 없는 작은 추세선. 값의 최소~최대를 높이에 맞춘다 */
export function Sparkline({ values, width = 72, height = 24, label, tone = 'accent', className, ...rest }: SparklineProps) {
  const pad = 2;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const step = values.length > 1 ? (width - pad * 2) / (values.length - 1) : 0;
  const points = values.map((v, i) => `${(pad + i * step).toFixed(1)},${(height - pad - ((v - min) / span) * (height - pad * 2)).toFixed(1)}`).join(' ');
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...rest}
      className={cn('shrink-0 overflow-visible', className)}
    >
      <polyline points={points} fill="none" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className={toneClass[tone].stroke} />
    </svg>
  );
}
