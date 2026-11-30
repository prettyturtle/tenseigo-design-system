'use client';
import { motion } from 'motion/react';
import type { CSSProperties, HTMLAttributes } from 'react';
import { cn } from '../lib/cn.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { fill } from '../lib/uiText.ts';
import { useLearnText } from '../theme/UiTextProvider.tsx';

/** 첫 시도 결과 — 맞히면 correct, 부분 정답 partial(△), 틀리면 wrong, 채점하지 않은 문제(건너뜀·채점 없는 따라 말하기·분기)는 neutral */
export type DotResult = 'correct' | 'partial' | 'wrong' | 'neutral';

export interface ProgressDotsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'role' | 'results'> {
  /** 문제 수 */
  total: number;
  /** 지금 문제 (0부터). total 이면 다 끝남 */
  current: number;
  /** 지난 문제들의 첫 시도 결과 (앞에서부터) */
  results?: DotResult[];
  /** 읽어 주는 이름. 기본 "문제 진행"(화면 언어) */
  label?: string;
}

// 점 하나의 칸 = 점 크기 + 간격(space.1.5 = 6). 지금 점은 알약 폭만큼 뒤 점들을 민다.
const STEP = 'var(--progress-dots-size) + var(--spacing) * 1.5';
const EXTRA = 'var(--progress-dots-current) - var(--progress-dots-size)';

/**
 * 장면 안의 문제 진행. 첫 시도 정답은 채운 점, 오답은 ✓ 점, 부분 정답은 △ 점(정답 색), 채점하지 않은 문제는 속이 빈 점, 지금 문제는 알약 모양으로 늘어나 차오른다.
 * 점은 같은 줄에서 위치만 미끄러지므로(transform) 전체 폭이 변하지 않는다 — 옆 요소가 밀리지 않는다.
 */
export function ProgressDots({ total, current, results = [], label, className, style, ...rest }: ProgressDotsProps) {
  const m = useMotionTokens();
  const L = useLearnText();
  const done = Math.min(current, total);
  const ok = results.slice(0, done).filter((r) => r === 'correct').length;
  const half = results.slice(0, done).filter((r) => r === 'partial').length;
  const wrong = results.slice(0, done).filter((r) => r === 'wrong').length;
  const neutral = results.slice(0, done).filter((r) => r === 'neutral').length;
  const valueText = [
    fill(L.progressOf, { total, now: Math.min(current + 1, total) }),
    fill(L.progressOk, { n: ok }),
    half ? fill(L.progressPartial, { n: half }) : null,
    fill(L.progressWrong, { n: wrong }),
    neutral ? fill(L.progressNeutral, { n: neutral }) : null,
  ]
    .filter(Boolean)
    .join(' · ');
  const now = Math.min(current + 1, total);
  const pos = (i: number) => `calc((${STEP}) * ${i}${i > current ? ` + ${EXTRA}` : ''})`;

  return (
    <div
      role="progressbar"
      aria-label={label ?? L.progress}
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={now}
      aria-valuetext={valueText}
      className={cn('relative h-(--progress-dots-size) shrink-0', className)}
      style={{ width: `calc((${STEP}) * ${Math.max(total - 1, 0)} + var(--progress-dots-current))`, ...style } as CSSProperties}
      {...rest}
    >
      {Array.from({ length: total }, (_, i) => {
        const r = i < done ? results[i] : undefined;
        const glyph = r === 'wrong' ? 'M2.9 5.1 4.4 6.7 7.3 3.4' : r === 'partial' ? 'M5 2.9 7.2 6.8H2.8Z' : null;
        return (
          <i
            key={i}
            aria-hidden
            data-result={r}
            className={cn(
              'absolute top-0 left-0 grid size-(--progress-dots-size) place-items-center rounded-full text-surface',
              'transition-[translate,background-color,opacity] spring-gentle',
              // 정답 accent · 부분 정답 correct(시트·도장과 같은 朱) · 오답 wrong · 채점 안 함은 속이 빈 점(남은 점과 같은 테두리 색)
              i >= done ? 'bg-border-strong' : r === 'wrong' ? 'bg-wrong' : r === 'partial' ? 'bg-correct' : r === 'neutral' ? 'bg-transparent shadow-[inset_0_0_0_1.5px_var(--color-border-strong)]' : 'bg-accent',
              i === current && 'opacity-0',
            )}
            style={{ translate: pos(i) }}
          >
            {glyph && (
              <svg viewBox="0 0 10 10" className="size-full" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
                <path d={glyph} />
              </svg>
            )}
          </i>
        );
      })}
      {current < total && (
        // 지금 점 — 한 개만 있고 자리를 옮겨 다닌다 (SwiftUI matchedGeometryEffect · Compose animateDpAsState 로 같은 움직임)
        <i
          aria-hidden
          className="absolute top-0 left-0 h-(--progress-dots-size) w-(--progress-dots-current) overflow-hidden rounded-full bg-accent-soft transition-[translate] spring-gentle"
          style={{ translate: pos(current) }}
        >
          <motion.i
            key={current}
            className="absolute inset-0 block origin-left rounded-full bg-accent"
            initial={m.reduced ? { opacity: 0, scaleX: 0.6 } : { scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 0.6 }}
            transition={m.reduced ? m.fade : { duration: m.duration('deliberate') * 2, ease: m.ease('emphasized') }}
          />
        </i>
      )}
    </div>
  );
}
