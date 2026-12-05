'use client';
import type { HTMLAttributes } from 'react';
import { cn } from '../lib/cn.ts';
import { rubyPlain } from '../lib/ruby.ts';
import { fill } from '../lib/uiText.ts';
import { useLearnText, useUiText } from '../theme/UiTextProvider.tsx';
import { AudioButton } from './AudioButton.tsx';
import { choiceLook } from './ChoiceCard.tsx';
import { RubyText } from './RubyText.tsx';

/** 낱말 하나의 판정 — 맞음 · 비슷함 · 다름 · 누락(본보기에 있는데 말하지 않은 낱말) */
export type SpeechJudge = 'correct' | 'close' | 'wrong' | 'missing';

export interface SpeechWord {
  /** 알아들은 낱말 — `{漢字|かんじ}` 표기 */
  text: string;
  /** 없으면 판정 전 (칠하지 않는다) */
  judge?: SpeechJudge;
}

/** 점수는 0~100 정수 */
export const clampScore = (n: number): number => (Number.isFinite(n) ? Math.round(Math.min(100, Math.max(0, n))) : 0);

// 정답 · 오답은 채점 칠(choiceLook) 그대로. 비슷함은 부분 정답(△)처럼 정답 색에 점선 — 색만으로 가르지 않게 선 모양을 다르게.
// 누락은 말하지 않은 빈자리라 바탕을 칠하지 않고 짧은 점선 + 옅은 글자
const LOOK: Record<SpeechJudge, string> = {
  correct: choiceLook.correct.card,
  close: 'bg-correct-soft outline-2 outline-dashed -outline-offset-2 outline-correct',
  wrong: choiceLook.wrong.card,
  missing: 'text-text-muted outline-2 outline-dotted -outline-offset-2 outline-border-input',
};
// 글자만 모양(compact) — 상자 대신 같은 바탕을 형광펜처럼 칠하고 선 모양은 밑줄로 옮긴다(비슷함 긴 점선 · 오답 실선 · 누락 짧은 점선).
// 글자 색을 정답 색으로 칠하지 않는 것은 밝은 바탕(bg · surface2)에서 4.5 가 안 되어서다
const UNDERLINE = 'underline decoration-2 underline-offset-4';
const TEXT_LOOK: Record<SpeechJudge, string> = {
  correct: 'bg-correct-soft',
  close: `bg-correct-soft ${UNDERLINE} decoration-dashed decoration-correct`,
  wrong: `bg-wrong-soft ${UNDERLINE} decoration-wrong`,
  missing: `text-text-muted ${UNDERLINE} decoration-dotted`,
};
const JUDGE_TEXT = { correct: 'correct', close: 'partial', wrong: 'wrong', missing: 'missing' } as const;

export interface SpeechResultProps extends HTMLAttributes<HTMLDivElement> {
  /** 알아들은 문장을 낱말로 나눈 것 — 판정은 음성 인식 서버가 준다 */
  words?: SpeechWord[];
  /** 받아 적는 중인 뒷부분 (아직 확정되지 않은 글) — 옅게 */
  interim?: string;
  /** 전체 점수 0~100. 없으면 그리지 않는다 */
  score?: number;
  /** 점수 이름 (기본 「발음 점수」) */
  scoreLabel?: string;
  /** 내 녹음 주소 — 주면 「내 녹음 듣기」 */
  recordingSrc?: string;
  /** 본보기 대사 음성 — 주면 「대사 듣기」 + 천천히 */
  modelSrc?: string;
  modelSlowSrc?: string;
  /** 묶음의 읽어 주는 이름 (기본 「내가 말한 문장」 — 관리 화면 표에서는 「인식 결과」처럼 넘긴다) */
  label?: string;
  /** default = 낱말 칠 상자 · 점수 · 다시 듣기 · compact = 판정 바탕 · 밑줄만 칠한 글이 글처럼 이어 흐르며 칸 폭에서 줄을 바꾼다(표 칸 — 점수 · 소리는 그리지 않는다) */
  variant?: 'default' | 'compact';
  /**
   * 낱말 · 받아 적는 중인 글의 언어(BCP 47, 예: en). 기본 ja(빈 값 · ja-JP 등 ja 로 시작하는 태그도) — 후리가나 표기를 읽고 일본어 글꼴로 그린다.
   * 일본어가 아니면 text 를 글자 그대로(후리가나 표기를 읽지 않음) 기본 글꼴로 두고 낱말에 그 lang 을 단다. 판정 글자 · 빈 상태 · 묶음 이름은 화면 언어 그대로다.
   * 묶음 전체의 lang(HTML 속성)이 아니다 — lang 을 주면 판정 글자까지 그 언어로 읽힌다
   */
  wordLang?: string;
}

/**
 * 말하기 결과 — 알아들은 문장을 낱말마다 판정 칠(WordTile 의 정답 · 오답, 비슷함은 정답 색 점선)로 보이고, 점수와 내 녹음 · 대사 다시 듣기를 둔다.
 * 말하는 동안은 확정된 낱말 뒤에 받아 적는 중인 글(interim)을 옅게 잇는다. 판정은 낱말 뒤에 글자로도 읽어 준다.
 * variant="compact" 는 표 칸용 — 점수 · 소리 · 상자 없이 판정 바탕 · 밑줄만 칠한 글, 비면 「인식된 말 없음」.
 */
export function SpeechResult({ words = [], interim, score, scoreLabel, recordingSrc, modelSrc, modelSlowSrc, label, variant = 'default', wordLang = 'ja', className, ...rest }: SpeechResultProps) {
  const t = useUiText();
  const L = useLearnText();
  const said = (j: SpeechJudge) => <span className="sr-only">{`, ${L[JUDGE_TEXT[j]]}`}</span>;
  const ja = !wordLang || /^ja(-|$)/i.test(wordLang);
  const lang = ja ? 'ja' : wordLang;
  if (variant === 'compact')
    return (
      <div role="group" aria-label={label ?? t.speechResult} className={cn('min-w-0 wrap-break-word', className)} {...rest}>
        {words.length === 0 && !interim && <span className="text-text-subtle">{t.speechEmpty}</span>}
        {words.map((w, i) => (
          <span key={i} className={cn('me-1 transition-colors duration-base ease-standard last:me-0', w.judge && TEXT_LOOK[w.judge])}>
            <span lang={lang}>{ja ? rubyPlain(w.text) : w.text}</span>
            {w.judge && said(w.judge)}
          </span>
        ))}
        {interim && (
          <span lang={lang} className="text-text-subtle">
            {interim}
          </span>
        )}
      </div>
    );
  const name = scoreLabel ?? t.speechScore;
  const n = score === undefined ? null : clampScore(score);
  return (
    <div role="group" aria-label={label ?? t.speechResult} className={cn('flex min-w-0 flex-col gap-4', className)} {...rest}>
      {n !== null && (
        <p className="flex items-baseline gap-2">
          <span aria-hidden className="text-caption text-text-muted">
            {name}
          </span>
          <span aria-hidden className="text-title font-bold text-text tabular-nums">
            {fill(t.ratingStar, { n })}
          </span>
          <span className="sr-only">{fill(t.ratingOf, { label: name, max: 100, n })}</span>
        </p>
      )}
      <p className="flex min-w-0 flex-wrap items-end gap-x-1 gap-y-2 text-ja-line">
        {words.map((w, i) => (
          <span key={i} className={cn('rounded-sm px-1 transition-[background-color,box-shadow] duration-base ease-standard', w.judge && LOOK[w.judge])}>
            {ja ? <RubyText>{w.text}</RubyText> : <span lang={lang}>{w.text}</span>}
            {w.judge && said(w.judge)}
          </span>
        ))}
        {interim && (
          <span lang={lang} className={cn(ja && 'jp', 'px-1 text-text-subtle')}>
            {interim}
          </span>
        )}
      </p>
      {(modelSrc || recordingSrc) && (
        // 두 버튼은 모양이 같아 눈으로도 가를 수 있게 이름을 옆에 둔다 (읽기는 버튼 이름으로 — 겹쳐 읽지 않게 숨김)
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {modelSrc && (
            <span className="inline-flex items-center gap-2">
              <AudioButton size="md" src={modelSrc} slowSrc={modelSlowSrc} />
              <span aria-hidden className="text-caption text-text-muted">
                {L.listenLine}
              </span>
            </span>
          )}
          {recordingSrc && (
            <span className="inline-flex items-center gap-2">
              <AudioButton size="md" src={recordingSrc} slow={false} label={t.speechMine} />
              <span aria-hidden className="text-caption text-text-muted">
                {t.speechMine}
              </span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
