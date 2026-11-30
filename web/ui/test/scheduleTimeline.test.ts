// ScheduleTimeline — 날짜 문자열 계산 · 눈금 · 겹침 내리기 · 키보드 이동 · 서버 그림(오늘 선은 today 를 넘겼을 때만)
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { dayDiff, packRows, scheduleMove, scheduleRange, scheduleTicks, ScheduleTimeline, type ScheduleItem } from '../src/backoffice/ScheduleTimeline.tsx';

const items: ScheduleItem[] = [
  { id: 'm1', label: '중1 1학기 공개', start: '2027-03-02', end: '2027-03-02', lane: 'term' },
  { id: 'spring', label: '벚꽃 장면', start: '2027-03-25', end: '2027-04-10', lane: 'season', tone: 'success' },
  { id: 'hanami', label: '꽃놀이 장면', start: '2027-04-01', end: '2027-04-20', lane: 'season', tone: 'success' },
  { id: 'notice', label: '약관 변경 알림', start: '2027-02-15', end: '2027-03-16', lane: 'notice', tone: 'warning' },
];
const lanes = [
  { id: 'term', label: '학기 공개' },
  { id: 'season', label: '계절 장면' },
  { id: 'notice', label: '공지' },
];

describe('날짜 문자열', () => {
  it('dayDiff — 달 · 윤년 경계', () => {
    expect(dayDiff('2027-02-28', '2027-03-01')).toBe(1);
    expect(dayDiff('2028-02-28', '2028-03-01')).toBe(2);
    expect(dayDiff('2027-03-10', '2027-03-01')).toBe(-9);
  });
  it('scheduleRange — 처음 달 1일 ~ 마지막 달 끝날', () => {
    expect(scheduleRange(items)).toEqual({ start: '2027-02-01', end: '2027-04-30' });
    expect(scheduleRange([])).toBeNull();
  });
  it('scheduleTicks — 매달 1일 · 매주 월요일', () => {
    expect(scheduleTicks('2027-02-01', '2027-04-30', 'month')).toEqual(['2027-02-01', '2027-03-01', '2027-04-01']);
    expect(scheduleTicks('2027-02-10', '2027-04-30', 'month')).toEqual(['2027-03-01', '2027-04-01']);
    // 2027-03-01 은 월요일
    expect(scheduleTicks('2027-02-27', '2027-03-15', 'week')).toEqual(['2027-03-01', '2027-03-08', '2027-03-15']);
  });
});

describe('packRows — 겹치면 아랫줄', () => {
  it('겹치는 둘은 두 줄, 이어지면 같은 줄', () => {
    const p = packRows(items.filter((x) => x.lane === 'season'));
    expect(p.rows).toBe(2);
    expect([p.row.get('spring'), p.row.get('hanami')]).toEqual([0, 1]);
    const q = packRows([
      { id: 'a', start: '2027-01-01', end: '2027-01-10' },
      { id: 'b', start: '2027-01-11', end: '2027-01-20' },
    ]);
    expect(q.rows).toBe(1);
  });
  it('빈 줄도 한 줄 높이', () => expect(packRows([]).rows).toBe(1));
});

describe('scheduleMove — 키보드', () => {
  const grid = [[items[0]!], [items[1]!, items[2]!], [items[3]!]];
  it('←→ 같은 줄, ↑↓ 시작이 가장 가까운 것, Home · End', () => {
    expect(scheduleMove(grid, 'spring', 'ArrowRight')).toBe('hanami');
    expect(scheduleMove(grid, 'spring', 'ArrowLeft')).toBeNull();
    expect(scheduleMove(grid, 'm1', 'ArrowDown')).toBe('spring');
    expect(scheduleMove(grid, 'hanami', 'ArrowDown')).toBe('notice');
    expect(scheduleMove(grid, 'm1', 'ArrowUp')).toBeNull();
    expect(scheduleMove(grid, 'notice', 'Home')).toBe('m1');
    expect(scheduleMove(grid, 'm1', 'End')).toBe('notice');
  });
  it('빈 줄은 건너뛴다', () => expect(scheduleMove([[items[0]!], [], [items[3]!]], 'm1', 'ArrowDown')).toBe('notice'));
});

describe('서버 그림 — 기기 시각을 읽지 않는다', () => {
  const html = (extra: Record<string, unknown> = {}) => renderToStaticMarkup(h(ScheduleTimeline, { label: '2027년 봄 일정', items, lanes, ...extra }));
  it('today 가 없으면 오늘 선이 없다 (화면이 뜬 뒤에 긋는다)', () => expect(html()).not.toContain('data-today'));
  it('today 를 넘기면 서버에서도 같은 자리에', () => {
    const out = html({ today: '2027-03-10' });
    expect(out).toContain('data-today');
    expect(out).toContain('calc(var(--day) * 37)');
  });
  it('줄마다 목록, 기간마다 읽어 주는 이름 · 하나의 Tab 자리', () => {
    const out = html();
    expect(out.match(/role="list"/g)).toHaveLength(3);
    expect(out).toContain('aria-label="벚꽃 장면, 2027년 3월 25일 ~ 2027년 4월 10일"');
    // 월 · 주 바꾸기(SegmentedControl)를 빼면 Tab 자리는 기간 하나
    expect(html({ showZoom: false }).match(/tabindex="0"/g)).toHaveLength(1);
    expect(out).toContain('2027년 3월');
  });
  it('주 보기는 칸이 넓다', () => {
    expect(html({ defaultZoom: 'week' })).toContain('--day:var(--space-6)');
    expect(html()).toContain('--day:var(--space-1)');
  });
});
