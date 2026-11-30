'use client';
import { CalendarRange } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Button } from '../actions/Button.tsx';
import { Icon } from '../icons/Icon.tsx';
import { CalendarMonth, calendarMove } from '../inputs/Calendar.tsx';
import { fieldBoxClass } from '../inputs/TextField.tsx';
import { cn } from '../lib/cn.ts';
import { addDays, addMonths, localDay, nextRange, parseLocalDay, type DateRange } from '../lib/dates.ts';
import { usePress } from '../lib/usePress.ts';
import { Popover, type PopoverTriggerProps } from '../overlays/Popover.tsx';
import { useHydrated } from '../lib/useHydrated.ts';
import { fill, UI_TEXT, type UiText } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export type { DateRange };

export interface DateRangePreset {
  label: string;
  /** 오늘(YYYY-MM-DD)을 받아 기간을 돌려준다 */
  range: (today: string) => DateRange;
}

export interface DateRangePickerProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
  /** 읽어 주는 이름 */
  label?: string;
  placeholder?: string;
  /** 왼쪽 빠른 선택. 기본: 오늘 · 최근 7일 · 최근 30일 · 이번 달 */
  presets?: DateRangePreset[];
  /** 오늘 (YYYY-MM-DD). 서버에서 그리는 앱은 넘긴다. 주지 않으면 하이드레이션 뒤 기기 날짜(그 전에는 오늘 표시 없음) */
  today?: string;
  className?: string;
}

const localToday = () => localDay(new Date());

const presetsOf = (text: UiText): DateRangePreset[] => [
  { label: text.today, range: (t) => ({ start: t, end: t }) },
  { label: text.rangeLast7, range: (t) => ({ start: addDays(t, -6), end: t }) },
  { label: text.rangeLast30, range: (t) => ({ start: addDays(t, -29), end: t }) },
  { label: text.rangeThisMonth, range: (t) => ({ start: `${t.slice(0, 8)}01`, end: t }) },
];

/** 한국어 기본 빠른 선택. presets 를 넘기지 않으면 화면 언어의 같은 넷을 쓴다 */
export const DEFAULT_PRESETS: DateRangePreset[] = presetsOf(UI_TEXT.ko);

const dot = (d: string) => d.replaceAll('-', '.');

/** 2026.10.30 – 11.05 (같은 해면 끝의 해를 줄인다) */
export function formatRange(r: DateRange): string {
  if (!r.start) return '';
  if (!r.end || r.end === r.start) return dot(r.start);
  return `${dot(r.start)} – ${r.end.slice(0, 4) === r.start.slice(0, 4) ? dot(r.end.slice(5)) : dot(r.end)}`;
}

function Trigger({ text, placeholder, label, ...p }: PopoverTriggerProps & { text: string; placeholder: string; label: string }) {
  const { pressProps } = usePress<HTMLButtonElement>();
  const t = useUiText();
  return (
    <button
      type="button"
      {...p}
      {...pressProps}
      aria-label={`${label}: ${text || t.rangeNone}`}
      // 입력칸과 같은 상자 — 포커스 고리도 입력칸 것(:focus-within 은 버튼 자신에도 걸린다)
      className={cn(fieldBoxClass({ width: 'w-60 shrink-0' }), 'pressable cursor-pointer text-left text-body outline-none select-none')}
    >
      <Icon icon={CalendarRange} size="sm" className="shrink-0 text-text-muted" />
      <span className={cn('min-w-0 flex-1 truncate tabular-nums', !text && 'text-text-subtle')}>{text || placeholder}</span>
    </button>
  );
}

/**
 * 기간 고르기 — 빠른 선택 + 한 달 달력. 첫 누름은 시작, 두 번째는 끝이고 끝을 고르면 닫힌다.
 * 달력은 DatePicker 와 같은 CalendarMonth(촘촘한 32 칸 · 기간 띠)이고 늘 6주라 달을 넘겨도 패널 크기가 같다. 버튼 폭도 고정이라 기간 글자가 길어져도 옆이 밀리지 않는다.
 * 키보드: 화살표(하루·한 주), PageUp/PageDown(한 달), Home/End(주의 처음·끝), Enter 고르기, Esc 닫기.
 */
export function DateRangePicker({ value, onChange, label: labelProp, placeholder: placeholderProp, presets: presetsProp, today: todayProp, className }: DateRangePickerProps) {
  const t = useUiText();
  const label = labelProp ?? t.rangeLabel;
  const placeholder = placeholderProp ?? t.rangePlaceholder;
  const presets = presetsProp ?? presetsOf(t);
  const hydrated = useHydrated();
  // 기기 날짜는 하이드레이션 뒤에만 그림에 쓴다 — 누를 때(이벤트)는 바로 계산
  const today = todayProp ?? (hydrated ? localToday() : null);
  const todayNow = () => todayProp ?? localToday();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DateRange>(value);
  const [hover, setHover] = useState<string | null>(null);
  // 보고 있는 날 — 그 달을 보여 주고 Tab 을 받는다
  const [focus, setFocus] = useState(() => value.start ?? todayProp ?? '');
  const grid = useRef<HTMLDivElement>(null);
  const focusGrid = useRef(false);

  const openWith = (o: boolean) => {
    if (o) {
      setDraft(value);
      setFocus(value.start ?? todayNow());
      setHover(null);
      focusGrid.current = false;
    }
    setOpen(o);
  };
  const commit = (r: DateRange) => {
    onChange(r);
    setOpen(false);
  };
  const pick = (day: string) => {
    const r = nextRange(draft, day);
    setDraft(r);
    setFocus(day);
    if (r.start && r.end) commit(r);
  };
  const focusDate = parseLocalDay(focus) ?? null;
  const onGridKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const next = focusDate && calendarMove(e.key, focusDate);
    if (!next) return;
    e.preventDefault();
    focusGrid.current = true;
    setFocus(localDay(next));
  };
  // 화살표로 옮긴 날 칸에 포커스 — 달 넘김 버튼을 누를 때는 버튼에 둔다
  useEffect(() => {
    if (focusGrid.current) grid.current?.querySelector<HTMLElement>(`[data-date="${focus}"]`)?.focus({ preventScroll: true });
  }, [focus]);

  return (
    <div className={cn('inline-flex', className)}>
      <Popover
        open={open}
        onOpenChange={openWith}
        align="start"
        label={fill(t.rangeOpen, { label })}
        className="[--popover-max-width:480px] p-3"
        trigger={(p) => <Trigger {...p} text={formatRange(value)} placeholder={placeholder} label={label} />}
      >
        <div className="flex flex-col gap-3 text-body text-text sm:flex-row">
          <ul className="flex flex-wrap gap-1 sm:w-24 sm:flex-col" aria-label={t.rangePresets}>
            {presets.map((p) => (
              <li key={p.label}>
                <Button variant="ghost" size="sm" onClick={() => commit(p.range(todayNow()))}>
                  {p.label}
                </Button>
              </li>
            ))}
          </ul>
          <div ref={grid} className="w-63">
            <CalendarMonth
              density="compact"
              focusDate={focusDate}
              tabDate={focusDate ?? undefined}
              today={today ? (parseLocalDay(today) ?? null) : null}
              isDisabled={() => false}
              range={{ start: draft.start, end: draft.end, hover }}
              onHover={(d) => setHover(d && localDay(d))}
              autoFocusTab
              onPick={(d) => pick(localDay(d))}
              onMonth={(n) => {
                focusGrid.current = false;
                if (focus) setFocus(addMonths(focus, n));
              }}
              onGridKeyDown={onGridKey}
            />
            <p className="mt-2 h-4 text-caption text-text-muted" aria-live="polite">
              {draft.start && !draft.end ? fill(t.rangeFrom, { date: dot(draft.start) }) : ''}
            </p>
          </div>
        </div>
      </Popover>
    </div>
  );
}
