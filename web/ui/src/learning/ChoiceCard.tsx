'use client';
import { motion } from 'motion/react';
import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode, type Ref } from 'react';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { shakeKeyframes, useMotionTokens } from '../lib/motion.ts';
import { rubyPlain } from '../lib/ruby.ts';
import { usePress } from '../lib/usePress.ts';
import { RubyText } from './RubyText.tsx';
import { check, maru, Stamp } from './Stamp.tsx';
import { useLearnText } from '../theme/UiTextProvider.tsx';
import { fill } from '../lib/uiText.ts';

export type ChoiceState = 'idle' | 'selected' | 'correct' | 'wrong' | 'dim';

export interface ChoiceCardProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'onSelect'> {
  /** 선택지 번호 (1부터). 왼쪽 네모 칸에 보이고 읽어 준다 */
  index?: number;
  /** 일본어 답 (`{漢字|かんじ}` 표기) — 일본어 대답 고르기 */
  text?: string;
  /** 한국어 발음 줄 */
  pron?: string;
  /** 한국어 뜻 — text 가 없으면 이것이 본문이 된다 (한국어 뜻 고르기) */
  meaning?: string;
  /** 기본 · 선택 · 정답 · 오답 · 흐림 (다른 선택지가 채점된 뒤) */
  state?: ChoiceState;
  /** ja = 일본어가 크게(기본) · sound = 한글 발음이 크게 위, 일본어는 그 아래 작은 글자(아기 단계 — 소리 먼저) */
  emphasis?: 'ja' | 'sound';
  /** 앞에 붙는 작은 얼굴 (내 얼굴 — 대답 고르기) */
  avatar?: ReactNode;
  onSelect?: () => void;
  ref?: Ref<HTMLButtonElement>;
}

/** 상태별 칠 — ChoiceShell(KanaCard · MatchPairs) 과 WordTile · SpeechResult 의 정답 · 오답 칠도 이것이다 */
export const choiceLook: Record<ChoiceState, { card: string; key: string }> = {
  idle: {
    card: 'bg-surface shadow-[inset_0_0_0_1px_var(--color-border),var(--elevation-1)]',
    key: 'text-text-muted shadow-[inset_0_0_0_1px_var(--color-border-strong)]',
  },
  selected: {
    card: 'bg-accent-soft shadow-[inset_0_0_0_1.5px_var(--color-accent-strong)]',
    key: 'bg-accent-strong text-on-accent',
  },
  correct: {
    card: 'bg-correct-soft shadow-[inset_0_0_0_1.5px_var(--color-correct)]',
    key: 'bg-correct text-on-correct',
  },
  wrong: {
    card: 'bg-wrong-soft shadow-[inset_0_0_0_1.5px_var(--color-wrong)]',
    key: 'bg-wrong text-on-wrong',
  },
  dim: {
    card: 'bg-surface opacity-(--choice-dim-opacity) shadow-[inset_0_0_0_1px_var(--color-border)]',
    key: 'text-text-muted shadow-[inset_0_0_0_1px_var(--color-border-strong)]',
  },
};


export interface ChoiceShellProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'onSelect'> {
  state: ChoiceState;
  /** 칸 모양 — row: 가로 한 줄(ChoiceCard) · card: 세로 카드(KanaCard) · tile: 격자 칸을 꽉 채움(MatchPairs) */
  layout: 'row' | 'card' | 'tile';
  /** 도장 자리 — end: 오른쪽 가운데 · corner: 오른쪽 아래 · tile: 오른쪽 위 작은 칸 */
  markAt: 'end' | 'corner' | 'tile';
  /** 누를 수 없는 그림 카드 (role=img, aria-labelledby 로 이름을 잇는다) */
  readonly?: boolean;
  /** 상태가 바뀔 때 진동 (기본 true). 부모가 누름마다 직접 울리면 끈다 */
  haptics?: boolean;
  /** 칠 바깥 · 버튼 안 첫 자리 — 화면에 안 보이는 이름 (KanaCard) */
  accessibleName?: ReactNode;
  /** 칠한 칸 안의 내용 */
  children: ReactNode;
  onSelect?: () => void;
  ref?: Ref<HTMLButtonElement>;
}

const shellLayout: Record<ChoiceShellProps['layout'], { button: string; face: string }> = {
  row: { button: 'w-full text-left', face: 'flex min-h-(--choice-min-height) items-center gap-3 py-3 pr-[calc(var(--choice-mark-size)+var(--spacing)*3)] pl-4' },
  card: { button: 'w-full', face: 'grid aspect-[3/4] place-items-center p-3' },
  // tile: 왼쪽 빈 조각(::before)이 오른쪽 도장 자리와 같은 폭을 채워 글을 가운데 두고, 글이 안 들어가면 그 조각만 줄어든다(space.1 까지)
  tile: {
    button: 'size-full',
    face: 'flex h-full min-h-(--choice-min-height) items-center justify-center py-3 pr-(--choice-key-size) pl-1 text-center before:basis-[calc(var(--choice-key-size)-var(--spacing))] *:max-w-full *:shrink-0',
  },
};
const markPlace: Record<ChoiceShellProps['markAt'], string> = {
  end: 'top-1/2 right-2 size-(--choice-mark-size) -translate-y-1/2',
  corner: 'right-2 bottom-2 size-(--choice-mark-size)',
  tile: 'top-1 right-1 size-(--choice-key-size)',
};

/**
 * 답 고르기 칸의 껍데기 — ChoiceCard · KanaCard · MatchPairs 가 함께 쓴다. 상태별 칠(choiceLook), 누름, 상태가 바뀔 때 진동,
 * 오답 흔들림(「오답」 키프레임 · slow), 늘 비워 둔 도장 자리(○ · ✓). 내용은 children 으로 받는다. 앱에서 직접 쓰지 않는다
 */
export function ChoiceShell({
  state,
  layout,
  markAt,
  readonly = false,
  haptics = true,
  accessibleName,
  children,
  onSelect,
  disabled,
  className,
  onClick,
  onPointerDown,
  onKeyDown,
  onKeyUp,
  'aria-label': ariaLabel,
  ref,
  ...rest
}: ChoiceShellProps) {
  const m = useMotionTokens();
  const graded = state === 'correct' || state === 'wrong' || state === 'dim';
  const { pressProps } = usePress<HTMLButtonElement>({ onPointerDown, onKeyDown, onKeyUp, disabled: disabled || graded });
  const prev = useRef(state);

  // 상태가 바뀌는 순간에만 진동한다 (처음 그릴 때는 조용히)
  useEffect(() => {
    if (haptics && prev.current !== state) {
      if (state === 'selected') haptic('selection');
      else if (state === 'correct') haptic('success');
      else if (state === 'wrong') haptic('error');
    }
    prev.current = state;
  }, [state, haptics]);

  const l = choiceLook[state];
  const look = shellLayout[layout];
  const face = (
    <motion.span
      // 오답: 좌우로 4pt 두 번 (transform 이라 이웃이 움직이지 않는다)
      animate={state === 'wrong' && !m.reduced ? { x: shakeKeyframes.wrong } : { x: 0 }}
      transition={{ duration: m.duration('slow'), ease: m.ease('standard') }}
      className={cn('relative rounded-[inherit]', look.face, 'transition-[background-color,box-shadow,opacity] duration-base ease-standard', l.card)}
    >
      {children}
      {/* 도장 자리 — 늘 비워 둔 칸 위에 겹친다 */}
      <span aria-hidden className={cn('pointer-events-none absolute', markPlace[markAt])}>
        {state === 'correct' && <Stamp stamp={maru} decorative className="size-full" delay={120} />}
        {state === 'wrong' && <Stamp stamp={check} decorative className="size-full" delay={m.reduced ? 0 : 380} />}
      </span>
    </motion.span>
  );
  if (readonly)
    return (
      <div role="img" aria-labelledby={rest['aria-labelledby']} className={cn('block w-full rounded-lg', className)}>
        {accessibleName}
        {face}
      </div>
    );
  return (
    <button
      ref={ref}
      type="button"
      aria-label={ariaLabel}
      aria-pressed={state === 'selected' || state === 'correct' || state === 'wrong'}
      aria-disabled={graded || undefined}
      disabled={disabled}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented && !graded) onSelect?.();
      }}
      {...pressProps}
      {...rest}
      className={cn(
        'pressable block cursor-pointer rounded-lg select-none',
        look.button,
        'outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus',
        'disabled:cursor-not-allowed disabled:opacity-38',
        graded && 'cursor-default',
        className,
      )}
    >
      {accessibleName}
      {face}
    </button>
  );
}

/**
 * 답 고르기 칸. 누름 → 선택(fast) → 정답(도장 ○ 이 찍힘) 또는 오답(좌우로 두 번 흔들린 뒤 ✓).
 * 상태는 state 하나로 받는다. 선택 표시는 inset 테두리라 폭·높이가 변하지 않고, 도장 자리는 오른쪽에 늘 비워 둔다.
 */
export function ChoiceCard({ index, text, pron, meaning, state = 'idle', emphasis = 'ja', avatar, ...rest }: ChoiceCardProps) {
  const L = useLearnText();
  const resultName: Partial<Record<ChoiceState, string>> = { correct: L.correct, wrong: L.wrong };
  const main = text ?? meaning ?? '';
  const name = [index != null ? fill(L.choiceIndex, { n: index }) : null, rubyPlain(main), text ? meaning : null, resultName[state]].filter(Boolean).join(', ');

  return (
    <ChoiceShell aria-label={name} state={state} layout="row" markAt="end" {...rest}>
      <span
        aria-hidden
        className={cn(
          'grid size-(--choice-key-size) shrink-0 place-items-center rounded-sm text-caption font-semibold transition-[background-color,color,box-shadow] duration-base ease-standard',
          choiceLook[state].key,
        )}
      >
        {index}
      </span>
      {avatar && (
        <span aria-hidden className="shrink-0">
          {avatar}
        </span>
      )}
      <span className="min-w-0 flex-1">
        {text && emphasis === 'sound' && pron ? (
          <>
            <span className="block text-headline font-semibold text-pron">{pron}</span>
            <span className="block text-caption text-text-muted">
              <RubyText showReading={false}>{text}</RubyText>
            </span>
            {meaning && <span className="block text-caption text-text-muted">{meaning}</span>}
          </>
        ) : text ? (
          <>
            <span className="block text-ja-line">
              <RubyText>{text}</RubyText>
            </span>
            {pron && <span className="pron">{pron}</span>}
            {meaning && <span className="block text-caption text-text-muted">{meaning}</span>}
          </>
        ) : (
          <span className="block text-body font-semibold">{meaning}</span>
        )}
      </span>
    </ChoiceShell>
  );
}
