'use client';
import { useId, useState, type ReactNode } from 'react';
import { cn } from '../lib/cn.ts';
import { fill } from '../lib/uiText.ts';
import { HelpTip } from '../overlays/HelpTip.tsx';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { Checkbox } from './Checkbox.tsx';
import { choiceCardListClass } from './choiceCard.ts';
import { useControllable } from './hooks.ts';

export interface CheckboxGroupOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  /** variant="card": 그림 · 아이콘 칸 */
  media?: ReactNode;
  /** variant="card": 오른쪽 끝 칸 (가격 · 배지) */
  trailing?: ReactNode;
}

export interface CheckboxGroupProps {
  /** 묶음 이름 (질문) */
  label: string;
  hideLabel?: boolean;
  options: CheckboxGroupOption[];
  /** 고른 값들 (제어) — 보기 순서대로 */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  orientation?: 'vertical' | 'horizontal';
  /** 줄 사이 간격 — sm = space.1 (백오피스처럼 촘촘한 목록) · md = space.2. 없으면 띄우지 않는다(줄마다 누르는 높이가 이미 있다) */
  gap?: 'sm' | 'md';
  disabled?: boolean;
  /** 적어도 이만큼 — 한 번 고른 뒤 모자라면 오류 */
  min?: number;
  /** 많아야 이만큼 — 닿으면 안 고른 것을 끄고 안내한다 */
  max?: number;
  /** 오류로 보인다 (제출했는데 비었을 때 등). 문구는 help 로 */
  invalid?: boolean;
  /** 도움말·오류. 주면 min · max 기본 안내 대신 이것을 쓴다 */
  help?: ReactNode;
  name?: string;
  className?: string;
  /** 라벨 옆 "?" 도움말 — legend 안에 두어 묶음이 꺼져도 열 수 있다 */
  labelHelp?: ReactNode;
  /** card — 보기마다 카드 전체가 누르는 곳. 세로는 한 줄에 하나, 가로는 칸 격자에 그림을 위로. 카드 사이는 늘 space 2 (gap 무시) */
  variant?: 'default' | 'card';
}

/** 켜면 보기 순서 자리에 넣고, 끄면 뺀다 */
export function toggleInOrder(values: string[], value: string, on: boolean, order: string[]): string[] {
  const set = new Set(values);
  if (on) set.add(value);
  else set.delete(value);
  return [...order.filter((v) => set.has(v)), ...[...set].filter((v) => !order.includes(v))];
}
/** 예전 이름 — MultiSelect 의 toggleValue(개수 제한)와 이름이 겹쳐 toggleInOrder 로 바꿨다 */
export const toggleValue = toggleInOrder;

/** 고른 개수가 min · max 에 견줘 어떤가 — under(모자람) · full(꽉 참) · over(넘침) · null(괜찮음) */
export function checkboxGroupLimit(count: number, min: number | undefined, max: number | undefined): 'under' | 'full' | 'over' | null {
  if (max !== undefined && count > max) return 'over';
  if (min !== undefined && count < min) return 'under';
  if (max !== undefined && count === max) return 'full';
  return null;
}

/**
 * 여러 개 고르기 — 질문 하나에 체크 상자 여러 개 (RadioGroup 과 같은 fieldset + legend 모양).
 * max 에 닿으면 안 고른 상자를 꺼서 더 고를 수 없게 하고, min 은 한 번 고른 뒤에야 오류로 알린다.
 */
export function CheckboxGroup({ label, hideLabel, options, value: valueProp, defaultValue = [], onValueChange, orientation = 'vertical', gap, disabled, min, max, invalid: invalidProp, help: helpProp, name, className, labelHelp, variant = 'default' }: CheckboxGroupProps) {
  const card = variant === 'card';
  const t = useUiText();
  const auto = useId();
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const [touched, setTouched] = useState(false);
  const limit = checkboxGroupLimit(value.length, min, max);
  const limitError = limit === 'over' || (limit === 'under' && touched);
  const invalid = invalidProp || limitError;
  const autoHelp = limit === 'over' || limit === 'full' ? fill(t.checkboxGroupMax, { n: max! }) : limitError ? fill(t.checkboxGroupMin, { n: min! }) : undefined;
  const help = helpProp ?? autoHelp;
  const helpId = `${auto}-help`;
  const order = options.map((o) => o.value);

  return (
    <fieldset className={cn('min-w-0', className)} disabled={disabled} aria-describedby={help ? helpId : undefined}>
      <legend className={cn('mb-1 text-caption font-semibold text-text', hideLabel && 'sr-only')}>
        {label}
        {labelHelp && (
          <HelpTip label={fill(t.helpOf, { label })} className="ml-1">
            {labelHelp}
          </HelpTip>
        )}
      </legend>
      <div className={card ? choiceCardListClass(orientation === 'horizontal') : cn('flex', orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap gap-x-6', gap && (gap === 'sm' ? 'gap-y-1' : 'gap-y-2'))}>
        {options.map((o) => {
          const checked = value.includes(o.value);
          return (
            <Checkbox
              key={o.value}
              name={name}
              value={o.value}
              label={o.label}
              description={o.description}
              checked={checked}
              disabled={disabled || o.disabled || (limit === 'full' && !checked)}
              invalid={invalid}
              {...(card && { variant, media: o.media, trailing: o.trailing, cardLayout: orientation === 'horizontal' ? ('column' as const) : ('row' as const) })}
              onCheckedChange={(on) => {
                setTouched(true);
                setValue(toggleInOrder(value, o.value, on, order));
              }}
            />
          );
        })}
      </div>
      {/* 안내가 없어도 줄은 남겨 둔다 — 나중에 생긴 오류도 읽어 주도록 (aria-live) */}
      <p id={helpId} aria-live="polite" className={cn('mt-1 text-caption', invalid ? 'text-danger' : 'text-text-muted', !help && 'sr-only')}>
        {help}
      </p>
    </fieldset>
  );
}
