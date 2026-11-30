'use client';
import { useId, type ReactNode } from 'react';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { usePress } from '../lib/usePress.ts';
import { HelpTip } from '../overlays/HelpTip.tsx';
import { choiceCardClass, choiceCardListClass } from './choiceCard.ts';
import { useControllable } from './hooks.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface RadioProps {
  label: ReactNode;
  description?: ReactNode;
  value: string;
  name: string;
  checked: boolean;
  onSelect: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
  /** card — 카드 전체가 누르는 곳 (선택 카드). 기본은 줄 */
  variant?: 'default' | 'card';
  /** card: 그림 · 아이콘 칸 — row 면 원 옆, column 이면 카드 위 가득 */
  media?: ReactNode;
  /** card: 오른쪽 끝 칸 (가격 · 배지) */
  trailing?: ReactNode;
  /** card: row(기본) 는 한 줄, column 은 그림을 위에 두고 아래에 원 · 글자 */
  cardLayout?: 'row' | 'column';
}

/** 라디오 하나. 보통 RadioGroup 이 만든다. 켜지면 가운데 점이 snappy 스프링으로 커진다 */
export function Radio({ label, description, value, name, checked, onSelect, disabled, invalid, className, variant = 'default', media, trailing, cardLayout = 'row' }: RadioProps) {
  const id = useId();
  const { pressed, pressProps } = usePress<HTMLLabelElement>({ disabled });
  const { 'data-pressed': _p, ...press } = pressProps;
  const card = variant === 'card';
  const column = card && cardLayout === 'column';
  const input = (
    <input
        id={id}
        type="radio"
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        aria-describedby={description ? `${id}-desc` : undefined}
        onChange={() => onSelect(value)}
        className="peer sr-only"
      />
  );
  const circle = (
      <span
        aria-hidden
        data-pressed={pressed && !card ? '' : undefined}
        className={cn(
          'pressable mt-[calc((var(--type-body-line-height)-var(--radio-size))/2)] grid size-(--radio-size) shrink-0 place-items-center rounded-full bg-surface inset-ring-2 [--press-scale:var(--motion-press-scale-icon)]',
          !card && 'outline-offset-2 peer-focus-visible:outline-2 peer-focus-visible:outline-focus',
          checked ? 'inset-ring-accent-strong' : invalid ? 'inset-ring-danger' : 'inset-ring-border-input',
        )}
      >
        <span className={cn('size-[45%] rounded-full bg-accent-strong transition-[scale,opacity] spring-snappy', checked ? 'scale-100 opacity-100' : 'scale-0 opacity-0')} />
      </span>
  );
  const text = (
      <span className={cn('flex min-w-0 flex-col', card && 'flex-1')}>
        <span className={cn('text-body', card && checked ? 'font-semibold text-accent-strong' : 'text-text')}>{label}</span>
        {description && (
          <span id={`${id}-desc`} className="text-caption text-text-muted">
            {description}
          </span>
        )}
      </span>
  );
  if (card) {
    // 카드 전체가 눌린다 — 원 대신 카드가 줄어든다
    return (
      <label htmlFor={id} {...pressProps} className={cn(choiceCardClass({ checked, invalid, disabled, column }), className)}>
        {input}
        {column && media && <span className="block w-full overflow-hidden rounded-md">{media}</span>}
        <span className="flex min-w-0 flex-1 items-start gap-3 self-stretch">
          {circle}
          {!column && media && <span className="shrink-0">{media}</span>}
          {text}
          {trailing && <span className="ml-auto shrink-0 text-body text-text">{trailing}</span>}
        </span>
      </label>
    );
  }
  return (
    <label htmlFor={id} {...press} className={cn('flex min-h-(--size-touch) items-start gap-3 py-2 select-none', disabled ? 'cursor-not-allowed opacity-(--state-disabled)' : 'cursor-pointer', className)}>
      {input}
      {circle}
      {text}
    </label>
  );
}

export interface RadioGroupOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  /** variant="card": 그림 · 아이콘 칸 */
  media?: ReactNode;
  /** variant="card": 오른쪽 끝 칸 (가격 · 배지) */
  trailing?: ReactNode;
}

export interface RadioGroupProps {
  label: string;
  hideLabel?: boolean;
  options: RadioGroupOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: 'vertical' | 'horizontal';
  disabled?: boolean;
  /** 꼭 골라야 하는데 안 골랐을 때 — 오류 문구는 help 로 */
  invalid?: boolean;
  help?: ReactNode;
  name?: string;
  className?: string;
  /** 라벨 옆 "?" 도움말 — legend 안에 두어 묶음이 꺼져도 열 수 있다 */
  labelHelp?: ReactNode;
  /** card — 보기마다 카드 전체가 누르는 곳 (배송 방법 · 요금제 · 테마). 세로는 한 줄에 하나, 가로는 칸 격자에 그림을 위로 */
  variant?: 'default' | 'card';
}

/** 하나만 고르기. 화살표 키로 옮기면 바로 골라진다 (브라우저 기본 라디오 동작) */
export function RadioGroup({ label, hideLabel, options, value: valueProp, defaultValue = '', onValueChange, orientation = 'vertical', disabled, invalid, help, name, className, labelHelp, variant = 'default' }: RadioGroupProps) {
  const card = variant === 'card';
  const t = useUiText();
  const auto = useId();
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  return (
    <fieldset role="radiogroup" className={cn('min-w-0', className)} disabled={disabled} aria-describedby={help ? `${auto}-help` : undefined} aria-invalid={invalid || undefined}>
      <legend className={cn('mb-1 text-caption font-semibold text-text', hideLabel && 'sr-only')}>
        {label}
        {labelHelp && (
          <HelpTip label={fill(t.helpOf, { label })} className="ml-1">
            {labelHelp}
          </HelpTip>
        )}
      </legend>
      <div className={card ? choiceCardListClass(orientation === 'horizontal') : cn('flex', orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap gap-x-6')}>
        {options.map((o) => (
          <Radio
            key={o.value}
            name={name ?? auto}
            value={o.value}
            label={o.label}
            description={o.description}
            checked={value === o.value}
            disabled={disabled || o.disabled}
            invalid={invalid}
            {...(card && { variant, media: o.media, trailing: o.trailing, cardLayout: orientation === 'horizontal' ? ('column' as const) : ('row' as const) })}
            onSelect={(v) => {
              haptic('selection');
              setValue(v);
            }}
          />
        ))}
      </div>
      {help && (
        <p id={`${auto}-help`} aria-live="polite" className={cn('mt-1 text-caption', invalid ? 'text-danger' : 'text-text-muted')}>
          {help}
        </p>
      )}
    </fieldset>
  );
}
