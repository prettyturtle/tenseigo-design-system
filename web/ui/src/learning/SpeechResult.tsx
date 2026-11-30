'use client';
import type { HTMLAttributes } from 'react';
import { cn } from '../lib/cn.ts';
import { fill } from '../lib/uiText.ts';
import { useLearnText, useUiText } from '../theme/UiTextProvider.tsx';
import { AudioButton } from './AudioButton.tsx';
import { choiceLook } from './ChoiceCard.tsx';
import { RubyText } from './RubyText.tsx';

/** 낱말 하나의 판정 — 맞음 · 비슷함 · 다름 */
export type SpeechJudge = 'correct' | 'close' | 'wrong';

export interface SpeechWord {
  /** 알아들은 낱말 — `{漢字|かんじ}` 표기 */
  text: string;
  /** 없으면 판정 전 (칠하지 않는다) */
  judge?: SpeechJudge;
}

/** 점수는 0~100 정수 */
export const clampScore = (n: number): number => (Number.isFinite(n) ? Math.round(Math.min(100, Math.max(0, n))) : 0);

// 정답 · 오답은 채점 칠(choiceLook) 그대로. 비슷함은 부분 정답(△)처럼 정답 색에 점선 — 색만으로 가르지 않게 선 모양을 다르게
const LOOK: Record<SpeechJudge, string> = {
  correct: choiceLook.correct.card,
  close: 'bg-correct-soft outline-2 outline-dashed -outline-offset-2 outline-correct',
  wrong: choiceLook.wrong.card,
};
const JUDGE_TEXT = { correct: 'correct', close: 'partial', wrong: 'wrong' } as const;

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
  /** 본보기 대사 음성 — 주면 「대사 듣기」 + ゆっくり */
  modelSrc?: string;
  modelSlowSrc?: string;
  /** 묶음의 읽어 주는 이름 (기본 「내가 말한 문장」) */
  label?: string;
}

/**
 * 말하기 결과 — 알아들은 문장을 낱말마다 판정 칠(WordTile 의 정답 · 오답, 비슷함은 정답 색 점선)로 보이고, 점수와 내 녹음 · 대사 다시 듣기를 둔다.
 * 말하는 동안은 확정된 낱말 뒤에 받아 적는 중인 글(interim)을 옅게 잇는다. 판정은 낱말 뒤에 글자로도 읽어 준다.
 */
export function SpeechResult({ words = [], interim, score, scoreLabel, recordingSrc, modelSrc, modelSlowSrc, label, className, ...rest }: SpeechResultProps) {
  const t = useUiText();
  const L = useLearnText();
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
            <RubyText>{w.text}</RubyText>
            {w.judge && <span className="sr-only">{`, ${L[JUDGE_TEXT[w.judge]]}`}</span>}
          </span>
        ))}
        {interim && (
          <span lang="ja" className="jp px-1 text-text-subtle">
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
