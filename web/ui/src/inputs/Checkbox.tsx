'use client';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { usePress } from '../lib/usePress.ts';
import { choiceCardClass } from './choiceCard.ts';
import { useControllable } from './hooks.ts';

export interface CheckboxProps {
  label: ReactNode;
  /** 라벨 아래 한 줄 설명 */
  description?: ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** 일부만 골랐을 때 (― 표시). 누르면 켜짐이 된다 */
  indeterminate?: boolean;
  disabled?: boolean;
  /** 꼭 골라야 하는데 안 골랐을 때 */
  invalid?: boolean;
  name?: string;
  value?: string;
  id?: string;
  className?: string;
  /** card — 카드 전체가 누르는 곳 (선택 카드). 기본은 줄 */
  variant?: 'default' | 'card';
  /** card: 그림 · 아이콘 칸 — row 면 상자 옆, column 이면 카드 위 가득 */
  media?: ReactNode;
  /** card: 오른쪽 끝 칸 (가격 · 배지) */
  trailing?: ReactNode;
  /** card: row(기본) 는 한 줄, column 은 그림을 위에 두고 아래에 상자 · 글자 */
  cardLayout?: 'row' | 'column';
}

/**
 * 체크 상자. 라벨까지 줄 전체가 누르는 곳이고(높이 44 이상), 켜지면 체크가 한 획으로 그어진다.
 * 상자는 color.borderInput 테두리(바탕과 3:1), 켜지면 accentStrong 으로 채운다.
 */
export function Checkbox({ label, description, checked: checkedProp, defaultChecked = false, onCheckedChange, indeterminate = false, disabled, invalid, name, value, id, className, variant = 'default', media, trailing, cardLayout = 'row' }: CheckboxProps) {
  const auto = useId();
  const inputId = id ?? auto;
  const descId = `${auto}-desc`;
  const [checked, setChecked] = useControllable(checkedProp, defaultChecked, onCheckedChange);
  const input = useRef<HTMLInputElement>(null);
  const { pressed, pressProps } = usePress<HTMLLabelElement>({ disabled });
  // 브라우저는 누를 때 DOM 의 indeterminate 를 지운다 — 속성이 그대로여도 그릴 때마다 다시 건다
  useEffect(() => {
    if (input.current) input.current.indeterminate = indeterminate;
  });
  const on = checked || indeterminate;
  const { 'data-pressed': _p, ...press } = pressProps;
  const card = variant === 'card';
  const column = card && cardLayout === 'column';

  const control = (
      <input
        ref={input}
        id={inputId}
        type="checkbox"
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        aria-describedby={description ? descId : undefined}
        onChange={(e) => {
          haptic('selection');
          // 일부만 고른 상태에서 누르면 켜짐 (켜져 있어도 끄지 않는다). 부모가 같은 값으로 두면 다시 그리지 않으므로 여기서도 되건다
          if (indeterminate) e.currentTarget.indeterminate = true;
          setChecked(indeterminate ? true : e.target.checked);
        }}
        className="peer sr-only"
      />
  );
  const box = (
      <span
        aria-hidden
        data-pressed={pressed && !card ? '' : undefined}
        className={cn(
          'pressable relative mt-[calc((var(--type-body-line-height)-var(--checkbox-size))/2)] grid size-(--checkbox-size) shrink-0 place-items-center rounded-(--checkbox-radius) [--press-scale:var(--motion-press-scale-icon)]',
          !card && 'outline-offset-2 peer-focus-visible:outline-2 peer-focus-visible:outline-focus',
          on ? 'bg-accent-strong text-on-accent' : cn('bg-surface inset-ring-2', invalid ? 'inset-ring-danger' : 'inset-ring-border-input'),
        )}
      >
        <svg viewBox="0 0 24 24" className="size-[75%]" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
          {indeterminate ? (
            <path d="M6 12h12" pathLength={1} className="[stroke-dasharray:1] [stroke-dashoffset:0]" />
          ) : (
            <path
              d="M5 12.5l4.5 4.5L19 7.5"
              pathLength={1}
              className={cn('[stroke-dasharray:1] transition-[stroke-dashoffset,opacity] duration-fast ease-standard', checked ? 'opacity-100 [stroke-dashoffset:0]' : 'opacity-0 [stroke-dashoffset:1]')}
            />
          )}
        </svg>
      </span>
  );
  const text = (
      <span className={cn('flex min-w-0 flex-col', card && 'flex-1')}>
        <span className={cn('text-body', card && on ? 'font-semibold text-accent-strong' : 'text-text')}>{label}</span>
        {description && (
          <span id={descId} className="text-caption text-text-muted">
            {description}
          </span>
        )}
      </span>
  );
  if (card) {
    // 카드 전체가 눌린다 — 상자 대신 카드가 줄어든다
    return (
      <label htmlFor={inputId} {...pressProps} className={cn(choiceCardClass({ checked: on, invalid, disabled, column }), className)}>
        {control}
        {column && media && <span className="block w-full overflow-hidden rounded-md">{media}</span>}
        <span className="flex min-w-0 flex-1 items-start gap-3 self-stretch">
          {box}
          {!column && media && <span className="shrink-0">{media}</span>}
          {text}
          {trailing && <span className="ml-auto shrink-0 text-body text-text">{trailing}</span>}
        </span>
      </label>
    );
  }

  return (
    <label htmlFor={inputId} {...press} className={cn('flex min-h-(--size-touch) items-start gap-3 py-2 select-none', disabled ? 'cursor-not-allowed opacity-(--state-disabled)' : 'cursor-pointer', className)}>
      {control}
      {box}
      {text}
    </label>
  );
}
