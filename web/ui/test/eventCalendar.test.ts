// EventCalendar — 벽시계 셈 · 주 · 월 칸 · 여러 날 막대와 「N개 더」 · 겹치는 일정 나란히 · 옮기기 · 끝 바꾸기 · 서버 그림
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  EventCalendar,
  fromMinutes,
  inDayRow,
  layoutDay,
  layoutSpans,
  monthWeeks,
  moveEvent,
  placeEvent,
  resizeEvent,
  snapFrom,
  snapMinutes,
  toMinutes,
  wallTime,
  weekOf,
  type CalendarEvent,
} from '../src/data-display/EventCalendar.tsx';

const TZ = 'Asia/Seoul';
const P = (e: Pick<CalendarEvent, 'id' | 'start' | 'end' | 'allDay'>) => placeEvent(e, TZ);

describe('벽시계 셈', () => {
  it('toMinutes · fromMinutes 는 서로 되돌린다 (달 · 윤년 경계)', () => {
    for (const w of ['2026-11-27T09:30', '2028-02-29T23:59', '2027-01-01T00:00']) expect(fromMinutes(toMinutes(w))).toBe(w);
    expect(toMinutes('2026-11-28T00:00') - toMinutes('2026-11-27T23:00')).toBe(60);
  });
  it('wallTime — 시간대가 붙은 ISO 는 그 시간대의 시각으로, 벽시계는 그대로', () => {
    expect(wallTime('2026-11-27T00:30:00Z', TZ)).toBe('2026-11-27T09:30');
    expect(wallTime('2026-11-27T09:30:00+09:00', 'Asia/Tokyo')).toBe('2026-11-27T09:30');
    expect(wallTime('2026-11-27T09:30', TZ)).toBe('2026-11-27T09:30');
    expect(wallTime('2026-11-27', TZ)).toBe('2026-11-27');
  });
  it('placeEvent — 하루 종일 추정, 0시에 끝나면 앞날까지, 끝이 앞이면 시작에 맞춤', () => {
    expect(P({ id: 'a', start: '2026-11-27', end: '2026-11-29' })).toMatchObject({ allDay: true, startDay: '2026-11-27', endDay: '2026-11-29' });
    expect(P({ id: 'b', start: '2026-11-27T22:00', end: '2026-11-28T00:00' })).toMatchObject({ allDay: false, endDay: '2026-11-27' });
    const c = P({ id: 'c', start: '2026-11-27T10:00', end: '2026-11-27T09:00' });
    expect(c.end).toBe(c.start);
  });
  it('snapMinutes', () => {
    expect(snapMinutes(22, 15)).toBe(15);
    expect(snapMinutes(23, 15)).toBe(30);
    expect(snapMinutes(-8, 15)).toBe(-15);
  });
  it('snapFrom — 처음 자리가 아니라 시간표 눈금에 붙는다', () => {
    expect(snapFrom(9 * 60 + 10, 4, 15)).toBe(5);
    expect(snapFrom(9 * 60 + 10, 15, 15)).toBe(20);
    expect(snapFrom(9 * 60, 22, 15)).toBe(15);
  });
});

describe('주 · 월 칸', () => {
  it('weekOf — 일요일 · 월요일 시작', () => {
    // 2026-11-27 은 금요일
    expect(weekOf('2026-11-27')).toEqual(['2026-11-22', '2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28']);
    expect(weekOf('2026-11-22', 1)[0]).toBe('2026-11-16');
  });
  it('monthWeeks — 늘 6주, 첫 칸은 1일이 든 주의 시작', () => {
    const w = monthWeeks('2026-11-15');
    expect(w).toHaveLength(6);
    expect(w[0]![0]).toBe('2026-11-01');
    expect(w[5]![6]).toBe('2026-12-12');
    expect(monthWeeks('2026-11-15', 1)[0]![0]).toBe('2026-10-26');
  });
});

describe('layoutSpans — 여러 날 막대 · 「N개 더」', () => {
  const week = weekOf('2026-11-22');
  it('긴 일정이 윗줄, 겹치지 않으면 같은 줄을 나눠 쓴다', () => {
    const { bars, rows } = layoutSpans(week, [
      P({ id: 'short', start: '2026-11-23', end: '2026-11-23' }),
      P({ id: 'long', start: '2026-11-23', end: '2026-11-26' }),
      P({ id: 'later', start: '2026-11-27', end: '2026-11-28' }),
    ]);
    expect(bars.find((b) => b.id === 'long')).toMatchObject({ lane: 0, col: 1, span: 4 });
    expect(bars.find((b) => b.id === 'short')).toMatchObject({ lane: 1, col: 1, span: 1 });
    expect(bars.find((b) => b.id === 'later')).toMatchObject({ lane: 0, col: 5, span: 2 });
    expect(rows).toBe(2);
  });
  it('주 밖으로 이어지는 막대는 이어짐 표시', () => {
    const { bars } = layoutSpans(week, [P({ id: 'trip', start: '2026-11-20', end: '2026-11-24' })]);
    expect(bars).toEqual([{ id: 'trip', lane: 0, col: 0, span: 3, continuesBefore: true, continuesAfter: false }]);
  });
  it('칸이 넘치면 maxRows − 1 줄 + 「N개 더」, 막대는 보이는 칸끼리 나눠 그린다', () => {
    const evs = [
      P({ id: 'span', start: '2026-11-23', end: '2026-11-25' }),
      P({ id: 'x1', start: '2026-11-24', end: '2026-11-24' }),
      P({ id: 'x2', start: '2026-11-24T09:00', end: '2026-11-24T10:00' }),
      P({ id: 'x3', start: '2026-11-24T11:00', end: '2026-11-24T12:00' }),
    ];
    const { bars, more } = layoutSpans(week, evs, 3);
    // 24일(칸 2)만 4줄이 필요 — 3줄째(lane 2)부터 숨고 「2개 더」
    expect(more).toEqual([{ col: 2, day: '2026-11-24', count: 2 }]);
    expect(bars.filter((b) => b.id === 'span')).toEqual([{ id: 'span', lane: 0, col: 1, span: 3, continuesBefore: false, continuesAfter: false }]);
    expect(bars.some((b) => b.id === 'x2' || b.id === 'x3')).toBe(false);
    // 3줄째에 걸친 막대는 넘치는 칸에서만 끊긴다
    const cut = layoutSpans(week, [P({ id: 'a', start: '2026-11-23', end: '2026-11-25' }), P({ id: 'b', start: '2026-11-23', end: '2026-11-25' }), P({ id: 'c', start: '2026-11-23', end: '2026-11-25' }), P({ id: 'd', start: '2026-11-24', end: '2026-11-24' })], 3);
    expect(cut.bars.filter((b) => b.id === 'c')).toEqual([
      { id: 'c', lane: 2, col: 1, span: 1, continuesBefore: false, continuesAfter: true },
      { id: 'c', lane: 2, col: 3, span: 1, continuesBefore: true, continuesAfter: false },
    ]);
    expect(cut.more).toEqual([{ col: 2, day: '2026-11-24', count: 2 }]);
  });
});

describe('layoutDay — 겹치는 일정은 나란히', () => {
  const day = '2026-11-27';
  it('겹치는 묶음은 같은 칸 수를 나눠 쓰고, 떨어진 일정은 한 칸', () => {
    const b = layoutDay(day, [
      P({ id: 'a', start: `${day}T09:00`, end: `${day}T11:00` }),
      P({ id: 'b', start: `${day}T10:00`, end: `${day}T10:30` }),
      P({ id: 'c', start: `${day}T10:30`, end: `${day}T12:00` }),
      P({ id: 'd', start: `${day}T14:00`, end: `${day}T15:00` }),
    ]);
    const by = Object.fromEntries(b.map((x) => [x.id, x]));
    expect(by.a).toMatchObject({ top: 540, bottom: 660, col: 0, cols: 2 });
    expect(by.b).toMatchObject({ col: 1, cols: 2 });
    // b 가 10:30 에 끝나 c 가 그 칸을 이어 쓴다
    expect(by.c).toMatchObject({ col: 1, cols: 2 });
    expect(by.d).toMatchObject({ col: 0, cols: 1 });
  });
  it('세 개가 한꺼번에 겹치면 세 칸', () => {
    const b = layoutDay(day, ['a', 'b', 'c'].map((id) => P({ id, start: `${day}T09:00`, end: `${day}T10:00` })));
    expect(b.map((x) => [x.col, x.cols])).toEqual([
      [0, 3],
      [1, 3],
      [2, 3],
    ]);
  });
  it('밤을 넘기면 그날 안으로 자르고, 하루 종일 · 24시간 이상은 하루 종일 줄로', () => {
    const night = P({ id: 'n', start: `${day}T22:00`, end: '2026-11-28T01:00' });
    expect(layoutDay(day, [night])[0]).toMatchObject({ top: 1320, bottom: 1440, continuesAfter: true });
    expect(layoutDay('2026-11-28', [night])[0]).toMatchObject({ top: 0, bottom: 60, continuesBefore: true });
    const long = P({ id: 'l', start: `${day}T09:00`, end: '2026-11-28T09:00' });
    expect(inDayRow(long)).toBe(true);
    expect(layoutDay(day, [long, P({ id: 'all', start: day, end: day })])).toEqual([]);
  });
});

describe('옮기기 · 끝 바꾸기', () => {
  const ev = { start: '2026-11-27T09:00', end: '2026-11-27T10:00' };
  it('moveEvent — 분 · 날, 날을 넘어가도 벽시계로', () => {
    expect(moveEvent(ev, 0, 30)).toEqual({ start: '2026-11-27T09:30', end: '2026-11-27T10:30' });
    expect(moveEvent(ev, 2, -15)).toEqual({ start: '2026-11-29T08:45', end: '2026-11-29T09:45' });
    expect(moveEvent({ start: '2026-11-27T23:30', end: '2026-11-28T00:30' }, 0, 60)).toEqual({ start: '2026-11-28T00:30', end: '2026-11-28T01:30' });
    expect(moveEvent({ start: '2026-11-27', end: '2026-11-28' }, 1, 999)).toEqual({ start: '2026-11-28', end: '2026-11-29' });
  });
  it('resizeEvent — 끝만, 최소 길이 아래로는 줄지 않는다', () => {
    expect(resizeEvent(ev, 45)).toEqual({ start: ev.start, end: '2026-11-27T10:45' });
    expect(resizeEvent(ev, -120, 15)).toEqual({ start: ev.start, end: '2026-11-27T09:15' });
    // 24시간을 채우면 하루 종일 줄로 옮겨 가 들고 있던 일정을 놓을 수 없다 — 그 아래(한 눈금 모자라게)에서 멈춘다
    expect(resizeEvent(ev, 24 * 60, 15)).toEqual({ start: ev.start, end: '2026-11-28T08:45' });
    expect(inDayRow({ allDay: false, start: 0, end: 24 * 60 - 15 })).toBe(false);
  });
});

describe('서버 그림 — 오늘 · 지금은 넘겼을 때만', () => {
  const events: CalendarEvent[] = [
    { id: 'm', title: '중1 1학기 공개', start: '2026-11-27', end: '2026-11-27' },
    { id: 't', title: '원어민 검수', start: '2026-11-27T10:00', end: '2026-11-27T11:30', tone: 'success' },
  ];
  it('월 보기 — 오늘 표시 없음(오늘을 안 넘김), 같은 입력이면 같은 그림', () => {
    const a = renderToStaticMarkup(h(EventCalendar, { label: '일정', events, defaultDate: '2026-11-15' }));
    expect(a).toContain('2026년 11월');
    expect(a).not.toContain('aria-current="date"');
    expect(a).toContain('2026년 11월 27일 (금), 일정 2개');
    expect(renderToStaticMarkup(h(EventCalendar, { label: '일정', events, defaultDate: '2026-11-15' }))).toBe(a);
  });
  it('오늘 · 고른 날을 안 넘기면 화면이 뜰 때까지 달력을 숨긴다 (첫 일정의 달이 보였다가 이번 달로 튀지 않게)', () => {
    const a = renderToStaticMarkup(h(EventCalendar, { label: '일정', events }));
    expect(a.match(/class="invisible"/g)).toHaveLength(1);
    expect(a).toMatch(/class="[^"]*\binvisible\b[^"]*"[^>]*aria-live="polite"|aria-live="polite"[^>]*class="[^"]*\binvisible\b/);
    expect(renderToStaticMarkup(h(EventCalendar, { label: '일정', events, today: '2026-11-27' }))).not.toContain('invisible');
    expect(renderToStaticMarkup(h(EventCalendar, { label: '일정', events, defaultDate: '2026-11-15' }))).not.toContain('invisible');
  });
  it('today 를 넘기면 오늘 칸이 그려진다', () => {
    const a = renderToStaticMarkup(h(EventCalendar, { label: '일정', events, today: '2026-11-27' }));
    expect(a).toContain('aria-current="date"');
    expect(a).toContain('(오늘)');
  });
  it('주 보기 — 하루 종일 줄 · 시간표 일정 이름 · 지금 선은 now 를 넘겼을 때만', () => {
    const a = renderToStaticMarkup(h(EventCalendar, { label: '일정', events, defaultView: 'week', defaultDate: '2026-11-27', onEventChange: () => {} }));
    expect(a).toContain('하루 종일');
    expect(a).toContain('aria-label="원어민 검수, 11월 27일 10:00~11:30"');
    expect(a).toContain('aria-label="중1 1학기 공개, 11월 27일, 하루 종일"');
    expect(a).not.toContain('data-now');
    const b = renderToStaticMarkup(h(EventCalendar, { label: '일정', events, defaultView: 'week', defaultDate: '2026-11-27', now: '2026-11-27T10:15' }));
    expect(b).toContain('data-now');
  });
  it('월 보기에서 넘치는 날은 「N개 더」', () => {
    const many: CalendarEvent[] = Array.from({ length: 5 }, (_, i) => ({ id: `e${i}`, title: `일정 ${i}`, start: `2026-11-10T0${i + 1}:00`, end: `2026-11-10T0${i + 2}:00` }));
    const a = renderToStaticMarkup(h(EventCalendar, { label: '일정', events: many, defaultDate: '2026-11-01' }));
    expect(a).toContain('3개 더');
    expect(a).toContain('11월 10일 일정 3개 더 보기');
  });
});
