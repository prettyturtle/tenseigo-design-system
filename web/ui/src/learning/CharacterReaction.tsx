'use client';
import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import { cn } from '../lib/cn.ts';
import { PresenceReset, useMotionTokens } from '../lib/motion.ts';

/** 인물 반응 — 기본 · 기쁨 · 걱정 · 생각 · 놀람 */
export type ReactionState = 'idle' | 'happy' | 'worried' | 'thinking' | 'surprised';

export interface CharacterReactionProps {
  state: ReactionState;
  /** 상태마다 그림(img · 캐릭터 그림 요소). 없는 상태는 idle 그림을 쓴다 */
  art: Partial<Record<ReactionState, ReactNode>> & { idle: ReactNode };
  /** 읽어 주는 이름(예: "하루, 기뻐요"). 없으면 꾸밈으로 숨긴다 — 같은 뜻의 글이 옆에 있을 때 */
  label?: string;
  className?: string;
}

/**
 * 인물 반응 틀 — 넘겨받은 상태별 그림 중 지금 상태의 것을 보여 주고, 바뀔 때 겹쳐서 스르륵 바꾼다(base · standard).
 * 동작 줄이기에서는 바로 바뀐다. 소리도 글도 스스로 내지 않는다. 크기는 부모(또는 className)가 정한다
 */
export function CharacterReaction({ state, art, label, className }: CharacterReactionProps) {
  const m = useMotionTokens();
  const shown = art[state] != null ? state : 'idle';
  const fade = m.reduced ? { duration: 0 } : { duration: m.duration('base'), ease: m.ease('standard') };
  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn('relative grid aspect-square overflow-hidden rounded-xl bg-surface-2', className)}
    >
      <AnimatePresence initial={false}>
        <motion.span
          key={shown}
          aria-hidden
          className="col-start-1 row-start-1 grid place-items-center [&>img]:size-full [&>img]:object-contain"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={fade}
        >
          <PresenceReset deferred>{art[shown]}</PresenceReset>
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
