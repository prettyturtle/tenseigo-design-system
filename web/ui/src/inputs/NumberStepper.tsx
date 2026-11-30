'use client';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useId, type KeyboardEvent, type ReactNode } from 'react';
import { Spinner } from '../feedback/Spinner.tsx';
import { haptic } from '../lib/haptics.ts';
import { clamp, decimals } from '../lib/number.ts';
import { useControllable } from './hooks.ts';
import { FieldAccessory, FieldFrame, fieldBoxClass, type FieldStatus } from './TextField.tsx';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface NumberStepperProps {
  label: string;
  hideLabel?: boolean;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** 값 뒤에 붙는 단위 (분, 개) */
  unit?: string;
  help?: ReactNode;
  /** 도움말 줄 자리를 늘 잡아 둘지 (기본 true — 들썩임 0). false 면 도움말이 없을 때 자리를 잡지 않는다 */
  reserveHelp?: boolean;
  status?: FieldStatus;
  disabled?: boolean;
  name?: string;
  className?: string;
  /** 라벨 옆 "?" 도움말 (HelpTip) — 특징적인 칸에만 */
  labelHelp?: ReactNode;
  /** 주면 가장 작을 때 − 자리에 삭제 단추가 온다 (장바구니 줄). 키보드는 값에서 Delete */
  onRemove?: () => void;
  /** 삭제 단추의 읽어 주는 이름 — 기본 「삭제」(묶음 이름은 label 로 이미 읽는다) */
  removeLabel?: string;
  /** 바꾼 수를 저장하는 중 — 값 자리에 기다림 표시, 단추와 키보드는 잠근다 */
  loading?: boolean;
}

/**
 * 수 고르기 (− 값 +). 폭이 고정이라 9 → 10 처럼 자릿수가 바뀌어도 옆이 밀리지 않는다.
 * 키보드는 가운데 값에서 ↑↓(한 칸) · PageUp/PageDown(열 칸) · Home/End(처음·끝).
 * 길게 눌러 계속 바꾸기는 하지 않는다 — 큰 폭은 키보드나 직접 입력하는 TextField 로.
 */
export function NumberStepper({ label, hideLabel, value: valueProp, defaultValue = 0, onValueChange, min = 0, max = 99, step = 1, unit, help, reserveHelp, status = 'default', disabled, name, className, labelHelp, onRemove, removeLabel, loading }: NumberStepperProps) {
  const t = useUiText();
  const auto = useId();
  const labelId = `${auto}-label`;
  const helpId = `${auto}-help`;
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const places = decimals(step);
  const set = (v: number) => {
    const next = clamp(Number(v.toFixed(places)), min, max);
    if (next !== value) haptic('selection');
    setValue(next);
  };
  const text = `${value.toFixed(places)}${unit ?? ''}`;

  const locked = !!disabled || !!loading;
  const removable = !!onRemove && value <= min;

  const onKeyDown = (e: KeyboardEvent<HTMLSpanElement>) => {
    if (loading) return;
    if (e.key === 'Delete' && onRemove) {
      e.preventDefault();
      onRemove();
      return;
    }
    const map: Record<string, number> = { ArrowUp: value + step, ArrowRight: value + step, ArrowDown: value - step, ArrowLeft: value - step, PageUp: value + step * 10, PageDown: value - step * 10, Home: min, End: max };
    if (e.key in map) {
      e.preventDefault();
      set(map[e.key]!);
    }
  };

  return (
    <FieldFrame labelHelp={labelHelp} label={label} hideLabel={hideLabel} labelId={labelId} helpId={helpId} help={help} reserveHelp={reserveHelp} status={status} disabled={disabled} group className={className}>
      <div className={fieldBoxClass({ status, disabled, width: 'w-(--stepper-width)', inner: 'justify-between px-2' })}>
        {removable ? (
          <FieldAccessory tone="text" tabIndex={-1} label={removeLabel ?? t.delete} icon={Trash2} disabled={locked} onPress={onRemove} />
        ) : (
          <FieldAccessory tone="text" tabIndex={-1} label={fill(t.decrease, { label })} icon={Minus} disabled={locked || value <= min} onPress={() => set(value - step)} />
        )}
        <span
          role="spinbutton"
          tabIndex={disabled ? -1 : 0}
          aria-labelledby={labelId}
          aria-describedby={helpId}
          aria-valuenow={value}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuetext={text}
          aria-disabled={disabled || undefined}
          aria-busy={loading || undefined}
          aria-invalid={status === 'error' || undefined}
          onKeyDown={onKeyDown}
          className="min-w-0 flex-1 truncate text-center text-body font-semibold tabular-nums outline-none"
        >
          {loading ? (
            <Spinner size="sm" className="align-middle" />
          ) : (
            <>
              {value.toFixed(places)}
              {unit && <span className="ml-1 text-label font-normal text-text-muted">{unit}</span>}
            </>
          )}
        </span>
        <FieldAccessory tone="text" tabIndex={-1} label={fill(t.increase, { label })} icon={Plus} disabled={locked || value >= max} onPress={() => set(value + step)} />
      </div>
      {name && <input type="hidden" name={name} value={value} />}
    </FieldFrame>
  );
}
