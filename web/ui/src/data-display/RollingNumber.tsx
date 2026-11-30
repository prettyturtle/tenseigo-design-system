'use client';
import { useEffect, useState, type HTMLAttributes } from 'react';
import { cn } from '../lib/cn.ts';
import { formatNumber } from '../lib/format.ts';
import { useUiLocaleTag } from '../theme/UiTextProvider.tsx';

export interface RollingChar {
  char: string;
  /** 숫자 자리면 0~9, 쉼표 · 부호 · 소수점이면 null (그대로 둔다) */
  digit: number | null;
}

/** 써 둔 숫자를 굴릴 자리 · 그대로 둘 글자로 나눈다 */
export const rollingChars = (formatted: string): RollingChar[] => [...formatted].map((char) => ({ char, digit: /^[0-9]$/.test(char) ? Number(char) : null }));

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export interface RollingNumberProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  value: number;
  /** 소수 자리 수 (기본 0) */
  fractionDigits?: number;
  /** 세 자리마다 묶음 표시 (기본 true). 묶음 글자는 화면 언어를 따른다 */
  grouping?: boolean;
  /**
   * 처음 뜰 때 이 값에서 value 까지 굴러간다 (결과 화면의 「0 → 120」). 서버와 첫 그림은 둘 다 from 에 멈춘 띠라 서로 같고,
   * 화면이 뜬 뒤 value 로 굴러간다. from 에 없는 앞자리는 빈 칸에서 굴러 나온다. 읽어 주는 값은 처음부터 value 하나다
   */
  from?: number;
}

/**
 * 값이 바뀌면 자리마다 숫자 띠가 새 값까지 굴러가는 숫자 (경험치가 오를 때). 성적 숫자 패턴 — deliberate + standard.
 * 서버와 첫 그림은 마지막 값에 멈춘 띠라 서로 같고, 동작 줄이기면 바로 바뀐다. 화면 읽기 프로그램은 마지막 값 하나만 읽는다.
 * 글자 크기 · 굵기는 감싼 글을 따른다 (className 으로 text-title 등).
 */
export function RollingNumber({ value, from, fractionDigits = 0, grouping = true, className, ...rest }: RollingNumberProps) {
  const locale = useUiLocaleTag();
  // from 이 있으면 화면이 뜰 때까지 띠는 from 에 멈춰 있다 — 서버도 브라우저 첫 그림도 from 이라 하이드레이션이 같다
  const [started, setStarted] = useState(from === undefined);
  useEffect(() => {
    if (started) return;
    // 시작 자리가 한 번 그려진 다음에 바꿔야 전환이 걸린다 (하이드레이션 없이 처음 붙을 때도)
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setStarted(true));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [started]);
  const format = (n: number) => formatNumber(n, { locale, minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits, useGrouping: grouping });
  const text = format(value);
  const chars = rollingChars(text);
  // from 이 있으면 자리는 처음부터 마지막 값의 자리로 둔다 — from 에 없는 앞자리는 빈 칸에서 굴러 나오고, 칸 폭이 끝까지 그대로다
  // hako-debt: from 이 value 보다 자리가 많으면 넘치는 앞자리는 처음부터 보이지 않는다, 큰 값에서 내려가는 연출이 필요해지면 자리 수를 둘 중 큰 쪽으로
  const start = from === undefined || started ? null : rollingChars(format(from));
  const startAt = (k: number) => (start ? start[start.length - k] : undefined);
  return (
    <span className={cn('relative inline-flex tabular-nums', className)} {...rest}>
      <span className="sr-only">{text}</span>
      {/* 자리는 오른쪽부터 센 번호로 이어 붙여, 자리 수가 늘어도 같은 자리의 띠가 이어서 굴러간다 */}
      {from === undefined
        ? chars.map((c, i) =>
            c.digit === null ? (
              <span key={chars.length - i} aria-hidden="true">
                {c.char}
              </span>
            ) : (
              <span key={chars.length - i} aria-hidden="true" className="inline-block h-[1lh] overflow-hidden">
                <span className="flex flex-col text-center transition-[translate] duration-deliberate ease-standard" style={{ translate: `0 ${c.digit * -10}%` }}>
                  {DIGITS.map((d) => (
                    <span key={d} className="h-[1lh]">
                      {d}
                    </span>
                  ))}
                </span>
              </span>
            ),
          )
        : chars.map((c, i) => {
            const k = chars.length - i;
            const s = startAt(k);
            if (c.digit === null) {
              // 쉼표 · 소수점은 from 에도 같은 자리에 있을 때만 처음부터 보인다
              const shown = !start || s?.char === c.char;
              return (
                <span key={k} aria-hidden="true" className={cn('transition-opacity duration-deliberate ease-standard', !shown && 'opacity-0')}>
                  {c.char}
                </span>
              );
            }
            // 띠 맨 위는 빈 칸 — from 에 없는 자리는 빈 칸에서 시작한다
            const at = start ? (s?.digit ?? null) : c.digit;
            const row = at === null ? 0 : at + 1;
            return (
              <span key={k} aria-hidden="true" className="inline-block h-[1lh] overflow-hidden">
                <span className="flex flex-col text-center transition-[translate] duration-deliberate ease-standard" style={{ translate: `0 ${(row * -100) / (DIGITS.length + 1)}%` }}>
                  <span className="h-[1lh]" />
                  {DIGITS.map((d) => (
                    <span key={d} className="h-[1lh]">
                      {d}
                    </span>
                  ))}
                </span>
              </span>
            );
          })}
    </span>
  );
}
