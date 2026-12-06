'use client';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '../lib/cn.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { useHydrated } from '../lib/useHydrated.ts';

export interface RotatingWordsProps {
  /** 돌아가며 바뀌는 낱말. 첫 낱말이 서버 그림 · 동작 줄이기 · 화면 읽기 프로그램의 문장에 쓰인다 */
  words: string[];
  /** 낱말 앞 글 (예: 「일본어로 」) */
  before?: ReactNode;
  /** 낱말 뒤 글 (예: 「 하기」) */
  after?: ReactNode;
  /**
   * 한 낱말이 머무는 시간(ms). slotWidth="current" 에서 낱말 하나가 바뀌는 데는 motion.duration.base 의 두 배까지 걸린다
   * (폭이 바뀐 뒤 낱말이 들어오거나, 낱말이 나간 뒤 폭이 줄어서) — 그보다 짧게 주면 두 단계가 겹친다
   */
  interval?: number;
  /** 몇 바퀴 돈 뒤 첫 낱말에서 멈출지. 0 이면 멈추지 않는다 — 5초 넘게 움직이면 멈출 방법이 있어야 해서(WCAG 2.2.2) 기본은 한 바퀴 */
  rounds?: number;
  /** 화면 읽기 프로그램이 읽을 한 문장. 기본은 앞 글 + 첫 낱말 + 뒤 글 (앞뒤가 글자일 때) */
  label?: string;
  /**
   * 바뀌는 자리의 폭. current(기본)는 지금 낱말 폭이라 낱말이 바뀌면 뒤 글이 미끄러지듯 따라오고,
   * longest 는 가장 긴 낱말 폭에 고정해 뒤 글이 움직이지 않는다 — 가운데 맞춘 첫 화면 제목처럼 줄이 흔들리면 안 될 때
   */
  slotWidth?: 'current' | 'longest';
  className?: string;
}

/** 지금 보일 낱말 순서 — 걸음 수(step)가 정해진 바퀴를 다 돌면 첫 낱말에 머문다 */
export function rotatingIndex(step: number, count: number, rounds: number): number {
  if (count <= 1) return 0;
  if (rounds > 0 && step >= count * rounds) return 0;
  return step % count;
}

/** 걸음이 더 남았는가 */
export const rotatingDone = (step: number, count: number, rounds: number) => count <= 1 || (rounds > 0 && step >= count * rounds);

/** 화면이 뜬 뒤 잰 낱말 폭 — key 는 잰 때의 낱말 목록, step 은 잰 때의 걸음 */
export interface RotatingMeasure {
  key: string;
  widths: number[];
  step: number;
}

/**
 * 자리 폭과 전환. 잰 폭이 지금 낱말 목록(key)의 것일 때만 쓴다 — 목록이 바뀐 첫 그림은 폭을 적지 않아 흐름 안 낱말 폭이 된다.
 * 같은 걸음에서 다시 잰 폭(글꼴 도착 · 글자 크기 바뀜)은 움직이지 않고(moving false) 바로 맞춘다
 */
export function rotatingSlot(measure: RotatingMeasure | null, key: string, step: number, index: number, prev: number) {
  const widths = measure?.key === key ? measure.widths : undefined;
  const width = widths?.[index];
  const moving = width !== undefined && measure!.step !== step;
  // 잘리지 않게 — 넓어질 때는 자리가 먼저 넓어진 뒤 새 낱말이 들어오고, 좁아질 때는 앞 낱말이 나간 뒤 자리가 줄어든다
  const grow = moving && prev >= 0 && width > (widths![prev] ?? 0);
  return { width, moving, grow };
}

/**
 * 문장 속 한 낱말이 차례로 바뀐다(「일본어로 ___ 하기」). 바뀌는 자리는 지금 낱말 폭이고, 바뀔 때 폭이 부드럽게 늘고 줄어 뒤 글이 따라온다
 * (slotWidth="longest" 면 가장 긴 낱말 폭에 고정). 서버 그림과 동작 줄이기는 첫 낱말에 멈춰 있고, 화면 읽기 프로그램은 바뀌지 않는 한 문장만 읽는다.
 */
export function RotatingWords({ words, before, after, interval = 2400, rounds = 1, label, slotWidth = 'current', className }: RotatingWordsProps) {
  const m = useMotionTokens();
  // 동작 줄이기는 기기 설정이라 서버가 모른다 — 화면이 뜨기 전에는 움직임 클래스를 붙이지 않아 첫 그림이 같다
  const still = !useHydrated() || m.reduced;
  const [step, setStep] = useState(0);
  const count = words.length;
  const done = rotatingDone(step, count, rounds);
  // 화면이 뜬 뒤에만 센다 — 서버와 첫 그림은 늘 첫 낱말
  useEffect(() => {
    if (still || done) return;
    const id = setTimeout(() => setStep((s) => s + 1), interval);
    return () => clearTimeout(id);
  }, [still, done, step, interval]);
  const index = still ? 0 : rotatingIndex(step, count, rounds);
  const prev = step > 0 && !still ? rotatingIndex(step - 1, count, rounds) : -1;
  const sentence = label ?? [before, words[0], after].filter((p) => typeof p === 'string').join('');

  const fit = slotWidth !== 'longest';
  const slot = useRef<HTMLSpanElement>(null);
  const [measure, setMeasure] = useState<RotatingMeasure | null>(null);
  // 커밋 직후 ResizeObserver 가 지난 걸음으로 재지 않도록 레이아웃 단계에서 맞춘다
  const stepNow = useRef(0);
  useLayoutEffect(() => {
    stepNow.current = step;
  }, [step]);
  const wordsKey = words.join('\n');
  // 화면이 뜬 뒤에만 잰다. 낱말 상자의 크기가 바뀌면(글꼴 도착 · 글자 크기 · 확대) ResizeObserver 가 다시 부른다.
  // 변환 전 크기(borderBoxSize)로 잰다 — 조상이 확대 · 축소 중일 때 getBoundingClientRect 로 재면 그 비율만큼 틀린 폭이 남는다
  useEffect(() => {
    const el = slot.current;
    if (!fit || !el || typeof ResizeObserver === 'undefined') return;
    // 콜백에는 바뀐 낱말만 오므로 낱말마다 마지막 폭을 들고 있다가 자식 순서대로 다시 엮는다
    const sizes = new Map<Element, number>();
    const ro = new ResizeObserver((entries) => {
      for (const e of entries) sizes.set(e.target, e.borderBoxSize?.[0]?.inlineSize ?? e.contentRect.width);
      const widths = [...el.children].map((c) => sizes.get(c) ?? (c as HTMLElement).offsetWidth);
      setMeasure((b) =>
        b && b.key === wordsKey && b.widths.length === widths.length && b.widths.every((w, i) => Math.abs(w - widths[i]!) < 0.25) ? b : { key: wordsKey, widths, step: stepNow.current },
      );
    });
    for (const c of el.children) ro.observe(c);
    return () => ro.disconnect();
  }, [fit, wordsKey]);
  // 서버 그림 · 동작 줄이기 · 재기 전에는 폭을 적지 않는다 — 흐름 안의 첫 낱말이 그대로 자리 폭이다
  const { width, moving, grow } = rotatingSlot(fit && !still ? measure : null, wordsKey, step, index, prev);

  return (
    <span className={className}>
      <span className="sr-only">{sentence}</span>
      <span aria-hidden>
        {before}
        {/* 낱말을 한 칸에 겹쳐 두고 하나만 보인다. 기본은 지금 낱말만 흐름 안에 두고 나머지는 띄워 자리 폭이 지금 낱말이 된다 — longest 는 모두 흐름 안이라 가장 긴 낱말 */}
        <span
          ref={slot}
          className={fit ? cn('relative inline-grid max-w-full overflow-hidden align-bottom', moving && 'transition-[width] duration-base ease-enter', moving && !grow && 'delay-(--motion-duration-base)') : 'inline-grid overflow-hidden align-bottom'}
          style={width === undefined ? undefined : { width }}
        >
          {words.map((w, i) => (
            <span
              key={i}
              className={cn(
                fit ? (i === index ? '[grid-area:1/1] justify-self-start' : 'absolute top-0 left-0') : '[grid-area:1/1]',
                fit && 'whitespace-nowrap',
                'transition-[opacity,translate] duration-base',
                i === index ? 'ease-enter' : 'ease-exit',
                i === index ? 'opacity-100' : 'opacity-0',
                !still && i !== index && (i === prev ? '-translate-y-2' : 'translate-y-2'),
                grow && i === index && 'delay-(--motion-duration-base)',
              )}
            >
              {w}
            </span>
          ))}
        </span>
        {after}
      </span>
    </span>
  );
}
