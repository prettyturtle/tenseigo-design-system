import type { HTMLAttributes } from 'react';
import { cn } from '../lib/cn.ts';

/** 칠할 자리 — 코드 포인트 단위 [start, end). 그림 글자(🍣) 하나가 한 칸 */
export interface HighlightRange {
  start: number;
  end: number;
}

export interface HighlightSegment {
  text: string;
  match: boolean;
}

export interface HighlightOptions {
  /** 찾을 낱말 하나 또는 여럿. 낱말 경계를 가정하지 않고 글자 그대로 찾는다 (일본어는 띄어 쓰지 않으므로) */
  query?: string | readonly string[];
  /** 직접 정한 자리 (형태소 분석 결과 등). query 와 함께 주면 둘 다 칠한다 */
  ranges?: readonly HighlightRange[];
  /** 라틴 글자의 대소문자를 가리지 않는다 (기본 true). 가나·한자에는 영향이 없다 */
  ignoreCase?: boolean;
}

// 글자 하나씩 소문자로 — 'İ' 처럼 바꾸면 길이가 달라지는 글자는 그대로 두어 자리가 어긋나지 않게 한다
const fold = (cp: string) => {
  const low = cp.toLowerCase();
  return [...low].length === 1 ? low : cp;
};

/** 글을 칠한 조각 · 안 칠한 조각으로 나눈다. 겹치거나 맞닿은 자리는 하나로 합친다 */
export function highlightSegments(text: string, { query, ranges = [], ignoreCase = true }: HighlightOptions): HighlightSegment[] {
  const chars = [...text];
  if (chars.length === 0) return [];
  const on = new Array<boolean>(chars.length).fill(false);
  const hay = ignoreCase ? chars.map(fold) : chars;
  for (const term of typeof query === 'string' ? [query] : (query ?? [])) {
    const needle = ignoreCase ? [...term].map(fold) : [...term];
    if (needle.length === 0) continue;
    // 한 칸씩 밀며 본다 — 「あああ」 안의 「ああ」 처럼 겹친 자리도 빠지지 않는다
    for (let i = 0; i + needle.length <= hay.length; i++) {
      if (needle.every((c, j) => hay[i + j] === c)) on.fill(true, i, i + needle.length);
    }
  }
  for (const r of ranges) {
    const start = Math.max(0, r.start);
    const end = Math.min(chars.length, r.end);
    if (start < end) on.fill(true, start, end);
  }
  const out: HighlightSegment[] = [];
  chars.forEach((c, i) => {
    const last = out.at(-1);
    if (last && last.match === on[i]) last.text += c;
    else out.push({ text: c, match: on[i]! });
  });
  return out;
}

export type HighlightTone = 'accent' | 'correct' | 'wrong' | 'warning';

const tones: Record<HighlightTone, string> = {
  accent: 'bg-accent-soft',
  correct: 'bg-correct-soft',
  wrong: 'bg-wrong-soft',
  warning: 'bg-warning-soft',
};

export interface HighlightProps extends HighlightOptions, Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** 문장 */
  text: string;
  /** 칠 색 — accent(기본, 찾은 낱말) · correct(맞힌 낱말) · wrong(틀린 낱말) · warning(확인할 곳) */
  tone?: HighlightTone;
}

/**
 * 문장 안의 낱말을 옅은 바탕으로 칠한다 (<mark>). 글자 색은 그대로라 대비가 바뀌지 않고, 읽어 주는 글자를 더하지 않는다.
 * 일본어 문장이면 lang="ja" 를 넘긴다.
 */
export function Highlight({ text, query, ranges, ignoreCase, tone = 'accent', className, ...rest }: HighlightProps) {
  return (
    <span className={className} {...rest}>
      {highlightSegments(text, { query, ranges, ignoreCase }).map((s, i) =>
        s.match ? (
          <mark key={i} className={cn('rounded-sm text-inherit box-decoration-clone', tones[tone])}>
            {s.text}
          </mark>
        ) : (
          s.text
        ),
      )}
    </span>
  );
}
