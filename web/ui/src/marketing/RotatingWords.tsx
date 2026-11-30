'use client';
import { useEffect, useState, type ReactNode } from 'react';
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
  /** 한 낱말이 머무는 시간(ms) */
  interval?: number;
  /** 몇 바퀴 돈 뒤 첫 낱말에서 멈출지. 0 이면 멈추지 않는다 — 5초 넘게 움직이면 멈출 방법이 있어야 해서(WCAG 2.2.2) 기본은 한 바퀴 */
  rounds?: number;
  /** 화면 읽기 프로그램이 읽을 한 문장. 기본은 앞 글 + 첫 낱말 + 뒤 글 (앞뒤가 글자일 때) */
  label?: string;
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

/**
 * 문장 속 한 낱말이 차례로 바뀐다(「일본어로 ___ 하기」). 바뀌는 자리는 가장 긴 낱말 폭으로 잡아 두어 뒤 글이 들썩이지 않는다.
 * 서버 그림과 동작 줄이기는 첫 낱말에 멈춰 있고, 화면 읽기 프로그램은 바뀌지 않는 한 문장만 읽는다.
 */
export function RotatingWords({ words, before, after, interval = 2400, rounds = 1, label, className }: RotatingWordsProps) {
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

  return (
    <span className={className}>
      <span className="sr-only">{sentence}</span>
      <span aria-hidden>
        {before}
        {/* 낱말을 한 칸에 겹쳐 두고 하나만 보인다 — 자리 폭은 가장 긴 낱말 */}
        <span className="inline-grid overflow-hidden align-bottom">
          {words.map((w, i) => (
            <span
              key={i}
              className={cn(
                '[grid-area:1/1] transition-[opacity,translate] duration-base',
                i === index ? 'ease-enter' : 'ease-exit',
                i === index ? 'opacity-100' : 'opacity-0',
                !still && i !== index && (i === prev ? '-translate-y-2' : 'translate-y-2'),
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
