'use client';
import { AnimatePresence, motion, useMotionValue, useTransform, type PanInfo } from 'motion/react';
import { ArrowLeft, ArrowRight, RefreshCw, RotateCcw, Check } from 'lucide-react';
import { useRef, type HTMLAttributes, type ReactNode } from 'react';
import { Button } from '../actions/Button.tsx';
import { Icon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { PresenceReset, useMotionTokens } from '../lib/motion.ts';
import { usePress } from '../lib/usePress.ts';
import { RubyText } from './RubyText.tsx';
import { useLearnText } from '../theme/UiTextProvider.tsx';

export type FlashcardAnswer = 'again' | 'known';

export interface FlashcardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** 앞면 낱말 (`{先輩|せんぱい}` 표기). 바뀌면 다음 카드로 넘어가는 움직임이 난다 */
  word: string;
  /** 한국어 발음 줄 */
  pron?: string;
  /** 뒷면 뜻 */
  meaning: string;
  /** 뒷면 예문 (일본어) */
  example?: string;
  /** 예문 뜻 */
  exampleMeaning?: string;
  /** 뒷면이 보이는지 (제어) */
  flipped: boolean;
  onFlippedChange: (flipped: boolean) => void;
  /** 다시 볼래요 / 알아요. 주면 좌우로 밀기와 그 대체 버튼이 생긴다 */
  onAnswer?: (answer: FlashcardAnswer) => void;
  /** 앞면 오른쪽 위 칸 (보통 AudioButton size="sm") */
  audio?: ReactNode;
  /** 카드 아래에 밀기 방향 안내(← 다시 · 알아요 →)를 늘 보인다. onAnswer 가 있고 동작 줄이기가 아닐 때만. 기본 꺼짐 */
  swipeHint?: boolean;
}

const Face = ({ children, back, hidden }: { children: ReactNode; back?: boolean; hidden: boolean }) => (
  <span
    aria-hidden={hidden || undefined}
    className={cn(
      'flex flex-col items-center justify-center gap-2 rounded-xl px-6 py-8 text-center [grid-area:1/1] backface-hidden',
      back ? 'bg-surface-raised rotate-y-180 reduced:rotate-y-0' : 'bg-surface',
      'shadow-[inset_0_0_0_1px_var(--color-border),var(--elevation-2)]',
      // 동작 줄이기: 돌리지 않고 보이는 면만 투명도로 바꾼다
      'reduced:transition-opacity reduced:duration-base',
      hidden && 'reduced:opacity-0',
    )}
  >
    {children}
  </span>
);

interface SwipeCardProps {
  custom: FlashcardAnswer;
  swipe: boolean;
  onSwipe: (a: FlashcardAnswer) => void;
  flipped: boolean;
  onFlip: () => void;
  audio?: ReactNode;
  front: ReactNode;
  back: ReactNode;
}

/** 카드 한 장 — 장마다 자기 끌기 위치를 가져서, 떠나는 카드와 들어오는 카드가 서로 끌려가지 않는다 */
function SwipeCard({ custom, swipe, onSwipe, flipped, onFlip, audio, front, back }: SwipeCardProps) {
  const m = useMotionTokens();
  const x = useMotionValue(0);
  const tilt = useTransform(x, [-200, 200], [-10, 10]);
  const knownHint = useTransform(x, [24, 120], [0, 1]);
  const againHint = useTransform(x, [-24, -120], [0, 1]);
  const dragged = useRef(false);
  const flip = usePress<HTMLButtonElement>();
  const L = useLearnText();
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 96 || Math.abs(info.velocity.x) > 600) onSwipe(info.offset.x > 0 ? 'known' : 'again');
    // 끌기 끝에 click 이 이어 오므로 한 박자 뒤에 푼다
    setTimeout(() => (dragged.current = false), 0);
  };

  return (
    <motion.div
      custom={custom}
      className="relative grid min-h-(--flashcard-min-height) touch-pan-y [grid-area:1/1]"
      style={m.reduced ? undefined : { x, rotate: tilt }}
      drag={swipe && !m.reduced ? 'x' : false}
      dragSnapToOrigin
      dragElastic={0.7}
      onDragStart={() => (dragged.current = true)}
      onDragEnd={onDragEnd}
      initial={m.reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={m.reduced ? { opacity: 0, transition: m.fade } : 'leave'}
      variants={{
        leave: (a: FlashcardAnswer) => ({ x: a === 'known' ? '110%' : '-110%', rotate: a === 'known' ? 12 : -12, opacity: 0, transition: m.spring('gentle') }),
      }}
      transition={m.reduced ? m.fade : m.spring('gentle')}
    >
      <button
        type="button"
        onClick={() => !dragged.current && onFlip()}
        {...flip.pressProps}
        className="grid cursor-pointer rounded-xl text-text outline-offset-4 select-none [grid-area:1/1] focus-visible:outline-2 focus-visible:outline-focus"
      >
        <motion.span
          className="grid transform-3d"
          initial={false}
          animate={{ rotateY: flipped && !m.reduced ? 180 : 0 }}
          transition={m.spring('gentle')}
        >
          <Face hidden={flipped}>{front}</Face>
          <Face back hidden={!flipped}>
            {back}
          </Face>
        </motion.span>
      </button>
      {/* 조건 밖에 둔다 — 뒤집었다 되돌려 칸이 다시 붙어도 막기가 되살아나지 않게 */}
      <PresenceReset deferred>{audio && !flipped && <span className="absolute top-3 right-3">{audio}</span>}</PresenceReset>
      {swipe && !m.reduced && (
        <>
          <motion.span
            aria-hidden
            style={{ opacity: knownHint }}
            className="pointer-events-none absolute top-4 left-4 rounded-full bg-accent-strong px-3 py-1 text-label text-on-accent"
          >
            {L.cardKnown}
          </motion.span>
          <motion.span
            aria-hidden
            style={{ opacity: againHint }}
            className="pointer-events-none absolute top-4 right-4 rounded-full bg-wrong px-3 py-1 text-label text-on-wrong"
          >
            {L.cardAgainHint}
          </motion.span>
        </>
      )}
    </motion.div>
  );
}

/**
 * 단어 카드. 누르면 뒤집혀 뜻과 예문이 나오고, 오른쪽으로 밀면 "알아요", 왼쪽으로 밀면 "다시 볼래요".
 * 밀기는 터치 지름길일 뿐이고 아래 세 버튼(다시 · 뒤집기 · 알아요)이 같은 일을 한다. 두 면을 같은 칸에 겹쳐 높이가 그대로다.
 */
export function Flashcard({ word, pron, meaning, example, exampleMeaning, flipped, onFlippedChange, onAnswer, audio, swipeHint = false, className, ...rest }: FlashcardProps) {
  const leaving = useRef<FlashcardAnswer>('known');
  const L = useLearnText();
  const m = useMotionTokens();

  const answer = (a: FlashcardAnswer) => {
    leaving.current = a;
    haptic(a === 'known' ? 'success' : 'selection');
    onAnswer?.(a);
  };

  return (
    <div className={cn('flex min-w-0 flex-col gap-4', className)} {...rest}>
      <div className="grid perspective-distant">
        <AnimatePresence initial={false} custom={leaving.current}>
          <SwipeCard
            key={word}
            custom={leaving.current}
            swipe={!!onAnswer}
            onSwipe={answer}
            flipped={flipped}
            onFlip={() => onFlippedChange(!flipped)}
            audio={audio}
            front={
              <>
                <span className="text-display leading-snug">
                  <RubyText>{word}</RubyText>
                </span>
                {pron && <span className="pron">{pron}</span>}
                <span className="mt-2 text-caption text-text-subtle">{L.cardTapHint}</span>
              </>
            }
            back={
              <>
                <span className="text-title">{meaning}</span>
                {example && (
                  <span className="mt-1 text-ja-line">
                    <RubyText>{example}</RubyText>
                  </span>
                )}
                {exampleMeaning && <span className="text-caption text-text-muted">{exampleMeaning}</span>}
              </>
            }
          />
        </AnimatePresence>
      </div>
      {swipeHint && onAnswer && !m.reduced && (
        // 장식 — 읽기 프로그램에는 아래 버튼이 같은 일을 알린다. 밀기 판정이 물리적 좌우라 오른쪽→왼쪽 화면에서도 순서를 뒤집지 않는다
        <div aria-hidden data-swipe-hint className="flex items-center justify-between gap-4 text-caption text-text-muted rtl:flex-row-reverse">
          <span className="inline-flex items-center gap-1 rtl:flex-row-reverse">
            <Icon icon={ArrowLeft} size="sm" />
            {L.cardAgainHint}
          </span>
          <span className="inline-flex items-center gap-1 rtl:flex-row-reverse">
            {L.cardKnown}
            <Icon icon={ArrowRight} size="sm" />
          </span>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {onAnswer && (
          <Button variant="secondary" leadingIcon={RotateCcw} onClick={() => answer('again')}>
            {L.cardAgain}
          </Button>
        )}
        <Button variant="ghost" leadingIcon={RefreshCw} aria-pressed={flipped} onClick={() => onFlippedChange(!flipped)}>
          {L.cardFlip}
        </Button>
        {onAnswer && (
          <Button variant="primary" leadingIcon={Check} onClick={() => answer('known')}>
            {L.cardKnown}
          </Button>
        )}
      </div>
    </div>
  );
}
