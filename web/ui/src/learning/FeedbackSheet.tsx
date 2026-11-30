'use client';
import { useEffect, useState } from 'react';
import { Button } from '../actions/Button.tsx';
import { diffLines } from '../lib/diff.ts';
import { Highlight, type HighlightRange } from '../data-display/Highlight.tsx';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { Sheet, type SheetCloseReason } from '../overlays/Sheet.tsx';
import { teacherMarks } from '../stamps/TeacherMarks.tsx';
import { fill, LEARN_TEXT, UI_TEXT, type LearnText, type UiText } from '../lib/uiText.ts';
import { useLearnText, useUiText } from '../theme/UiTextProvider.tsx';
import { rubyPlain, rubyReading } from '../lib/ruby.ts';
import { RubyText } from './RubyText.tsx';
import { check, maru, Stamp } from './Stamp.tsx';

/** 정답 ○ · 부분 정답 △(조각 하나 틀림·가나 한 글자 차이 등) · 오답 ✓ */
export type FeedbackResult = 'correct' | 'partial' | 'wrong';

/** 시트가 올라오는 동안 누름을 받지 않을 시간(ms) — 동작 줄이기면 0 */
export const armDelayMs = (reduced: boolean, slowSeconds: number): number => (reduced ? 0 : Math.round(slowSeconds * 1000));

/** 받을 준비가 되기 전(armed=false)에는 fn 을 부르지 않는 손잡이 */
export function whenArmed<A extends unknown[]>(armed: boolean, fn: (...args: A) => void): (...args: A) => void {
  return (...args) => {
    if (armed) fn(...args);
  };
}

export interface FeedbackSheetProps {
  open: boolean;
  /** 닫아 달라는 요청 (바깥 누름 · 손잡이 · Esc). 보통 onContinue 와 같은 일을 한다 */
  onRequestClose: (reason: SheetCloseReason) => void;
  result: FeedbackResult;
  /** 큰 제목. 기본 정답 "정답이에요" · 부분 정답 "거의 맞았어요" · 오답 "아쉬워요, 거의 다 왔어요" */
  title?: string;
  /** 제목 아래 한 줄 (정답일 때 — 예: 선배에게 딱 맞는 인사) */
  subtitle?: string;
  /** 바른 답 (부분 정답·오답일 때 — `{疲|つか}` 표기). "정답: …" 으로 보인다 */
  answer?: string;
  /** "정답" 머리 글자 — 기본은 화면 언어 */
  answerLabel?: string;
  /** 바른 답의 언어 — 기본 ja(일본어 글꼴·후리가나 표기). 한국어 뜻을 고르는 문제의 답이면 ko */
  answerLang?: 'ja' | 'ko';
  /** 학습자가 낸 답 (부분 정답·오답일 때) — 주면 「내 답」 줄이 생기고, 바른 답과 다른 글자를 칠한다 */
  myAnswer?: string;
  /** 「내 답」 머리 글자 — 기본은 화면 언어 */
  myAnswerLabel?: string;
  /** 이유 설명 */
  explanation?: string;
  /** 주요 버튼. 기본 정답·부분 정답 "계속" · 오답 "다시 풀기" */
  continueLabel?: string;
  onContinue: () => void;
  /** 주면 "다시 듣기" 버튼이 생긴다 (대사 다시 듣기) */
  onReplay?: () => void;
  replayLabel?: string;
  /** 화면 대신 가장 가까운 relative 부모 안에 띄운다 (문서·휴대폰 틀 미리보기) */
  contained?: boolean;
  /** false 면 바깥 누름·끌어내림으로 닫히지 않는다 (버튼으로만) */
  dismissible?: boolean;
}

/** 결과마다 기본 제목·주요 버튼 글자 — 화면 언어 표(LEARN_TEXT · UI_TEXT)에서 */
export function feedbackCopyOf(L: LearnText, ui: UiText): Record<FeedbackResult, { title: string; cta: string }> {
  return { correct: { title: L.feedbackCorrect, cta: ui.continue }, partial: { title: L.feedbackPartial, cta: ui.continue }, wrong: { title: L.feedbackWrong, cta: L.retry } };
}
/** 한국어 기본값(시험·서버 부품용) */
export const feedbackCopy = feedbackCopyOf(LEARN_TEXT.ko, UI_TEXT.ko);

/** 내 답과 바른 답에서 서로 다른 글자 자리 (코드 포인트 [start, end)) — 글자 단위 최장 공통 부분으로 맞춘다 */
export function answerDiff(mine: string, correct: string): { mine: HighlightRange[]; correct: HighlightRange[] } {
  const out = { mine: [] as HighlightRange[], correct: [] as HighlightRange[] };
  const mark = (list: HighlightRange[], at: number) => {
    const last = list.at(-1);
    if (last && last.end === at) last.end = at + 1;
    else list.push({ start: at, end: at + 1 });
  };
  let i = 0;
  let j = 0;
  for (const row of diffLines([...mine], [...correct], (a, b) => a === b)) {
    if (row.kind !== 'same' && row.before !== undefined) mark(out.mine, i);
    if (row.kind !== 'same' && row.after !== undefined) mark(out.correct, j);
    if (row.before !== undefined) i++;
    if (row.after !== undefined) j++;
  }
  return out;
}

export const feedbackStamp = (result: FeedbackResult) => (result === 'correct' ? maru : result === 'partial' ? teacherMarks.sankaku : check);

const diffSize = (d: ReturnType<typeof answerDiff>) => [...d.mine, ...d.correct].reduce((n, r) => n + r.end - r.start, 0);

/** `{疲|つか}` 표기의 바른 답을 글자로 — 한자 그대로와 읽기(가나) 가운데 내 답과 덜 다른 쪽. 한자를 가나로 쓴 것을 틀린 곳으로 칠하지 않는다 */
export function closestAnswer(mine: string, answer: string): string {
  const kanji = rubyPlain(answer);
  const kana = rubyReading(answer);
  return diffSize(answerDiff(mine, kana)) < diffSize(answerDiff(mine, kanji)) ? kana : kanji;
}

/** 「내 답」 · 「정답」 두 줄 — 다른 글자를 내 답은 wrong, 정답은 correct 바탕으로 칠한다. 바른 답은 후리가나 없이 한자 · 가나 중 내 답에 가까운 쪽으로 */
function AnswerCompare({ mine, answer, lang, mineLabel, answerLabel }: { mine: string; answer: string; lang: 'ja' | 'ko'; mineLabel: string; answerLabel: string }) {
  const plain = lang === 'ja' ? closestAnswer(mine, answer) : answer;
  const diff = answerDiff(mine, plain);
  const text = cn('font-medium text-text', lang === 'ja' && 'jp');
  return (
    <>
      <p className="text-caption text-text-muted">
        {mineLabel}: <Highlight lang={lang} text={mine} ranges={diff.mine} tone="wrong" className={text} />
      </p>
      <p className="text-caption text-text-muted">
        {answerLabel}: <Highlight lang={lang} text={plain} ranges={diff.correct} tone="correct" className={text} />
      </p>
    </>
  );
}

/**
 * 채점 결과 시트 (overlays/Sheet 위). 정답은 ○ 도장 + 대사 다시 듣기, 부분 정답은 △(같은 朱色) + 바른 답, 오답은 ✓ + 바른 답 + 이유 설명.
 * 시트는 gentle 스프링으로 올라오고, 도장은 시트가 자리 잡을 즈음 찍힌다. 주요 버튼에 포커스가 간다.
 */
export function FeedbackSheet({
  open,
  onRequestClose,
  result,
  title,
  subtitle,
  answer,
  answerLabel,
  answerLang = 'ja',
  myAnswer,
  myAnswerLabel,
  explanation,
  continueLabel,
  onContinue,
  onReplay,
  replayLabel,
  contained = false,
  dismissible = true,
}: FeedbackSheetProps) {
  const m = useMotionTokens();
  const L = useLearnText();
  const ui = useUiText();
  const copy = feedbackCopyOf(L, ui);
  const ok = result === 'correct';
  const heading = title ?? copy[result].title;

  useEffect(() => {
    if (open) haptic(result === 'wrong' ? 'error' : 'success');
  }, [open, result]);

  // 「확인」을 두 번 누르면 두 번째 누름이 막 올라온 시트의 「계속」이나 바깥 막에 떨어져 결과를 못 보고 넘어갔다.
  // 시트가 올라오는 동안(motion.duration.slow)은 주요 버튼과 바깥 누름을 받지 않는다. 동작 줄이기면 바로 받는다
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!open) return setArmed(false);
    const delay = armDelayMs(m.reduced, m.duration('slow'));
    if (!delay) return setArmed(true);
    const t = setTimeout(() => setArmed(true), delay);
    return () => clearTimeout(t);
  }, [open, m]);

  return (
    <Sheet
      open={open}
      onRequestClose={whenArmed(armed, onRequestClose)}
      label={fill(L.gradeResult, { title: heading })}
      contained={contained}
      dismissible={dismissible}
      footer={
        // Button 은 줄어들지 않으므로(shrink-0) 칸을 grid 로 나눈다
        <div className={cn('grid gap-2', onReplay && 'grid-cols-2')}>
          {onReplay && (
            <Button variant="secondary" size="lg" block onClick={onReplay}>
              {replayLabel ?? L.replay}
            </Button>
          )}
          <Button size="lg" block onClick={whenArmed(armed, onContinue)} data-autofocus>
            {continueLabel ?? copy[result].cta}
          </Button>
        </div>
      }
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className={cn('grid size-(--feedback-sheet-badge) shrink-0 place-items-center rounded-full', result === 'wrong' ? 'bg-wrong-soft' : 'bg-correct-soft')}
        >
          {open && <Stamp stamp={feedbackStamp(result)} decorative className="size-10" delay={m.reduced ? 0 : 160} />}
        </span>
        <div className="min-w-0">
          <h2 className={cn('text-headline', ok ? 'text-correct' : 'text-text')}>{heading}</h2>
          {ok && subtitle && <p className="text-caption text-text-muted">{subtitle}</p>}
          {!ok && answer && myAnswer !== undefined && <AnswerCompare mine={myAnswer} answer={answer} lang={answerLang} mineLabel={myAnswerLabel ?? ui.myAnswer} answerLabel={answerLabel ?? L.correct} />}
          {!ok && answer && myAnswer === undefined && (
            <p className="text-caption text-text-muted">
              {answerLabel ?? L.correct}:{' '}
              {answerLang === 'ja' ? (
                <span lang="ja" className="jp font-medium text-text">
                  <RubyText showReading={false}>{answer}</RubyText>
                </span>
              ) : (
                <span className="font-medium text-text">{answer}</span>
              )}
            </p>
          )}
        </div>
      </div>
      {explanation && <p className="mt-4 text-body">{explanation}</p>}
    </Sheet>
  );
}
