'use client';
import { Check } from 'lucide-react';
import { useEffect, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { Icon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { usePress } from '../lib/usePress.ts';
import { HelpTip } from '../overlays/HelpTip.tsx';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface StepItem {
  id: string;
  label: string;
  /** 라벨 아래 한 줄 */
  description?: string;
  /** 라벨 옆 "?" 를 누르면 열리는 단계 설명 (무엇을 하는지 · 넘어가는 조건 · 누가) */
  help?: ReactNode;
}

export interface StepsProps extends HTMLAttributes<HTMLOListElement> {
  steps: StepItem[];
  /** 지금 단계 (0부터). steps.length 면 모두 끝냄 — 상태는 부모가 가진다 */
  current: number;
  orientation?: 'horizontal' | 'vertical';
  /** 주면 끝낸 단계를 눌러 돌아갈 수 있다 */
  onStepPress?: (index: number) => void;
  /** 읽어 주는 이름 */
  label?: string;
}

type Status = 'complete' | 'current' | 'upcoming';

function Marker({ index, status, label, onPress }: { index: number; status: Status; label: string; onPress?: () => void }) {
  const { pressProps } = usePress<HTMLButtonElement>();
  const t = useUiText();
  const cls = cn(
    'relative z-10 grid size-(--steps-marker) shrink-0 place-items-center rounded-full text-label tabular-nums select-none',
    status === 'complete' && 'bg-accent-strong text-on-accent',
    status === 'current' && 'bg-surface text-accent-strong shadow-[inset_0_0_0_2px_var(--color-accent-strong)]',
    status === 'upcoming' && 'bg-surface-2 text-text-muted',
  );
  const inner = (
    <>
      {/* 숫자와 체크를 한 칸에 겹쳐 두고 바꾼다 — 끝낸 순간 체크가 bouncy 로 톡 */}
      <span aria-hidden className={cn('[grid-area:1/1] transition-opacity duration-fast ease-standard', status === 'complete' && 'opacity-0')}>
        {index + 1}
      </span>
      <span aria-hidden className={cn('grid [grid-area:1/1] transition-[opacity,scale] spring-bouncy', status === 'complete' ? 'scale-100 opacity-100' : 'scale-50 opacity-0')}>
        <Icon icon={Check} size={16} />
      </span>
    </>
  );
  if (status === 'complete' && onPress) {
    return (
      <button
        type="button"
        aria-label={fill(t.stepBack, { n: index + 1, label })}
        onClick={onPress}
        {...pressProps}
        className={cn(cls, 'hit-area pressable cursor-pointer outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus')}
      >
        {inner}
      </button>
    );
  }
  return <span className={cls}>{inner}</span>;
}

/** 여러 단계로 된 일의 진행 (가입 · 레벨 테스트). 단계 사이 선이 gentle 스프링으로 차오른다. */
export function Steps({ steps, current, orientation = 'horizontal', onStepPress, label: labelProp, className, ...rest }: StepsProps) {
  const t = useUiText();
  const label = labelProp ?? t.steps;
  const vertical = orientation === 'vertical';
  const was = useRef(current);
  useEffect(() => {
    if (current > was.current) haptic('success');
    was.current = current;
  }, [current]);
  return (
    <ol aria-label={label} className={cn(vertical ? 'flex flex-col' : 'flex items-start', className)} {...rest}>
      {steps.map((step, i) => {
        const status: Status = i < current ? 'complete' : i === current ? 'current' : 'upcoming';
        const lastStep = i === steps.length - 1;
        const connector = !lastStep && (
          <span
            aria-hidden
            className={cn('absolute overflow-hidden rounded-full bg-border', vertical
                ? 'top-[calc(var(--steps-marker)+--spacing(1))] bottom-1 left-[calc((var(--steps-marker)-var(--steps-line))/2)] w-(--steps-line)'
                : 'top-[calc((var(--steps-marker)-var(--steps-line))/2)] right-[calc(-50%+var(--steps-marker)/2+--spacing(1))] left-[calc(50%+var(--steps-marker)/2+--spacing(1))] h-(--steps-line)')}
          >
            <span
              className={cn(
                'absolute inset-0 bg-accent-strong transition-[scale] spring-gentle',
                vertical ? 'origin-top' : 'origin-left',
                i < current ? 'scale-100' : vertical ? 'scale-y-0' : 'scale-x-0',
              )}
            />
          </span>
        );
        const text = (
          <span className={cn('min-w-0', vertical ? 'pt-1 pb-6' : 'mt-2 px-1 text-center')}>
            <span className={cn('block text-label', status === 'upcoming' ? 'text-text-muted' : 'text-text')}>
              {step.label}
              {step.help && (
                <HelpTip label={fill(t.stepHelp, { label: step.label })} className="ml-1">
                  {step.help}
                </HelpTip>
              )}
            </span>
            {step.description && <span className="mt-1 block text-caption text-text-muted">{step.description}</span>}
            {status !== 'upcoming' && <span className="sr-only">{status === 'complete' ? t.stepDone : t.stepCurrent}</span>}
          </span>
        );
        return (
          <li
            key={step.id}
            aria-current={status === 'current' ? 'step' : undefined}
            className={cn('relative min-w-0', vertical ? 'flex gap-3' : 'flex flex-1 flex-col items-center')}
          >
            {connector}
            <Marker index={i} status={status} label={step.label} onPress={onStepPress && (() => onStepPress(i))} />
            {text}
          </li>
        );
      })}
    </ol>
  );
}
