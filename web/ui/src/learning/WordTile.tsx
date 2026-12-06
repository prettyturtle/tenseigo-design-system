'use client';
import { motion } from 'motion/react';
import { createContext, use, useMemo, type MouseEvent, type Ref } from 'react';
import { cn } from '../lib/cn.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { hasRuby, rubyPlain } from '../lib/ruby.ts';
import { usePress } from '../lib/usePress.ts';
import { choiceLook } from './ChoiceCard.tsx';
import { RubyText } from './RubyText.tsx';
import { useLearnText } from '../theme/UiTextProvider.tsx';

/** 채점된 조각 — 정답(○ 색)·오답(✓ 색). 듣고 틀린 곳 찾기처럼 조각 하나를 눌러 고르는 문제에 쓴다 */
export type WordTileState = 'idle' | 'correct' | 'wrong';

/** md — 일본어 대사 크기(type.jaLine)에 후리가나 자리. sm — 본문 크기 · 높이 44, 영어처럼 조각이 많은 문제용 */
export type WordTileSize = 'md' | 'sm';

/**
 * 한 문제의 조각이 함께 따르는 크기 — AnswerLine 이 건넨다. 조각의 size 속성이 이보다 앞선다.
 * ruby: 문제 안에 후리가나가 하나라도 있는지. sm 조각은 이것이 참이면 모두 읽기 자리를 두어 높이가 같다.
 * @internal 부품 안에서만 쓴다 — 쓰는 앱은 AnswerLine 의 size 를 쓴다
 */
export const WordTileGroup = createContext<{ size: WordTileSize; ruby: boolean } | null>(null);

export interface WordTileProps {
  /** 조각 글자 (`{私|わたし}は` 표기) */
  text: string;
  /** 읽어 주는 이름. 기본은 후리가나를 뺀 글자 */
  label?: string;
  /** 조각 아래 한국어 발음 줄 (예: 카와이이네) */
  pron?: string;
  /**
   * 빈 칸 — 조각이 답 줄로 떠난 자리. 같은 글자를 보이지 않게 그려 크기가 조각과 똑같다.
   * 그래서 보관함은 고르는 동안 모양이 변하지 않는다.
   */
  empty?: boolean;
  /** 보관함과 답 줄 사이를 날아가는 짝 이름 (Motion layoutId · SwiftUI matchedGeometryEffect · Compose sharedElement) */
  layoutId?: string;
  /** 답 줄 안에서 다른 조각이 빠질 때 자리를 미끄러지듯 옮긴다 */
  layout?: boolean;
  disabled?: boolean;
  /** 기본 · 정답 · 오답. 채점된 조각은 더 누를 수 없고 두께가 사라져 바닥에 붙는다 */
  state?: WordTileState;
  /** 크기. 기본 md 는 지금 그대로, sm 은 본문 크기 글자 · 높이 44 · 좌우 여백 12. AnswerLine 안에서는 AnswerLine 의 size 를 따른다 */
  size?: WordTileSize;
  onPress?: () => void;
  /** 포커스 옮기기용 표식 */
  'data-tile'?: string;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
}

const FACE = {
  md: 'jp inline-flex min-h-(--word-tile-min-height) shrink-0 flex-col items-center justify-end rounded-md px-4 pb-1 text-ja-line whitespace-nowrap',
  sm: 'jp inline-flex min-h-(--word-tile-sm-min-height) shrink-0 flex-col items-center justify-center rounded-md px-3 py-(--word-tile-sm-padding-y) text-body font-medium whitespace-nowrap',
};

/** 답 줄로 옮겨 붙이는 낱말 조각. 누르면 아래 두께가 눌려 들어간다. 빈 칸 모양도 같은 부품이 그린다. */
const GRADED: Record<Exclude<WordTileState, 'idle'>, { look: string; name: 'correct' | 'wrong' }> = {
  correct: { look: choiceLook.correct.card, name: 'correct' },
  wrong: { look: choiceLook.wrong.card, name: 'wrong' },
};

export function WordTile({ text, label, pron, empty = false, layoutId, layout = false, disabled, state = 'idle', size, onPress, className, ref, ...data }: WordTileProps) {
  const m = useMotionTokens();
  const group = use(WordTileGroup);
  const s = size ?? group?.size ?? 'md';
  const face = FACE[s];
  // sm 무리에 후리가나 조각이 있으면 후리가나 없는 조각도 보이지 않는 읽기 한 칸을 둔다 — 구조가 같아 어떤 글꼴 · 글자 크기에서도 높이와 글자 줄이 같다
  // 배열을 매번 새로 만들면 RubyText 의 줄 끝 맞춤(강제 레이아웃 · ResizeObserver)이 다시 그릴 때마다 돈다
  const blankRoom = s === 'sm' && !!group?.ruby && !hasRuby(text);
  const room = useMemo(() => (blankRoom ? [{ text: rubyPlain(text), reading: '\u3000' }] : undefined), [blankRoom, text]);
  const graded = state === 'idle' ? null : GRADED[state];
  const { pressProps } = usePress<HTMLButtonElement>({ disabled: disabled || !!graded });
  const plain = label ?? rubyPlain(text);
  const L = useLearnText();
  const name = graded ? `${plain}, ${L[graded.name]}` : plain;

  if (empty) {
    return (
      <span aria-hidden className={cn(face, 'bg-surface-2 shadow-[inset_0_0_0_1px_var(--color-border)]', className)}>
        <span className="invisible">
          <RubyText segments={room}>{text}</RubyText>
          {pron && <span className="pron">{pron}</span>}
        </span>
      </span>
    );
  }

  const fly = !m.reduced;
  return (
    <motion.button
      ref={ref}
      type="button"
      aria-label={name}
      disabled={disabled}
      layoutId={fly ? layoutId : undefined}
      layout={fly && layout ? 'position' : undefined}
      // 동작 줄이기: 날아가지 않고 새 자리에서 투명도로 나타난다
      initial={fly ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={fly ? m.spring('snappy') : { duration: m.duration('fast') }}
      aria-disabled={graded ? true : undefined}
      onClick={(e: MouseEvent<HTMLButtonElement>) => {
        if (!e.defaultPrevented && !graded) onPress?.();
      }}
      {...pressProps}
      {...data}
      className={cn(
        face,
        'pressable select-none [--press-scale:1]',
        graded
          ? // 채점된 조각은 두께 없이 바닥에 붙는다 — 아래로 내려앉은 자리(translate)라 이웃·줄 높이는 그대로
            cn('translate-y-(--word-tile-depth) cursor-default transition-[background-color,box-shadow] duration-base ease-standard reduced:translate-y-0', graded.look)
          : cn(
              'cursor-pointer bg-surface',
              'shadow-[inset_0_0_0_1px_var(--color-border-strong),0_var(--word-tile-depth)_0_var(--color-border-strong)]',
              // 누르면 아래 두께만큼 내려앉는다 (translate 라 이웃이 움직이지 않는다)
              'data-pressed:translate-y-(--word-tile-depth) data-pressed:shadow-[inset_0_0_0_1px_var(--color-border-strong),0_0_0_var(--color-border-strong)]',
              'reduced:data-pressed:translate-y-0',
            ),
        'outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus',
        'disabled:cursor-not-allowed disabled:opacity-38',
        className,
      )}
    >
      <RubyText segments={room}>{text}</RubyText>
      {pron && <span className="pron text-center">{pron}</span>}
    </motion.button>
  );
}
