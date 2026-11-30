'use client';
import { useId, type HTMLAttributes } from 'react';
import { cn } from '../lib/cn.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

/** 박(拍)의 높이 — 높음 · 낮음 */
export type Pitch = 'H' | 'L';

// 앞 박에 붙는 작은 글자 — ゃゅょ · ぁぃぅぇぉ · ゎ (가타카나 포함). っ · ん · ー 는 한 박이다
const SMALL = /^[ぁぃぅぇぉゃゅょゎァィゥェォャュョヮ]$/;

/** 가나를 박으로 나눈다 — きょう → きょ · う, がっこう → が · っ · こ · う */
export function splitMora(kana: string): string[] {
  const out: string[] = [];
  for (const c of kana) {
    if (SMALL.test(c) && out.length) out[out.length - 1] += c;
    else out.push(c);
  }
  return out;
}

/**
 * 도쿄 말 악센트 번호 → 박마다 높낮이. 0 평판(낮게 시작해 높게 이어짐) · 1 머리 높음 · n 은 n 번째 박 뒤에서 내려간다.
 * 첫 박과 둘째 박은 높이가 늘 다르다. 범위 밖 번호는 평판으로 본다
 */
export function pitchLevels(count: number, accent: number): Pitch[] {
  const n = Number.isInteger(accent) && accent >= 0 && accent <= count ? accent : 0;
  return Array.from({ length: count }, (_, i) => {
    if (n === 1) return i === 0 ? 'H' : 'L';
    if (i === 0) return 'L';
    return n === 0 || i < n ? 'H' : 'L';
  });
}

export interface PitchAccentProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** 가나 (박으로 나눠 그린다). mora 를 주면 그것을 쓴다 */
  kana: string;
  /** 박을 직접 나눠 줄 때 */
  mora?: string[];
  /** 악센트 번호 — 0 평판 · n 은 n 번째 박 뒤에서 내려감 */
  accent?: number;
  /** 박마다 높낮이를 직접 — accent 보다 이긴다. 내림 표시는 처음 높음 → 낮음 자리 */
  levels?: Pitch[];
  /** 읽어 주는 이름 — 기본은 가나 + "높낮이: 낮고 높고 …" */
  label?: string;
}

/**
 * 높낮이 줄 — 가나 위에 박마다 높음(위 선)·낮음(아래 선)을 잇고, 내려가는 자리에 꺾인 내림 표시를 둔다.
 * 끝 높음(악센트 번호 = 박 수)은 높낮이가 평판과 같아도 마지막 박 뒤에 내림 표시가 붙는다. 읽어 주는 글은 낱말 + 높낮이
 */
export function PitchAccent({ kana, mora, accent = 0, levels, label, className, ...rest }: PitchAccentProps) {
  const t = useUiText();
  const parts = mora ?? splitMora(kana);
  const lv = levels && levels.length === parts.length ? levels : pitchLevels(parts.length, accent);
  // 내림 자리 — 이 박 뒤에서 내려간다
  const drop = levels ? lv.findIndex((p, i) => p === 'H' && lv[i + 1] === 'L') : accent > 0 && accent <= parts.length ? accent - 1 : -1;
  const pattern = lv.map((p) => (p === 'H' ? t.pitchHigh : t.pitchLow)).join(' ');
  // 이름은 글자로 — 가나는 lang=ja 로 일본어 음성이 읽고, 높낮이는 화면 언어로
  const nameId = useId();
  return (
    <span role="img" aria-label={label} aria-labelledby={label ? undefined : nameId} className={cn('inline-flex flex-col', className)} {...rest}>
      {!label && (
        <span id={nameId} className="sr-only">
          <span lang="ja">{kana}</span>, {fill(t.pitchOf, { pattern })}
        </span>
      )}
      <span aria-hidden className="flex">
        {parts.map((m, i) => (
          <span key={i} className="flex flex-col items-stretch">
            {/* 높음은 위 선, 낮음은 아래 선. 높이가 바뀌는 박은 왼쪽 세로선으로 잇고, 내림 자리는 오른쪽에 꺾인 선 */}
            <span
              data-downstep={i === drop ? '' : undefined}
              className={cn(
                'h-3 border-accent-strong',
                lv[i] === 'H' ? 'border-t-2' : 'border-b-2',
                i > 0 && lv[i] !== lv[i - 1] && i - 1 !== drop && 'border-l-2',
                i === drop && 'border-r-2',
              )}
            />
            <span lang="ja" className="jp px-1 pt-1 text-center">
              {m}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}
