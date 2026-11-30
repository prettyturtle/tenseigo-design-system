'use client';
import { useId, type ReactNode } from 'react';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { usePress } from '../lib/usePress.ts';
import { HelpTip } from '../overlays/HelpTip.tsx';
import { useControllable } from './hooks.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface SwitchProps {
  /** 읽어 주는 이름이자 왼쪽 글자 */
  label: string;
  /** 라벨을 눈에서만 숨긴다 */
  hideLabel?: boolean;
  description?: ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  /** 줄 전체 너비로 — 라벨 왼쪽, 스위치 오른쪽 (설정 목록) */
  block?: boolean;
  name?: string;
  className?: string;
  /** 라벨 옆 "?" 도움말 (이 값이 어디에 쓰이는지 + 예시 한 줄) */
  labelHelp?: ReactNode;
}

/**
 * 켜고 끄기 (설정). 누르는 동안 손잡이가 옆으로 늘어나고, 놓으면 snappy 스프링으로 미끄러진다.
 * 손잡이는 color.knob(라이트 흰색 · 다크 먹색), 꺼진 길은 color.borderInput(바탕과 3:1), 켜진 길은 accentStrong.
 */
export function Switch({ label, hideLabel, description, checked: checkedProp, defaultChecked = false, onCheckedChange, disabled, block, name, className, labelHelp }: SwitchProps) {
  const t = useUiText();
  const id = useId();
  const [checked, setChecked] = useControllable(checkedProp, defaultChecked, onCheckedChange);
  const { pressProps } = usePress<HTMLButtonElement>({ disabled });
  return (
    <div className={cn('flex min-h-(--size-touch) items-center gap-3', block ? 'w-full justify-between py-2' : 'inline-flex', disabled && 'opacity-(--state-disabled)', className)}>
      <span className={cn('flex min-w-0 flex-col', block && 'flex-1', hideLabel && 'sr-only')}>
        {labelHelp ? (
          // "?" 는 label 밖에 둔다 — label 안의 단추를 누르면 스위치가 바뀌지 않게
          <span className="flex items-center gap-1">
            <label htmlFor={id} className={cn('text-body text-text', disabled ? 'cursor-not-allowed' : 'cursor-pointer')}>
              {label}
            </label>
            <HelpTip label={fill(t.helpOf, { label })}>{labelHelp}</HelpTip>
          </span>
        ) : (
          <label htmlFor={id} className={cn('text-body text-text', disabled ? 'cursor-not-allowed' : 'cursor-pointer')}>
            {label}
          </label>
        )}
        {description && (
          <span id={`${id}-desc`} className="text-caption text-text-muted">
            {description}
          </span>
        )}
      </span>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={description ? `${id}-desc` : undefined}
        disabled={disabled}
        onClick={() => {
          haptic('selection');
          setChecked(!checked);
        }}
        {...pressProps}
        className={cn(
          'hit-area relative h-(--switch-height) w-(--switch-width) shrink-0 cursor-pointer rounded-full transition-colors duration-base ease-standard disabled:cursor-not-allowed',
          'outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus',
          checked ? 'bg-accent-strong' : 'bg-border-input',
          // 손잡이: 누르는 동안 --thumb 가 늘어나고, 켜짐이면 오른쪽 끝에서 왼쪽으로 늘어난다
          '[--thumb:var(--switch-thumb)] data-pressed:[--thumb:var(--switch-thumb-pressed)]',
          'after:absolute after:top-[calc((var(--switch-height)-var(--switch-thumb))/2)] after:left-[calc((var(--switch-height)-var(--switch-thumb))/2)] after:h-(--switch-thumb) after:w-(--thumb) after:rounded-full after:bg-knob after:shadow-2',
          'after:transition-[translate,width] after:spring-snappy',
          checked && 'after:translate-x-[calc(var(--switch-width)-var(--thumb)-var(--switch-height)+var(--switch-thumb))]',
        )}
      />
      {name && <input type="hidden" name={name} value={checked ? 'on' : 'off'} />}
    </div>
  );
}
