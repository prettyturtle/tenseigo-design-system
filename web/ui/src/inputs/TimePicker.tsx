'use client';
import { Clock } from 'lucide-react';
import { useEffect, useId, type ReactNode } from 'react';
import { Button } from '../actions/Button.tsx';
import { cn } from '../lib/cn.ts';
import { pad2 as pad } from '../lib/dates.ts';
import { fill, type UiText } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { anchoredPanelClass, useControllable, useFieldPopover } from './hooks.ts';
import { FieldFrame, FieldTrigger, type FieldStatus } from './TextField.tsx';
import { WheelPicker, type WheelColumn } from './WheelPicker.tsx';

export type HourCycle = 12 | 24;

/** 'HH:mm' (00:00 ~ 23:59) 만 받는다. 시간대와 무관한 하루 안의 시각이다 */
export function parseTime(s: string | undefined): { h: number; m: number } | undefined {
  const x = s ? /^([01]\d|2[0-3]):([0-5]\d)$/.exec(s) : null;
  return x ? { h: Number(x[1]), m: Number(x[2]) } : undefined;
}

/** 시각을 사전의 틀로 — 12시간은 "오전 7:30", 24시간은 "07:30". Intl 을 쓰지 않아 서버·브라우저가 같은 글자를 그린다 */
export function formatTimeLabel(value: string, t: UiText, hourCycle: HourCycle = 12): string {
  const p = parseTime(value);
  if (!p) return '';
  if (hourCycle === 24) return `${pad(p.h)}:${pad(p.m)}`;
  return fill(t.time12, { ampm: p.h < 12 ? t.am : t.pm, h: p.h % 12 || 12, mm: pad(p.m) });
}

/** 'HH:mm' → 바퀴 열 값. 12시간은 [am|pm, 시(1~12), 분], 24시간은 [시, 분]. 분 간격에 맞지 않는 분은 아래 칸으로 */
export function timeToWheel(value: string, hourCycle: HourCycle, minuteStep: number): string[] {
  const { h, m } = parseTime(value) ?? { h: 0, m: 0 };
  const mm = String(Math.floor(m / minuteStep) * minuteStep);
  return hourCycle === 24 ? [String(h), mm] : [h < 12 ? 'am' : 'pm', String(h % 12 || 12), mm];
}

/** 바퀴 열 값 → 'HH:mm' */
export function timeFromWheel(v: string[], hourCycle: HourCycle): string {
  if (hourCycle === 24) return `${pad(Number(v[0]) || 0)}:${pad(Number(v[1]) || 0)}`;
  const h = (Number(v[1]) || 0) % 12 + (v[0] === 'pm' ? 12 : 0);
  return `${pad(h)}:${pad(Number(v[2]) || 0)}`;
}

function wheelColumns(t: UiText, hourCycle: HourCycle, minuteStep: number): WheelColumn[] {
  const minutes = { id: 'minute', label: t.minuteColumn, options: Array.from({ length: Math.ceil(60 / minuteStep) }, (_, i) => ({ value: String(i * minuteStep), label: pad(i * minuteStep) })) };
  if (hourCycle === 24) return [{ id: 'hour', label: t.hourColumn, options: Array.from({ length: 24 }, (_, h) => ({ value: String(h), label: pad(h) })) }, minutes];
  return [
    { id: 'meridiem', label: t.meridiemColumn, options: [{ value: 'am', label: t.am }, { value: 'pm', label: t.pm }] },
    // 12 부터 — 자정(오전 12시)에서 시작해 시간 순서대로 내려간다
    { id: 'hour', label: t.hourColumn, options: [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((h) => ({ value: String(h), label: String(h) })) },
    minutes,
  ];
}

export interface TimePickerProps {
  label: string;
  /** 칸(버튼)의 id — 오류 요약의 링크 · 바깥 <label for> 가 가리킨다. 없으면 자동 */
  id?: string;
  /** 'HH:mm' (24시간 글자). 비어 있으면 안 고른 것 */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 12: 오전·오후 · 시 · 분 (기본) · 24: 시 · 분 */
  hourCycle?: HourCycle;
  /** 분 간격 (5 면 00 · 05 · 10 …). 기본 1 */
  minuteStep?: number;
  placeholder?: string;
  help?: ReactNode;
  /** 도움말 줄 자리를 늘 잡아 둘지 (기본 true — 들썩임 0) */
  reserveHelp?: boolean;
  status?: FieldStatus;
  hideLabel?: boolean;
  disabled?: boolean;
  focusVisual?: boolean;
  name?: string;
  className?: string;
}

/**
 * 시각 고르기 (매일 학습 알림 시간 등) — 입력칸 모양의 버튼을 누르면 칸에 붙어 바퀴(WheelPicker)가 열린다. DatePicker 와 같은 겹침이라
 * 휴대폰·넓은 화면 모두 같은 모양이다. 바퀴를 굴리면 바로 값이 바뀌고, 「확인」 · 바깥 누름 · Esc 로 닫는다.
 */
export function TimePicker({
  label,
  id,
  value: valueProp,
  defaultValue = '',
  onValueChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  hourCycle = 12,
  minuteStep = 1,
  placeholder: placeholderProp,
  help,
  reserveHelp,
  status = 'default',
  hideLabel,
  disabled,
  focusVisual,
  name,
  className,
}: TimePickerProps) {
  const t = useUiText();
  const placeholder = placeholderProp ?? t.timePlaceholder;
  const auto = useId();
  const labelId = `${auto}-label`;
  const helpId = `${auto}-help`;
  const valueId = `${auto}-value`;
  const panelId = `${auto}-panel`;
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
  const { mounted, trigger, panel, placement, close, panelProps } = useFieldPopover(open, setOpen, 320);
  useEffect(() => {
    if (open) panel.current?.querySelector<HTMLElement>('[role="spinbutton"]')?.focus({ preventScroll: true });
  }, [open]);

  const shown = parseTime(value) ? value : '';
  const wheel = timeToWheel(shown, hourCycle, minuteStep);

  return (
    <FieldFrame label={label} hideLabel={hideLabel} labelId={labelId} helpId={helpId} help={help} reserveHelp={reserveHelp} status={status} disabled={disabled} className={className}>
      <FieldTrigger
        ref={trigger}
        id={id}
        open={open}
        panelId={panelId}
        labelId={labelId}
        valueId={valueId}
        helpId={helpId}
        status={status}
        disabled={disabled}
        focusVisual={focusVisual}
        empty={!shown}
        icon={Clock}
        valueClassName="tabular-nums"
        onClick={() => (open ? close() : setOpen(true))}
        onOpen={() => setOpen(true)}
      >
        {shown ? formatTimeLabel(shown, t, hourCycle) : placeholder}
      </FieldTrigger>
      {name && <input type="hidden" name={name} value={shown} />}
      {mounted && (
        <div {...panelProps} id={panelId} role="dialog" aria-label={fill(t.timePickerOf, { label })} className={cn(anchoredPanelClass(open, placement), 'overflow-y-auto overscroll-contain rounded-lg p-3')}>
          <WheelPicker label={label} columns={wheelColumns(t, hourCycle, minuteStep)} value={wheel} onValueChange={(v) => setValue(timeFromWheel(v, hourCycle))} />
          <div className="mt-3 flex justify-end">
            <Button
              size="sm"
              tabIndex={open ? 0 : -1}
              onClick={() => {
                // 바퀴를 건드리지 않고 확인하면 보이던 시각으로 정한다
                if (!shown) setValue(timeFromWheel(wheel, hourCycle));
                close();
              }}
            >
              {t.ok}
            </Button>
          </div>
        </div>
      )}
    </FieldFrame>
  );
}
