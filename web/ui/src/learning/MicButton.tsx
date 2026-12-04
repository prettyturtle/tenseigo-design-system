'use client';
import { motion as tokens } from '@tenseigo/design-tokens';
import { Mic, Square } from 'lucide-react';
import { useEffect, useRef, type ButtonHTMLAttributes, type KeyboardEvent, type PointerEvent, type Ref } from 'react';
import { Icon, type IconSize } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { usePress } from '../lib/usePress.ts';
import { useLearnText } from '../theme/UiTextProvider.tsx';

export type MicButtonSize = 'sm' | 'md' | 'lg';

export interface MicButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick' | 'aria-pressed'> {
  /** 듣는 중인지 (제어) */
  listening: boolean;
  onListeningChange: (listening: boolean) => void;
  /** 지금 소리 크기 0–1. 고리가 이 값에 맞춰 커진다 (부모가 마이크에서 읽어 넘긴다) */
  level?: number;
  /** 버튼 아래 안내 글자. 기본 "누르고 말하기" / "듣는 중" */
  hint?: string;
  listeningHint?: string;
  /** 지름 — sm 40 · md 56 · lg 72(기본). 고리 자리 · 아이콘 · 안내 글자 간격이 함께 바뀐다 */
  size?: MicButtonSize;
  /** 읽어 주는 이름. 기본 "말하기" */
  label?: string;
  ref?: Ref<HTMLButtonElement>;
}

/** 이보다 오래 누르고 있으면 "누르는 동안 녹음", 짧으면 "눌러서 켜고 다시 눌러 끄기" (motion.duration.slow 와 같은 400ms) */
const HOLD_MS = tokens.duration.slow;

// 고리 자리는 지름마다 micButton.ringRoom* = (지름 + 8) × (ringScale − 1) / 2. sm 은 지름이 44 보다 작아 누르는 영역만 넓힌다
const box: Record<MicButtonSize, { size: string; room: string; icon: IconSize; gap: string; hit?: string }> = {
  sm: { size: 'size-(--mic-button-size-sm)', room: 'p-(--mic-button-ring-room-sm)', icon: 'sm', gap: 'gap-2', hit: 'hit-area' },
  md: { size: 'size-(--mic-button-size-md)', room: 'p-(--mic-button-ring-room-md)', icon: 'md', gap: 'gap-2' },
  lg: { size: 'size-(--mic-button-size)', room: 'p-(--mic-button-ring-room)', icon: 'lg', gap: 'gap-3' },
};

/**
 * 말하기 녹음 버튼. 누르고 있는 동안 듣고, 떼면 멈춘다 (길게 누르기).
 * 길게 누르기가 어려운 사람을 위해 짧게 누르면 켜지고 다시 누르면 꺼진다 (대체 동작) — 키보드는 Space·Enter 로 같은 토글.
 * 듣는 동안 고리가 소리 크기(level)에 맞춰 커진다. 동작 줄이기에서는 크기 대신 고리 투명도가 바뀐다.
 */
export function MicButton({
  listening,
  onListeningChange,
  level = 0,
  hint: hintProp,
  listeningHint: listeningHintProp,
  size = 'lg',
  label: labelProp,
  disabled,
  className,
  onPointerDown,
  onKeyDown,
  onKeyUp,
  ref,
  ...rest
}: MicButtonProps) {
  const L = useLearnText();
  const hint = hintProp ?? L.micHint;
  const listeningHint = listeningHintProp ?? L.micListening;
  const label = labelProp ?? L.micLabel;
  const { pressProps } = usePress<HTMLButtonElement>({ disabled });
  const downAt = useRef(0);
  const startedByDown = useRef(false);
  const live = useRef(listening);
  live.current = listening;
  const set = useRef(onListeningChange);
  set.current = onListeningChange;

  const was = useRef(listening);
  useEffect(() => {
    if (listening && !was.current) haptic('selection');
    was.current = listening;
  }, [listening]);

  const v = Math.max(0, Math.min(1, level));
  const s = box[size];

  return (
    <div className={cn('inline-flex flex-col items-center', s.gap, className)}>
      {/* 고리는 transform 이라 자리를 차지하지 않는다 — 가장 커졌을 때만큼 둘레를 미리 비워 아래 안내 글자를 덮지 않게 한다 */}
      <div className={s.room}>
        <button
          ref={ref}
          type="button"
          aria-label={label}
          aria-pressed={listening}
          disabled={disabled}
          {...rest}
          {...pressProps}
          onPointerDown={(e: PointerEvent<HTMLButtonElement>) => {
            onPointerDown?.(e);
            pressProps.onPointerDown(e);
            if (disabled || e.button !== 0) return;
            downAt.current = performance.now();
            startedByDown.current = !live.current;
            if (!live.current) set.current(true);
            const up = () => {
              removeEventListener('pointerup', up, true);
              removeEventListener('pointercancel', up, true);
              const held = performance.now() - downAt.current;
              // 길게 눌렀으면 떼는 순간 끝. 짧게 눌렀으면 켠 채로 둔다 (토글). 켜진 채로 눌렀으면 끈다.
              if (!startedByDown.current || held >= HOLD_MS) set.current(false);
            };
            addEventListener('pointerup', up, true);
            addEventListener('pointercancel', up, true);
          }}
          onKeyDown={(e: KeyboardEvent<HTMLButtonElement>) => {
            onKeyDown?.(e);
            pressProps.onKeyDown(e);
            if (disabled || e.repeat || (e.key !== ' ' && e.key !== 'Enter')) return;
            e.preventDefault();
            set.current(!live.current);
          }}
          onKeyUp={(e: KeyboardEvent<HTMLButtonElement>) => {
            onKeyUp?.(e);
            pressProps.onKeyUp(e);
          }}
          className={cn(
            s.hit,
            'pressable disabled-state relative grid',
            s.size,
            'shrink-0 cursor-pointer touch-none place-items-center rounded-full select-none',
            'outline-offset-4 focus-visible:outline-2 focus-visible:outline-focus',
            'transition-[background-color,color] duration-fast ease-standard',
            listening ? 'bg-accent-strong text-on-accent' : 'bg-primary text-on-primary',
          )}
        >
          {/* 소리 크기 고리 — 1배(조용) ~ micButton.ringScale 배(가장 큼). transform 이라 이웃이 움직이지 않는다 */}
          <span
            aria-hidden
            className={cn(
              'pointer-events-none absolute -inset-1 rounded-full border-2 border-accent',
              'transition-[scale,opacity] spring-snappy reduced:scale-100!',
              listening ? 'opacity-100' : 'opacity-0',
            )}
            style={{
              scale: listening ? `calc(1 + (var(--mic-button-ring-scale) - 1) * ${v.toFixed(3)})` : '0.9',
            }}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute -inset-1 hidden rounded-full bg-accent reduced:block"
            style={{ opacity: listening ? 0.15 + v * 0.45 : 0 }}
          />
          <Icon icon={listening ? Square : Mic} size={s.icon} fill={listening ? 'currentColor' : 'none'} className="relative" />
        </button>
      </div>
      {/* 두 안내를 같은 칸에 겹쳐 두어 바뀌어도 폭·높이가 그대로다 */}
      <span aria-hidden className="grid text-center text-caption text-text-muted">
        <span className={cn('[grid-area:1/1]', listening && 'invisible')}>{hint}</span>
        <span className={cn('[grid-area:1/1] font-semibold text-accent-strong', !listening && 'invisible')}>{listeningHint}</span>
      </span>
    </div>
  );
}
