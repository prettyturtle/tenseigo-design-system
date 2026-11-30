// lib/dates — 흩어져 있던 날짜 셈(backoffice/dates · Calendar · CalendarHeatmap · ScheduleTimeline · DateRangePicker · relativeTime)을 한 곳으로. 옛 사본과 같은 답을 내는지 표로 맞춰 본다
import { describe, expect, it } from 'vitest';
import * as d from '../src/lib/dates.ts';
import { zoned as zonedFromRelative } from '../src/lib/relativeTime.ts';

// ── 옛 사본 (옮기기 전 코드 그대로) ──
const old = {
  pad: (n: number) => String(n).padStart(2, '0'),
  // inputs/Calendar.tsx
  toISODate: (x: Date) => `${x.getFullYear()}-${old.pad(x.getMonth() + 1)}-${old.pad(x.getDate())}`,
  parseISODate(s: string | undefined): Date | undefined {
    const m = s ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(s) : null;
    if (!m) return undefined;
    const x = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return old.toISODate(x) === s ? x : undefined;
  },
  addDays: (x: Date, n: number) => new Date(x.getFullYear(), x.getMonth(), x.getDate() + n),
  addMonths: (x: Date, n: number) => {
    const last = new Date(x.getFullYear(), x.getMonth() + n + 1, 0).getDate();
    return new Date(x.getFullYear(), x.getMonth() + n, Math.min(x.getDate(), last));
  },
  sameDay: (a?: Date | null, b?: Date | null) => !!a && !!b && old.toISODate(a) === old.toISODate(b),
  calendarDays(month: Date): Date[] {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const start = old.addDays(first, -first.getDay());
    return Array.from({ length: 42 }, (_, i) => old.addDays(start, i));
  },
  // data-display/CalendarHeatmap.tsx · backoffice/DateRangePicker.tsx (localToday 의 몸통)
  localToday: (x: Date) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`,
  heatToTime: (iso: string) => {
    const [y = 1970, m = 1, dd = 1] = iso.split('-').map(Number);
    return Date.UTC(y, m - 1, dd);
  },
  heatToIso: (t: number) => new Date(t).toISOString().slice(0, 10),
  heatWeekday: (t: number) => new Date(t).getUTCDay(),
  // backoffice/ScheduleTimeline.tsx
  dayDiff: (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000),
  monthStart: (day: string) => `${day.slice(0, 7)}-01`,
  monthEnd(day: string): string {
    const [y, m] = day.split('-').map(Number) as [number, number];
    return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
  },
  // backoffice/DateRangePicker.tsx shiftMonth 의 달 계산
  shiftMonth(month: string, n: number) {
    const [y, m] = month.split('-').map(Number) as [number, number];
    return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
  },
};

const DAYS = ['2024-01-01', '2024-02-28', '2024-02-29', '2024-03-31', '2025-12-31', '2026-01-31', '2026-11-27', '1999-12-31'];
const NS = [-400, -31, -1, 0, 1, 30, 365];
const DATES = [new Date(2024, 0, 31), new Date(2024, 1, 29), new Date(2026, 10, 27, 23, 59), new Date(2025, 11, 31), new Date(2026, 2, 8, 2, 30)];

describe('lib/dates — 옛 사본과 같은 답', () => {
  it('relativeTime 의 zoned 는 lib/dates 의 zoned', () => {
    expect(zonedFromRelative).toBe(d.zoned);
    expect(d.zonedDay(new Date('2026-11-26T15:30:00Z'), 'Asia/Seoul')).toBe('2026-11-27');
    expect(d.zonedDay(new Date('2026-11-26T15:30:00Z'), 'America/New_York')).toBe('2026-11-26');
  });

  it('pad2 = 네 사본의 pad · two', () => {
    for (const n of [0, 5, 9, 10, 59, 123]) expect(d.pad2(n)).toBe(old.pad(n));
  });

  it('Calendar 의 Date 셈 = localDay · parseLocalDay · addLocalDays · addLocalMonths · sameLocalDay · localMonthGrid', () => {
    for (const x of DATES) {
      expect(d.localDay(x)).toBe(old.toISODate(x));
      expect(d.localDay(x)).toBe(old.localToday(x));
      expect(d.localMonthGrid(x).map(d.localDay)).toEqual(old.calendarDays(x).map(old.toISODate));
      for (const n of NS) {
        expect(d.addLocalDays(x, n).getTime()).toBe(old.addDays(x, n).getTime());
        expect(d.addLocalMonths(x, n % 25).getTime()).toBe(old.addMonths(x, n % 25).getTime());
      }
      expect(d.sameLocalDay(x, new Date(x.getTime()))).toBe(old.sameDay(x, new Date(x.getTime())));
      expect(d.sameLocalDay(x, null)).toBe(false);
    }
    for (const s of [...DAYS, '2026-02-30', '2026-13-01', '26-1-1', '', undefined]) expect(d.parseLocalDay(s)?.getTime()).toBe(old.parseISODate(s)?.getTime());
  });

  it('CalendarHeatmap 의 ms 셈 = addDays · weekdayOf · daysInMonth', () => {
    for (const day of DAYS) {
      expect(d.weekdayOf(day)).toBe(old.heatWeekday(old.heatToTime(day)));
      for (const n of NS) expect(d.addDays(day, n)).toBe(old.heatToIso(old.heatToTime(day) + n * 86_400_000));
      const [y, m] = day.split('-').map(Number) as [number, number];
      expect(d.daysInMonth(y, m)).toBe(new Date(Date.UTC(y, m, 0)).getUTCDate());
    }
  });

  it('ScheduleTimeline 의 dayDiff · monthStart · monthEnd', () => {
    for (const a of DAYS) {
      expect(d.monthStart(a)).toBe(old.monthStart(a));
      expect(d.monthEnd(a)).toBe(old.monthEnd(a));
      for (const b of DAYS) expect(d.dayDiff(a, b)).toBe(old.dayDiff(a, b));
    }
  });

  it('DateRangePicker 의 달 넘기기 = addMonthKey', () => {
    for (const month of ['2026-01', '2026-11', '2026-12', '1999-12']) for (const n of [-13, -1, 0, 1, 2, 12]) expect(d.addMonthKey(month, n)).toBe(old.shiftMonth(month, n));
  });
});
