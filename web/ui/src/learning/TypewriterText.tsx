'use client';
import { motion as tokens } from '@tenseigo/design-tokens';
import { useLayoutEffect, useMemo, useRef, useState, type HTMLAttributes, type KeyboardEvent, type MouseEvent } from 'react';
import { cn } from '../lib/cn.ts';
import { graphemes } from '../lib/graphemes.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { parseRuby, RubyText, type RubySegment } from './RubyText.tsx';

export type TypewriterLang = 'ja' | 'ko';

/** 기본 속도(초당 칸) — 한 칸에 motion.duration.instant(80ms) */
export const TYPEWRITER_SPEED = 1000 / tokens.duration.instant;

/** 나타날 칸 수. 후리가나가 붙은 조각은 통째로 한 칸 (읽기만 먼저 보이거나 한자가 반만 보이지 않게) */
export function typewriterUnits(segments: readonly RubySegment[], lang: TypewriterLang): number {
  return segments.reduce((n, s) => n + (s.reading ? 1 : graphemes(s.text, lang).length), 0);
}

export interface RevealedSegment extends RubySegment {
  /** 지금 보이는 앞부분 */
  visible: string;
  /** 아직 숨긴 뒷부분 — 자리는 잡아 둔다 */
  hidden: string;
}

/** 앞에서부터 count 칸만 보이게 나눈다 */
export function revealSegments(segments: readonly RubySegment[], count: number, lang: TypewriterLang): RevealedSegment[] {
  let left = Math.max(0, count);
  return segments.map((s) => {
    if (s.reading) {
      const on = left > 0;
      if (on) left -= 1;
      return { ...s, visible: on ? s.text : '', hidden: on ? '' : s.text };
    }
    const chars = graphemes(s.text, lang);
    const take = Math.min(left, chars.length);
    left -= take;
    return { ...s, visible: chars.slice(0, take).join(''), hidden: chars.slice(take).join('') };
  });
}

export interface TypewriterTextProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children' | 'lang'> {
  /** 대사 — `{漢字|かんじ}` 표기. segments 와 둘 중 하나 */
  children?: string;
  segments?: RubySegment[];
  /** 글의 언어 — 일본어 대사(ja) · 한국어 해설(ko). 글자 나누기도 이 언어로 */
  lang?: TypewriterLang;
  /** false 면 처음부터 전부 보인다 */
  animate?: boolean;
  /** 초당 칸 수. 기본 TYPEWRITER_SPEED (한 칸 80ms) */
  speed?: number;
  /** 주면 바로 끝까지 — 부모의 「다음」 버튼이 첫 누름에 대사를 다 보이게 할 때 */
  finished?: boolean;
  /** 다 보였을 때 한 번 (글이 바뀌면 다시 한 번). 건너뛰어도 · 움직이지 않아도 부른다 */
  onDone?: () => void;
  /** false 면 후리가나를 숨긴다 */
  showReading?: boolean;
}

/**
 * 비주얼 노벨처럼 한 글자씩 나타나는 대사. 서버와 첫 그림은 전부 보이고, 화면이 뜬 뒤 animate 일 때만 지우고 다시 쓴다.
 * 숨긴 글자도 자리를 잡아 두어 줄바꿈·높이가 처음부터 끝까지 같다. 누르거나 Enter · Space 면 끝까지, 동작 줄이기면 바로 전부.
 * 화면 읽기는 처음부터 전부를 한 번 읽는다 — 움직이는 사본은 숨기고, 한 글자씩 알리지 않는다.
 */
export function TypewriterText({ children, segments, lang = 'ja', animate = true, speed = TYPEWRITER_SPEED, finished = false, onDone, showReading = true, className, onClick, onKeyDown, ...rest }: TypewriterTextProps) {
  const m = useMotionTokens();
  const segs = useMemo(() => segments ?? parseRuby(children ?? ''), [segments, children]);
  // 글이 같으면 다시 쓰지 않는다 — 부모가 새 배열을 넘겨도 그대로
  const key = segs.map((s) => (s.reading ? `{${s.text}|${s.reading}}` : s.text)).join('');
  const total = useMemo(() => typewriterUnits(segs, lang), [segs, lang]);
  // null = 전부 보임 (서버 · 첫 그림 · 끝남)
  const [shown, setShown] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const doneFor = useRef<string | null>(null);
  const done = useRef(onDone);
  done.current = onDone;
  const run = animate && !m.reduced && !finished;

  const finish = () => {
    clearInterval(timer.current);
    setShown(null);
    if (doneFor.current !== key) {
      doneFor.current = key;
      done.current?.();
    }
  };

  // 칠하기 전에 지워야 SPA 이동에서 전부가 한 번 번쩍이지 않는다
  useLayoutEffect(() => {
    if (!run || total === 0 || doneFor.current === key) return finish();
    let n = 0;
    setShown(0);
    timer.current = setInterval(() => {
      n += 1;
      if (n >= total) finish();
      else setShown(n);
    }, 1000 / (speed > 0 ? speed : TYPEWRITER_SPEED));
    return () => clearInterval(timer.current);
    // finish 는 key 와 ref 만 읽는다
  }, [key, run, total, speed]);

  const typing = shown !== null;
  const parts = revealSegments(segs, shown ?? total, lang);
  const plain = segs.map((s) => s.text).join('');

  return (
    <span
      lang={lang}
      tabIndex={animate ? 0 : undefined}
      onClick={(e: MouseEvent<HTMLSpanElement>) => {
        onClick?.(e);
        if (!typing || e.defaultPrevented) return;
        // 끝까지 보이게 한 누름이 부모의 「다음」 으로 번지지 않게
        e.stopPropagation();
        finish();
      }}
      onKeyDown={(e: KeyboardEvent<HTMLSpanElement>) => {
        onKeyDown?.(e);
        if (!typing || e.defaultPrevented || (e.key !== 'Enter' && e.key !== ' ')) return;
        e.preventDefault();
        e.stopPropagation();
        finish();
      }}
      className={cn(animate && 'cursor-pointer rounded-sm outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus', className)}
      {...rest}
    >
      <span className="sr-only">{plain}</span>
      <span aria-hidden className={cn(lang === 'ja' && 'jp')}>
        {parts.map((p, i) =>
          p.reading ? (
            <RubyText key={i} segments={[p]} showReading={showReading} className={p.hidden ? 'invisible' : undefined} />
          ) : (
            <span key={i}>
              {p.visible}
              {p.hidden && <span className="invisible">{p.hidden}</span>}
            </span>
          ),
        )}
      </span>
    </span>
  );
}
