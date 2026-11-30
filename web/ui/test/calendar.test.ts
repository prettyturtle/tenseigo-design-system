// Calendar — 달력 칸 계산 · 키보드 이동 · 서버 그림 (지금 시각을 읽지 않는다)
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { Calendar, calendarDays, calendarMove, calendarSearchStep, enabledDateFrom, toISODate } from '../src/inputs/Calendar.tsx';
import { formatDate, parseISODate, toISODate as toISODateFromPicker } from '../src/inputs/DatePicker.tsx';

const iso = (d: Date | undefined) => (d ? toISODate(d) : undefined);
const html = (props: Parameters<typeof Calendar>[0]) => renderToStaticMarkup(createElement(Calendar, props));
const days = (out: string) => [...out.matchAll(/<button[^>]*data-date="[^"]+"[^>]*>/g)].map((m) => m[0]);

describe('날짜 도우미는 DatePicker 에서도 그대로 가져올 수 있다', () => {
  it('같은 함수', () => {
    expect(toISODateFromPicker).toBe(toISODate);
    expect(formatDate(parseISODate('2026-11-05')!)).toBe('2026년 11월 5일 (목)');
  });
});

describe('calendarDays — 늘 6주 42칸, 일요일부터', () => {
  it('2026년 11월은 1일이 일요일이라 그 주부터', () => {
    const d = calendarDays(new Date(2026, 10, 18));
    expect(d).toHaveLength(42);
    expect(iso(d[0])).toBe('2026-11-01');
    expect(iso(d[41])).toBe('2026-12-12');
  });
  it('2026년 4월은 3월 29일(일)부터', () => expect(iso(calendarDays(new Date(2026, 3, 15))[0])).toBe('2026-03-29'));
});

describe('calendarMove — 달력 칸 키보드 (APG 날짜 고르기)', () => {
  const d = new Date(2026, 0, 31); // 토요일
  it('← → 하루, ↑ ↓ 한 주', () => {
    expect(iso(calendarMove('ArrowRight', d))).toBe('2026-02-01');
    expect(iso(calendarMove('ArrowLeft', d))).toBe('2026-01-30');
    expect(iso(calendarMove('ArrowUp', d))).toBe('2026-01-24');
    expect(iso(calendarMove('ArrowDown', d))).toBe('2026-02-07');
  });
  it('PageUp · PageDown 한 달 — 없는 날은 그 달 마지막 날', () => {
    expect(iso(calendarMove('PageDown', d))).toBe('2026-02-28');
    expect(iso(calendarMove('PageUp', d))).toBe('2025-12-31');
  });
  it('Home · End 주의 처음 · 끝', () => {
    expect(iso(calendarMove('Home', d))).toBe('2026-01-25');
    expect(iso(calendarMove('End', new Date(2026, 0, 28)))).toBe('2026-01-31');
  });
  it('다른 키는 undefined', () => expect(calendarMove('Enter', d)).toBeUndefined());
});

describe('enabledDateFrom — 고를 수 없는 날은 건너뛴다', () => {
  const off = new Set(['2026-11-06', '2026-11-07']);
  const disabled = (x: Date) => off.has(toISODate(x));
  it('간 쪽으로 계속 가서 처음 고를 수 있는 날', () => {
    expect(iso(enabledDateFrom(new Date(2026, 10, 6), 1, disabled))).toBe('2026-11-08');
    expect(iso(enabledDateFrom(new Date(2026, 10, 7), -1, disabled))).toBe('2026-11-05');
  });
  it('고를 수 있으면 그대로', () => expect(iso(enabledDateFrom(new Date(2026, 10, 5), 1, disabled))).toBe('2026-11-05'));
  it('끝까지 없으면 undefined', () => expect(enabledDateFrom(new Date(2026, 10, 5), 1, () => true)).toBeUndefined());
});

describe('calendarSearchStep — 간 날을 고를 수 없을 때 찾는 쪽', () => {
  const from = new Date(2026, 10, 25); // 수
  it('Home 은 주 안쪽(+1) · End 는 주 안쪽(−1)', () => {
    expect(calendarSearchStep('Home', from, calendarMove('Home', from)!)).toBe(1);
    expect(calendarSearchStep('End', from, calendarMove('End', from)!)).toBe(-1);
  });
  it('Home 날이 막혀 있으면 같은 주의 다음 날로 (지난주로 넘어가지 않는다)', () => {
    const off = new Set(['2026-11-22', '2026-11-23']);
    const to = calendarMove('Home', from)!;
    expect(iso(enabledDateFrom(to, calendarSearchStep('Home', from, to), (x) => off.has(toISODate(x))))).toBe('2026-11-24');
  });
  it('그 밖의 키는 간 쪽으로', () => {
    expect(calendarSearchStep('ArrowLeft', from, calendarMove('ArrowLeft', from)!)).toBe(-1);
    expect(calendarSearchStep('PageDown', from, calendarMove('PageDown', from)!)).toBe(1);
  });
});

describe('Calendar 서버 그림', () => {
  const RealDate = Date;
  afterEach(() => {
    globalThis.Date = RealDate;
  });
  it('고른 날 · 오늘 · 표시한 날 · 고를 수 없는 날', () => {
    const out = html({ label: '학습 일정', defaultValue: '2026-11-05', today: '2026-11-03', marked: ['2026-11-10'], disabledDates: ['2026-11-11'], min: '2026-11-02' });
    expect(out).toMatch(/role="group"[^>]*aria-label="학습 일정"/);
    const cells = days(out);
    expect(cells).toHaveLength(42);
    const cell = (date: string) => cells.find((c) => c.includes(`data-date="${date}"`))!;
    expect(cell('2026-11-05')).toContain('aria-pressed="true"');
    expect(cell('2026-11-05')).toContain('tabindex="0"');
    expect(cell('2026-11-04')).toContain('tabindex="-1"');
    expect(cell('2026-11-03')).toContain('aria-current="date"');
    expect(cell('2026-11-10')).toContain('aria-label="2026년 11월 10일 (화), 일정 있음"');
    expect(cell('2026-11-11')).toContain('disabled=""');
    expect(cell('2026-11-01')).toContain('disabled=""');
    expect(out).toContain('2026년 11월');
  });
  it('고른 날이 고를 수 없는 날이면 Tab 자리는 그 달의 처음 고를 수 있는 날', () => {
    const cells = days(html({ label: '일정', defaultValue: '2026-11-01', disabledDates: ['2026-11-01', '2026-11-02'] }));
    expect(cells.find((c) => c.includes('tabindex="0"'))).toContain('data-date="2026-11-03"');
  });
  it('날짜를 하나도 모르면(값 · today 없음) 지금 시각 없이 빈 칸만 그린다', () => {
    globalThis.Date = class extends RealDate {
      constructor(...a: unknown[]) {
        if (a.length === 0) throw new Error('render-time new Date()');
        super(...(a as [number]));
      }
      static now(): number {
        throw new Error('render-time Date.now()');
      }
    } as DateConstructor;
    const out = html({ label: '일정' });
    expect(days(out)).toHaveLength(0);
    expect(out).toMatch(/role="group"[^>]*aria-label="일정"/);
  });
  it('표시 이름은 넘긴 글자가 이긴다', () => {
    const out = html({ label: '일정', defaultValue: '2026-11-05', marked: ['2026-11-05'], markedLabel: '{date}, 수업 있음' });
    expect(out).toContain('aria-label="2026년 11월 5일 (목), 수업 있음"');
  });
});
