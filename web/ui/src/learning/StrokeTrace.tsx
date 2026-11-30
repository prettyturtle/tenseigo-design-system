'use client';
import { Play, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { useId, useRef, useState, type PointerEvent } from 'react';
import { Button } from '../actions/Button.tsx';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

/** 그림 칸 좌표 (viewBox 단위) */
export type Point = [number, number];
/** 한 획의 채점 — 통과 · 방향이 반대 · 자리가 다름 · 너무 짧음 */
export type StrokeReason = 'ok' | 'direction' | 'position' | 'short';
export interface StrokeScore {
  ok: boolean;
  reason: StrokeReason;
  /** 본보기 획과의 평균 거리 (viewBox 단위) */
  distance: number;
}

const gap = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const lengthOf = (pts: readonly Point[]) => pts.reduce((s, p, i) => (i ? s + gap(pts[i - 1]!, p) : 0), 0);

/** 선을 길이 기준으로 고르게 n 점으로 다시 찍는다 — 빨리 그은 곳과 천천히 그은 곳의 점 수 차이를 없앤다 */
export function resample(points: readonly Point[], n: number): Point[] {
  if (!points.length) return [];
  const total = lengthOf(points);
  const first = points[0]!;
  if (total === 0) return Array.from({ length: n }, () => [first[0], first[1]]);
  const out: Point[] = [];
  let seg = 1;
  let walked = 0;
  for (let k = 0; k < n; k++) {
    const want = (total * k) / (n - 1);
    while (seg < points.length - 1 && walked + gap(points[seg - 1]!, points[seg]!) < want) walked += gap(points[seg - 1]!, points[seg++]!);
    const a = points[seg - 1]!;
    const b = points[seg]!;
    const len = gap(a, b);
    const f = len ? Math.min(1, Math.max(0, (want - walked) / len)) : 0;
    out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
  }
  return out;
}

export interface ScoreOptions {
  /** 그림 칸 한 변 (viewBox). 기본 109 — KanjiVG 와 같은 칸 */
  box?: number;
  /** 허용 거리 — 칸 한 변에 대한 비율. 기본 0.15 */
  tolerance?: number;
}

/**
 * 그은 획을 본보기 획과 견준다. 둘 다 같은 수의 점으로 다시 찍은 뒤 같은 차례의 점끼리 평균 거리를 잰다 —
 * 거꾸로 짝지은 거리가 더 가깝고 허용 안이면 방향이 반대, 바로 짝지은 거리가 허용 밖이면 자리가 다름.
 * hako-debt: 점 평균 거리만 본다(꺾임·삐침·획 굵기·모양 비교 없음). 실제 한자 데이터로 가짜 통과·가짜 실패가 보고되면 DTW 같은 모양 비교로 바꾼다
 */
export function scoreStroke(drawn: readonly Point[], expected: readonly Point[], { box = 109, tolerance = 0.15 }: ScoreOptions = {}): StrokeScore {
  const len = lengthOf(drawn);
  // 점(、) 같은 짧은 획도 받도록 본보기 길이의 3할 또는 칸의 3% 중 큰 쪽
  if (drawn.length < 2 || len < Math.max(lengthOf(expected) * 0.3, box * 0.03)) return { ok: false, reason: 'short', distance: Infinity };
  const n = 24;
  const a = resample(drawn, n);
  const b = resample(expected, n);
  const mean = (pair: (i: number) => Point) => a.reduce((s, p, i) => s + gap(p, pair(i)), 0) / n;
  const forward = mean((i) => b[i]!);
  const backward = mean((i) => b[n - 1 - i]!);
  const limit = tolerance * box;
  if (backward < forward && backward <= limit) return { ok: false, reason: 'direction', distance: backward };
  if (forward > limit) return { ok: false, reason: 'position', distance: forward };
  return { ok: true, reason: 'ok', distance: forward };
}

/** 획 경로의 첫 점 (첫 명령 M · m). 없으면 null */
export function pathStart(d: string): Point | null {
  const m = /^\s*[Mm]\s*(-?\d*\.?\d+)[\s,]*(-?\d*\.?\d+)/.exec(d);
  return m ? [Number(m[1]), Number(m[2])] : null;
}

const line = (pts: readonly Point[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');

export interface StrokeTraceProps {
  /** 쓰는 글자 (く · 日 …) — 읽어 주는 이름에 쓴다 */
  char: string;
  /** 획마다 SVG 경로(d), 쓰는 순서대로. 좌표는 0 ~ box 칸 안 */
  strokes: string[];
  /** 그림 칸 한 변. 기본 109 (KanjiVG 와 같은 칸) */
  box?: number;
  /** 허용 거리 — 칸 한 변에 대한 비율. 기본 0.15 */
  tolerance?: number;
  /** 흐린 본보기와 다음 획의 시작 동그라미를 보인다. 끄면 외워서 쓰기 */
  showModel?: boolean;
  /** 한 획을 채점할 때마다 */
  onStroke?: (index: number, score: StrokeScore) => void;
  /** 모든 획을 다 썼을 때 — mistakes 는 통과하지 못한 획 시도 수 */
  onComplete?: (result: { strokes: number; mistakes: number }) => void;
  /** 읽어 주는 이름 — 기본 "く 따라 쓰기" */
  label?: string;
  className?: string;
}

/**
 * 따라 쓰기 칸 — 흐린 본보기 글자 위에 손가락·펜·마우스로 한 획씩 긋는다. 획마다 방향과 대략의 자리를 채점해
 * 통과하면 본보기 모양으로 먹 색이 들고, 아니면 그은 선이 오답 색으로 남아 이유를 알려 준다(다시 그으면 사라진다).
 * 「획순 보기」는 획을 차례로 그려 보이고(동작 줄이기에서는 번호만 붙여 한 번에), 「다시 쓰기」는 처음부터.
 * 획 데이터는 부르는 쪽이 넘긴다 — 데이터 묶음은 들어 있지 않다
 */
export function StrokeTrace({ char, strokes, box = 109, tolerance, showModel = true, onStroke, onComplete, label, className }: StrokeTraceProps) {
  const t = useUiText();
  const m = useMotionTokens();
  const nameId = useId();
  const [done, setDone] = useState(0);
  const [ink, setInk] = useState<Point[] | null>(null);
  const [miss, setMiss] = useState<Point[] | null>(null);
  const [message, setMessage] = useState('');
  const [demo, setDemo] = useState(0);
  const model = useRef<(SVGPathElement | null)[]>([]);
  const points = useRef<Point[] | null>(null);
  const mistakes = useRef(0);
  const total = strokes.length;
  const finished = done >= total;
  const width = box * 0.07;

  const at = (e: PointerEvent<SVGSVGElement>): Point => {
    const r = e.currentTarget.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * box, ((e.clientY - r.top) / r.height) * box];
  };
  const sample = (el: SVGPathElement): Point[] => {
    const L = el.getTotalLength();
    return Array.from({ length: 32 }, (_, i) => {
      const p = el.getPointAtLength((L * i) / 31);
      return [p.x, p.y];
    });
  };
  const reasonText = { ok: t.strokeOk, direction: t.strokeDirection, position: t.strokePosition, short: t.strokeShort };

  const end = (e: PointerEvent<SVGSVGElement>, cancel = false) => {
    const pts = points.current;
    points.current = null;
    setInk(null);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    const el = model.current[done];
    if (cancel || !pts || !el) return;
    const score = scoreStroke(pts, sample(el), { box, tolerance });
    onStroke?.(done, score);
    if (score.ok) {
      const next = done + 1;
      setDone(next);
      if (next >= total) {
        haptic('success');
        setMessage(t.strokeDone);
        onComplete?.({ strokes: total, mistakes: mistakes.current });
      } else setMessage(t.strokeOk);
    } else {
      mistakes.current++;
      haptic('error');
      setMiss(pts);
      setMessage(reasonText[score.reason]);
    }
  };

  const retry = () => {
    setDone(0);
    setMiss(null);
    setMessage('');
    setDemo(0);
    mistakes.current = 0;
  };

  const start = (done < total && pathStart(strokes[done]!)) || null;
  const [before = '', after = ''] = t.strokeTraceOf.split('{char}');
  // 획순 보기 — 획마다 deliberate 로 그리고 fast 만큼 쉰다
  const per = m.duration('deliberate') + m.duration('fast');

  return (
    <div role="group" aria-labelledby={label ? undefined : nameId} aria-label={label} className={cn('flex flex-col gap-3', className)}>
      {!label && (
        <span id={nameId} className="sr-only">
          {before}
          <span lang="ja">{char}</span>
          {after}
        </span>
      )}
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-surface inset-ring inset-ring-border">
        <svg
          aria-hidden
          viewBox={`0 0 ${box} ${box}`}
          className={cn('block size-full touch-none fill-none', finished ? 'cursor-default' : 'cursor-crosshair')}
          strokeLinecap="round"
          strokeLinejoin="round"
          onPointerDown={(e) => {
            if (finished || !e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            setDemo(0);
            setMiss(null);
            points.current = [at(e)];
            setInk(points.current);
          }}
          onPointerMove={(e) => {
            const pts = points.current;
            if (!pts) return;
            const p = at(e);
            // 아주 가까운 점은 버린다 — 칸의 1% 보다 가까우면 같은 자리
            if (gap(pts[pts.length - 1]!, p) < box * 0.01) return;
            pts.push(p);
            setInk([...pts]);
          }}
          onPointerUp={(e) => end(e)}
          onPointerCancel={(e) => end(e, true)}
        >
          {/* 십자 보조선 */}
          <path d={`M${box / 2} 0V${box}M0 ${box / 2}H${box}`} className="stroke-border" strokeWidth={box * 0.008} strokeDasharray={`${box * 0.03} ${box * 0.03}`} />
          {/* 본보기 — 흐리게. 다 쓴 획은 먹 색 */}
          {strokes.map((d, i) => (
            <path
              key={i}
              ref={(el) => {
                model.current[i] = el;
              }}
              d={d}
              strokeWidth={width}
              className={cn('transition-[stroke,opacity] duration-fast ease-standard', i < done ? 'stroke-text' : 'stroke-border-strong', i >= done && !showModel && 'opacity-0', i === done && showModel && 'stroke-text-subtle')}
            />
          ))}
          {/* 다음 획의 시작 */}
          {showModel && start && !demo && <circle cx={start[0]} cy={start[1]} r={box * 0.035} className="fill-accent-strong" />}
          {miss && <path d={line(miss)} strokeWidth={width} className="stroke-wrong opacity-60" />}
          {ink && <path d={line(ink)} strokeWidth={width} className="stroke-accent-strong" />}
          {/* 획순 보기 — 차례로 그려지고 시작점에 번호. 동작 줄이기에서는 한 번에 */}
          {demo > 0 &&
            strokes.map((d, i) => {
              const s = pathStart(d);
              return (
                <g key={`${demo}-${i}`}>
                  {m.reduced ? (
                    <path d={d} strokeWidth={width} className="stroke-accent-strong" />
                  ) : (
                    <motion.path
                      d={d}
                      strokeWidth={width}
                      className="stroke-accent-strong"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: m.duration('deliberate'), ease: m.ease('standard'), delay: i * per }}
                    />
                  )}
                  {s && (
                    <text x={s[0]} y={s[1]} dx={-box * 0.06} dy={-box * 0.03} fontSize={box * 0.09} className="fill-text-muted stroke-none font-semibold">
                      {i + 1}
                    </text>
                  )}
                </g>
              );
            })}
        </svg>
      </div>
      <div className="flex items-center justify-between gap-3">
        <p aria-live="polite" className={cn('min-w-0 flex-1 text-caption', miss ? 'text-wrong' : finished ? 'text-correct' : 'text-text-muted')}>
          {message || (showModel ? t.strokeHint : '')}
        </p>
        <span className="shrink-0 text-caption text-text-muted tabular-nums">{fill(t.strokeProgress, { n: Math.min(done, total), total })}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" leadingIcon={Play} onClick={() => setDemo((n) => n + 1)}>
          {t.strokeShowOrder}
        </Button>
        <Button variant="ghost" size="sm" leadingIcon={RotateCcw} onClick={retry}>
          {t.strokeRetry}
        </Button>
      </div>
    </div>
  );
}
