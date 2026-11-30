'use client';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { IconButton } from '../actions/IconButton.tsx';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { usePress } from '../lib/usePress.ts';
import { addDays, addMonths, CalendarMonth, calendarMove, formatDate, parseISODate, toISODate } from './Calendar.tsx';
import { anchoredPanelClass, useControllable, useFieldPopover } from './hooks.ts';
import { FieldFrame, FieldTrigger, type FieldStatus } from './TextField.tsx';
import { fill, UI_TEXT, type UiText } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

// 날짜 도우미는 Calendar 와 같이 쓴다 — 예전처럼 여기서도 가져올 수 있게 다시 내보낸다
export { formatDate, parseISODate, toISODate };
export const formatKoreanDate = (d: Date) => formatDate(d);

/** 고르는 단위 — day 'YYYY-MM-DD' · week 그 주 일요일 'YYYY-MM-DD' · month 'YYYY-MM' · year 'YYYY' */
export type DateGranularity = 'day' | 'week' | 'month' | 'year';

/** 그 주의 일요일 — 달력이 일요일부터라 주도 일요일에 시작한다 */
export const weekStart = (d: Date) => addDays(d, -d.getDay());

/** 날짜를 단위의 값으로 */
export function periodKey(d: Date, g: DateGranularity): string {
  if (g === 'year') return String(d.getFullYear()).padStart(4, '0');
  if (g === 'month') return toISODate(d).slice(0, 7);
  return toISODate(g === 'week' ? weekStart(d) : d);
}

/** 단위의 값을 날짜로 (그 기간의 첫날). 모양이 틀리면 undefined */
export function periodDate(value: string | undefined, g: DateGranularity): Date | undefined {
  if (!value) return undefined;
  if (g === 'year') return /^\d{4}$/.test(value) ? new Date(Number(value), 0, 1) : undefined;
  if (g === 'month') {
    const m = /^(\d{4})-(\d{2})$/.exec(value);
    return m ? new Date(Number(m[1]), Number(m[2]) - 1, 1) : undefined;
  }
  return parseISODate(value);
}

/** 단위의 값을 칸에 보일 글자로 — 주는 「2026년 11월 22일 ~ 11월 28일」 */
export function formatPeriod(value: string, g: DateGranularity, t: UiText = UI_TEXT.ko): string {
  const d = periodDate(value, g);
  if (!d) return '';
  if (g === 'year') return fill(t.yearName, { y: d.getFullYear() });
  if (g === 'month') return fill(t.yearMonth, { y: d.getFullYear(), m: d.getMonth() + 1 });
  if (g === 'day') return formatDate(d, t);
  const end = addDays(d, 6);
  return fill(t.weekRange, { start: fill(t.dateYmd, { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() }), end: fill(t.monthDay, { m: end.getMonth() + 1, d: end.getDate() }) });
}

/**
 * 칸 키보드. day · week 는 달력 칸(calendarMove). month · year 는 3열 격자 — ←→ 한 칸, ↑↓ 한 줄(세 칸), PageUp·PageDown 한 쪽(월은 한 해, 연은 12해), Home·End 줄 처음 · 끝.
 * 다른 키는 undefined
 */
export function periodMove(key: string, d: Date, g: DateGranularity): Date | undefined {
  if (g === 'day' || g === 'week') return calendarMove(key, d);
  const unit = g === 'year' ? 12 : 1;
  // 연 쪽은 12의 배수 해에서 시작하므로 열 자리는 해를 3으로 나눈 나머지와 같다
  const col = g === 'year' ? d.getFullYear() % 3 : d.getMonth() % 3;
  const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3, PageUp: -12, PageDown: 12, Home: -col, End: 2 - col };
  return key in steps ? addMonths(d, steps[key]! * unit) : undefined;
}

function PeriodButton({ label, name, period, selected, current, disabled, focused, onPick }: { label: string; name: string; period: string; selected: boolean; current: boolean; disabled: boolean; focused: boolean; onPick: () => void }) {
  const { pressProps } = usePress<HTMLButtonElement>({ disabled });
  return (
    <button
      type="button"
      data-date={period}
      tabIndex={focused ? 0 : -1}
      aria-label={name}
      aria-pressed={selected}
      aria-current={current ? 'date' : undefined}
      disabled={disabled}
      onClick={onPick}
      {...pressProps}
      className={cn(
        'pressable grid h-(--size-touch) w-full cursor-pointer place-items-center rounded-full text-label tabular-nums',
        'disabled-state outline-offset-1 focus-visible:outline-2 focus-visible:outline-focus',
        selected ? 'bg-accent-strong font-semibold text-on-accent' : 'font-normal text-text hover:bg-surface-2',
        current && !selected && 'inset-ring inset-ring-accent-strong',
      )}
    >
      {label}
    </button>
  );
}

/** 월(한 해 12달) · 연(12해) 3열 격자 — 달력과 같은 머리(제목 + 이전 · 다음)와 같은 동그라미 칸. 폭은 달력(7칸)과 같다 */
function PeriodGrid({ granularity: g, focusDate, selected, today, navTabIndex, isDisabled, onPick, onPage, onGridKeyDown }: { granularity: 'month' | 'year'; focusDate: Date; selected?: string; today: Date | null; navTabIndex?: number; isDisabled: (d: Date) => boolean; onPick: (d: Date) => void; onPage: (n: number) => void; onGridKeyDown: (e: KeyboardEvent<HTMLDivElement>) => void }) {
  const t = useUiText();
  const year = focusDate.getFullYear();
  const start = g === 'year' ? year - (year % 12) : year;
  const cells = Array.from({ length: 12 }, (_, i) => (g === 'year' ? new Date(start + i, 0, 1) : new Date(year, i, 1)));
  const title = g === 'year' ? fill(t.yearSpan, { a: start, b: start + 11 }) : fill(t.yearName, { y: year });
  const focusKey = periodKey(focusDate, g);
  const todayKey = today ? periodKey(today, g) : null;
  return (
    <div className="w-[calc(var(--size-touch)*7)] max-w-full">
      <div className="mb-1 flex items-center justify-between gap-2 pl-2">
        <span className="text-label" aria-live="polite">
          {title}
        </span>
        <div className="flex gap-1">
          <IconButton label={g === 'year' ? fill(t.prevYears, { n: 12 }) : t.prevYear} icon={ChevronLeft} size="sm" tabIndex={navTabIndex} onClick={() => onPage(-1)} />
          <IconButton label={g === 'year' ? fill(t.nextYears, { n: 12 }) : t.nextYear} icon={ChevronRight} size="sm" tabIndex={navTabIndex} onClick={() => onPage(1)} />
        </div>
      </div>
      <div role="group" aria-label={title} onKeyDown={onGridKeyDown} className="grid grid-cols-3 gap-y-1">
        {cells.map((d) => {
          const key = periodKey(d, g);
          return (
            <PeriodButton
              key={key}
              period={key}
              label={g === 'year' ? String(d.getFullYear()) : fill(t.monthName, { m: d.getMonth() + 1 })}
              name={formatPeriod(key, g, t)}
              selected={key === selected}
              current={key === todayKey}
              disabled={isDisabled(d)}
              focused={key === focusKey}
              onPick={() => onPick(d)}
            />
          );
        })}
      </div>
    </div>
  );
}

export interface DatePickerProps {
  label: string;
  /** 칸(버튼)의 id — 오류 요약의 링크 · 바깥 <label for> 가 가리킨다. 없으면 자동 */
  id?: string;
  /** 'YYYY-MM-DD' */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 고를 수 있는 처음·마지막 날 'YYYY-MM-DD' */
  min?: string;
  max?: string;
  placeholder?: string;
  help?: ReactNode;
  /** 도움말 줄 자리를 늘 잡아 둘지 (기본 true — 들썩임 0). false 면 도움말이 없을 때 자리를 잡지 않는다 */
  reserveHelp?: boolean;
  status?: FieldStatus;
  hideLabel?: boolean;
  disabled?: boolean;
  focusVisual?: boolean;
  name?: string;
  className?: string;
  /**
   * 고르는 단위 (기본 day). week 는 달력에서 날을 누르면 그 주(일~토)를 고르고 값은 그 주 일요일, month 는 한 해 12달 격자('YYYY-MM'),
   * year 는 12해 격자('YYYY'). min · max 는 같은 모양이나 'YYYY-MM-DD' 로 준다
   */
  granularity?: DateGranularity;
}

/**
 * 날짜 고르기 — 입력칸 모양의 버튼을 누르면 달력이 열린다. 달력은 늘 6주를 그려 달을 넘겨도 높이가 같다.
 * 키보드: ←→ 하루, ↑↓ 한 주, PageUp·PageDown 한 달, Home·End 주의 처음·끝, Enter 고르기, Esc 닫기.
 */
export function DatePicker({
  label,
  id,
  value: valueProp,
  defaultValue = '',
  onValueChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  min,
  max,
  placeholder: placeholderProp,
  help,
  reserveHelp,
  status = 'default',
  hideLabel,
  disabled,
  focusVisual,
  name,
  className,
  granularity: g = 'day',
}: DatePickerProps) {
  const t = useUiText();
  const grid = g === 'month' || g === 'year';
  const placeholder = placeholderProp ?? (g === 'month' ? t.monthPlaceholder : g === 'week' ? t.weekPlaceholder : g === 'year' ? t.yearPlaceholder : t.datePlaceholder);
  const auto = useId();
  const labelId = `${auto}-label`;
  const helpId = `${auto}-help`;
  const valueId = `${auto}-value`;
  const panelId = `${auto}-panel`;
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
  const selected = periodDate(value, g);
  const minD = parseISODate(min);
  const maxD = parseISODate(max);
  // 월 · 연 칸은 값 모양(앞자리)끼리 견준다 — min · max 를 'YYYY-MM-DD' 로 줘도 된다
  const periodOut = (key: string) => (!!min && key < min.slice(0, key.length)) || (!!max && key > max.slice(0, key.length));
  // 그리는 중에는 지금 시각을 읽지 않는다(서버·브라우저 첫 그림이 같아야 한다) — 고른 날이 없으면 고정 날짜로 두고 화면이 뜬 뒤 오늘로 맞춘다
  const [focusDate, setFocusDate] = useState<Date>(() => selected ?? new Date(2000, 0, 1));
  const { mounted, trigger, panel, placement, close, panelProps } = useFieldPopover(open, setOpen, 400);
  // 오늘 표시는 하이드레이션 뒤에만 — 달력은 열린 뒤(브라우저)에만 그리지만 첫 그림이 서버와 같도록 규칙을 지킨다
  const today = mounted ? new Date() : null;
  useEffect(() => {
    setFocusDate(clamp(selected ?? new Date()));
    // 처음 한 번만 — 그 뒤로는 열릴 때 맞춘다
  }, []);

  const clamp = (d: Date) => (grid ? d : minD && d < minD ? minD : maxD && d > maxD ? maxD : d);
  const outOfRange = (d: Date) => (grid ? periodOut(periodKey(d, g)) : (!!minD && d < minD) || (!!maxD && d > maxD));

  // 열릴 때 고른 날(없으면 오늘)로 맞추고 그 칸에 포커스. 달 넘김 버튼을 누를 때는 포커스를 버튼에 둔다
  const focusGrid = useRef(false);
  useEffect(() => {
    if (!open) return;
    focusGrid.current = true;
    setFocusDate(clamp(selected ?? new Date()));
    // 열릴 때만 다시 맞춘다
  }, [open]);
  useEffect(() => {
    if (open && focusGrid.current) panel.current?.querySelector<HTMLButtonElement>(`[data-date="${grid ? periodKey(focusDate, g) : toISODate(focusDate)}"]`)?.focus({ preventScroll: true });
  }, [open, focusDate]);

  const pick = (d: Date) => {
    if (outOfRange(d)) return;
    haptic('selection');
    setValue(periodKey(d, g));
    close();
  };

  const month = (n: number) => {
    focusGrid.current = false;
    setFocusDate(clamp(addMonths(focusDate, n)));
  };

  const onGridKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const mv = periodMove(e.key, focusDate, g);
    if (mv) {
      e.preventDefault();
      // 월 · 연 격자는 고를 수 없는 칸으로 가지 않는다
      if (grid && outOfRange(mv)) return;
      focusGrid.current = true;
      setFocusDate(clamp(mv));
    }
  };
  // 주: 고른 주를 기간 띠로 칠한다
  const week = g === 'week' && selected ? { start: toISODate(selected), end: toISODate(addDays(selected, 6)) } : undefined;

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
        empty={!selected}
        icon={CalendarDays}
        onClick={() => (open ? close() : setOpen(true))}
        onOpen={() => setOpen(true)}
      >
        {selected ? formatPeriod(value, g, t) : placeholder}
      </FieldTrigger>
      {name && <input type="hidden" name={name} value={value} />}
      {mounted && (
          <div {...panelProps} id={panelId} role="dialog" aria-label={fill(t.calendarOf, { label })} className={cn(anchoredPanelClass(open, placement), 'overflow-y-auto overscroll-contain rounded-lg p-3')}>
            {grid ? (
              <PeriodGrid
                granularity={g}
                focusDate={focusDate}
                selected={selected ? value : undefined}
                today={today}
                navTabIndex={open ? 0 : -1}
                isDisabled={outOfRange}
                onPick={pick}
                onPage={(n) => month(n * (g === 'year' ? 144 : 12))}
                onGridKeyDown={onGridKey}
              />
            ) : (
              <CalendarMonth
                focusDate={focusDate}
                tabDate={open ? focusDate : undefined}
                navTabIndex={open ? 0 : -1}
                selected={selected}
                today={today}
                isDisabled={outOfRange}
                range={week}
                onPick={pick}
                onMonth={month}
                onGridKeyDown={onGridKey}
              />
            )}
          </div>
        )}
    </FieldFrame>
  );
}
