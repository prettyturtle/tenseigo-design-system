'use client';
import { Fragment, useLayoutEffect, useMemo, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../lib/cn.ts';
import { graphemes } from '../lib/graphemes.ts';
import { parseRuby, type RubySegment } from '../lib/ruby.ts';

export { parseRuby, type RubySegment };

export interface KaraokeInput {
  /** 말한 비율 0..1 */
  progress?: number;
  /** 글자마다 소리가 시작하는 때(초) — timings[i] 는 i 번째 글자 */
  timings?: readonly number[];
  /** 지금 재생 위치(초) — 보통 audio.currentTime */
  currentTime?: number;
}

/** 이미 말한 글자 수. 노래방 강조를 쓰지 않으면(progress·timings 둘 다 없음) null */
export function spokenCount(total: number, { progress, timings, currentTime }: KaraokeInput): number | null {
  if (timings) {
    if (currentTime === undefined || !Number.isFinite(currentTime)) return 0;
    return Math.min(total, timings.filter((t) => t <= currentTime).length);
  }
  if (progress === undefined) return null;
  return Number.isFinite(progress) ? Math.floor(Math.min(1, Math.max(0, progress)) * total) : 0;
}

export interface RubyTextProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** `{漢字|かんじ}` 표기 문자열. segments 와 둘 중 하나 */
  children?: string;
  segments?: RubySegment[];
  /** 한국어 발음 줄 (예: [오츠카레사마데스]) — 일본어 아래에 붙는다 */
  pron?: string;
  /** false 면 후리가나를 숨긴다 (자리도 비운다) */
  showReading?: boolean;
  /** 노래방 강조 — 말한 비율 0..1. 부모가 소리 재생 위치로 넘긴다. 안 주면 강조 없이 예전 그대로 */
  progress?: number;
  /** 노래방 강조 — 글자(후리가나 말고 본문 글자)마다 소리가 시작하는 때(초). currentTime 과 함께 쓴다 */
  timings?: readonly number[];
  /** timings 와 비교할 지금 재생 위치(초) */
  currentTime?: number;
}

/**
 * 후리가나가 붙은 일본어 (DESIGN.md 3장 규칙).
 * - 읽기는 낱말 단위로 한자 위 가운데 — 글자마다 띄워 나누지 않고, 읽기가 길어도 한자를 벌리지 않는다 (옆 글자 위로 걸친다).
 * - 줄 맨 앞·맨 끝에서 읽기가 글 상자 밖으로 나가면 안으로 밀어 넣는다.
 * - 읽기와 한자 사이 틈은 type.ruby.gap(2px, 최소 1px).
 * - 네이티브 <ruby> 를 쓰지 않아 Chromium 과 WebKit 이 같은 모양을 낸다.
 * 글자 크기·행간은 감싸는 요소에서 정한다 — 대사는 `text-ja-line` (행간이 넓어 읽기 자리가 있다).
 */
export function RubyText({ children, segments, pron, showReading = true, progress, timings, currentTime, className, ...rest }: RubyTextProps) {
  const segs = useMemo(() => segments ?? parseRuby(children ?? ''), [segments, children]);
  const chars = useMemo(() => segs.map((s) => graphemes(s.text, 'ja')), [segs]);
  const spoken = spokenCount(
    chars.reduce((n, c) => n + c.length, 0),
    { progress, timings, currentTime },
  );
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !showReading) return;
    let block: HTMLElement | null = el.parentElement;
    while (block && getComputedStyle(block).display.startsWith('inline')) block = block.parentElement;
    if (!block) return;
    const container = block;
    const clamp = () => {
      const cs = getComputedStyle(container);
      if (cs.textAlign === 'center') return;
      const box = container.getBoundingClientRect();
      const left = box.left + parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft);
      const right = box.right - parseFloat(cs.borderRightWidth) - parseFloat(cs.paddingRight);
      el.querySelectorAll<HTMLElement>('[data-furi]').forEach((r) => {
        r.style.marginLeft = '';
        const range = document.createRange();
        range.selectNodeContents(r);
        const rect = range.getBoundingClientRect();
        if (!rect.width) return;
        if (rect.left < left - 0.5) r.style.marginLeft = `${left - rect.left}px`;
        else if (rect.right > right + 0.5) r.style.marginLeft = `${right - rect.right}px`;
      });
    };
    clamp();
    let raf = 0;
    const later = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(clamp);
    };
    const ro = new ResizeObserver(later);
    ro.observe(container);
    void document.fonts?.ready.then(later);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [segs, showReading]);

  // 노래방 강조를 쓸 때만 본문을 글자마다 감싼다 — 안 쓰면 글자를 쪼개지 않아 예전 그림과 같다
  let at = 0;
  const body = (i: number) => {
    if (spoken === null) return segs[i]!.text;
    return chars[i]!.map((g) => {
      const n = at++;
      return (
        <span key={n} data-spoken={n < spoken ? '' : undefined} className="transition-colors duration-fast ease-standard data-spoken:text-accent-strong">
          {g}
        </span>
      );
    });
  };
  const ja = (
    <span ref={ref} lang="ja" className={cn('jp', !pron && className)} {...(pron ? {} : rest)}>
      {segs.map((s, i) =>
        s.reading && showReading ? (
          <span key={i} className="furi-w">
            <span data-furi aria-hidden className="furi-r">
              {s.reading}
            </span>
            {body(i)}
          </span>
        ) : spoken === null ? (
          s.text
        ) : (
          <Fragment key={i}>{body(i)}</Fragment>
        ),
      )}
    </span>
  );
  if (!pron) return ja;
  return (
    <span className={cn('inline-flex flex-col', className)} {...rest}>
      {ja}
      <span className="pron">{pron}</span>
    </span>
  );
}

/**
 * 글 그대로인 글(한국어 설명 등) 안의 `{漢字|かんじ}` 만 후리가나로 — 나머지는 적힌 그대로(줄바꿈 포함)이고 lang="ja" 는 그 조각에만 붙는다.
 * SpeakerBubble · ChatThread 의 plainRuby 가 쓴다. 감싸는 블록 요소의 글자 크기를 따른다
 * @internal 부품 안에서만 쓴다 — 쓰는 앱은 plainRuby 속성을 쓴다
 */
export function rubyInPlain(source: string): ReactNode[] {
  // 조각을 다시 표기 문자열로 넘긴다 — segments 배열을 새로 만들면 다시 그릴 때마다 RubyText 의 줄 끝 맞춤(강제 레이아웃)이 다시 돈다
  return parseRuby(source).map((s, i) => (s.reading ? <RubyText key={i}>{`{${s.text}|${s.reading}}`}</RubyText> : s.text));
}
