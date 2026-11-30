// 상대 시간 — 지금 시각 · 시간대 · 사전을 받아 같은 글자를 돌려준다. AuditLog 와 RelativeTime 이 같은 계산을 쓴다
import { createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { RelativeTime } from '../src/data-display/RelativeTime.tsx';
import { absoluteDate, clockLabel, dayLabel, dayLabelWithYear, relativeLabel, relativeTime, zoned } from '../src/lib/relativeTime.ts';
import { UI_TEXT } from '../src/lib/uiText.ts';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const html = (el: ReactElement) => renderToStaticMarkup(el);
const ja = (el: ReactElement) => renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: el }));
// 서울 11월 27일 12:00
const now = new Date('2026-11-27T03:00:00Z');
const at = (iso: string) => new Date(iso);

describe('relativeLabel — 방금 · n분 전 · 같은 날 n시간 전 · 어제 · 날짜', () => {
  it('한국어', () => {
    expect(relativeLabel(at('2026-11-27T02:59:30Z'), now, 'Asia/Seoul')).toBe('방금');
    expect(relativeLabel(at('2026-11-27T02:48:00Z'), now, 'Asia/Seoul')).toBe('12분 전');
    expect(relativeLabel(at('2026-11-26T16:00:00Z'), now, 'Asia/Seoul')).toBe('11시간 전');
    // 13시간 전이지만 서울로는 어제 23:00
    expect(relativeLabel(at('2026-11-26T14:00:00Z'), now, 'Asia/Seoul')).toBe('어제');
    expect(relativeLabel(at('2026-11-03T05:00:00Z'), now, 'Asia/Seoul')).toBe('11월 3일');
    expect(relativeLabel(at('2025-11-03T05:00:00Z'), now, 'Asia/Seoul')).toBe('2025년 11월 3일');
  });
  it('시간대가 날짜 경계를 정한다', () => {
    // LA 로는 지금 26일 19:00, 그때 26일 06:00 — 같은 날
    expect(relativeLabel(at('2026-11-26T14:00:00Z'), now, 'America/Los_Angeles')).toBe('13시간 전');
  });
  it('1분 넘게 앞선 시각(기기 시계 어긋남이 아닌 미래)은 날짜로', () => {
    expect(relativeLabel(at('2026-11-27T03:00:30Z'), now, 'Asia/Seoul')).toBe('방금');
    expect(relativeLabel(at('2026-11-28T03:00:00Z'), now, 'Asia/Seoul')).toBe('11월 28일');
  });
  it('일본어', () => {
    expect(relativeLabel(at('2026-11-27T02:48:00Z'), now, 'Asia/Seoul', UI_TEXT.ja)).toBe('12分前');
    expect(relativeLabel(at('2026-11-26T14:00:00Z'), now, 'Asia/Seoul', UI_TEXT.ja)).toBe('昨日');
    expect(relativeLabel(at('2026-11-03T05:00:00Z'), now, 'Asia/Seoul', UI_TEXT.ja)).toBe('11月3日');
    expect(relativeLabel(at('2025-11-03T05:00:00Z'), now, 'Asia/Seoul', UI_TEXT.ja)).toBe('2025年11月3日');
  });
});

describe('absoluteDate — 지금 시각 없이 그릴 수 있는 날짜', () => {
  it('해까지 적는다', () => {
    expect(absoluteDate(at('2026-11-05T15:30:00Z'), 'Asia/Seoul')).toBe('2026년 11월 6일');
    expect(absoluteDate(at('2026-11-05T15:30:00Z'), 'America/Los_Angeles', UI_TEXT.ja)).toBe('2026年11月5日');
  });
  it('zoned 는 해도 돌려준다', () => expect(zoned(at('2026-12-31T15:30:00Z'), 'Asia/Seoul')).toMatchObject({ year: 2027, key: '2027-01-01', time: '00:30' }));
});

describe('AuditLog 와 같은 함수 (lib/relativeTime)', () => {
  it('글자는 옮기기 전과 같다', () => {
    expect(relativeTime(new Date(0), new Date(59e3))).toBe('방금');
    expect(relativeTime(new Date(0), new Date(3599e3))).toBe('59분 전');
    expect(relativeTime(new Date(0), new Date(86399e3))).toBe('23시간 전');
    expect(relativeTime(new Date(0), new Date(3 * 86400e3))).toBe('3일 전');
    expect(dayLabel(at('2026-11-26T14:00:00Z'), now)).toBe('어제');
    expect(dayLabel(at('2026-11-27T00:00:00Z'), now)).toBe('오늘');
    expect(dayLabel(at('2026-11-03T05:00:00Z'), now)).toBe('11월 3일 (화)');
  });
});

describe('RelativeTime — 서버 그림은 기기 시각을 쓰지 않는다', () => {
  it('serverNow 가 없으면 날짜로 (상대 시간은 하이드레이션 뒤)', () => {
    const out = html(h(RelativeTime, { date: '2026-11-27T02:48:00Z' }));
    expect(out).toContain('<time');
    expect(out).toContain('dateTime="2026-11-27T02:48:00.000Z"');
    expect(out).toContain('>2026년 11월 27일<');
    expect(out).toContain('title="2026년 11월 27일 11:48"');
    expect(out).not.toMatch(/전|방금|어제/);
  });
  it('serverNow 를 주면 첫 그림부터 상대 시간', () => {
    expect(html(h(RelativeTime, { date: '2026-11-27T02:48:00Z', serverNow: '2026-11-27T03:00:00Z' }))).toContain('>12분 전<');
  });
  it('화면 언어 · 시간대를 따른다', () => {
    expect(ja(h(RelativeTime, { date: '2026-11-05T15:30:00Z' }))).toContain('>2026年11月6日<');
    expect(html(h(RelativeTime, { date: '2026-11-05T15:30:00Z', timeZone: 'America/Los_Angeles' }))).toContain('>2026년 11월 5일<');
  });
  it('읽을 수 없는 날짜는 그리지 않는다', () => expect(html(h(RelativeTime, { date: 'not a date' }))).toBe(''));
});

describe('clockLabel · dayLabelWithYear', () => {
  it('clockLabel — 오늘 · 어제 · 날짜와 시각', () => {
    expect(clockLabel(at('2026-11-27T01:32:00Z'), now, 'Asia/Seoul')).toBe('오늘 10:32');
    expect(clockLabel(at('2026-11-26T09:20:00Z'), now, 'Asia/Seoul')).toBe('어제 18:20');
    expect(clockLabel(at('2026-11-03T00:10:00Z'), now, 'Asia/Seoul')).toBe('11월 3일 09:10');
    expect(clockLabel(at('2025-11-03T00:10:00Z'), now, 'Asia/Seoul')).toBe('2025년 11월 3일 09:10');
    expect(clockLabel(at('2026-11-26T09:20:00Z'), now, 'Asia/Seoul', UI_TEXT.ja)).toBe('昨日 18:20');
    expect(clockLabel(at('2026-11-03T00:10:00Z'), now, 'Asia/Seoul', UI_TEXT.ja)).toBe('11月3日 09:10');
  });
  it('시간대가 날짜 경계를 정한다', () => {
    // 서울로는 어제 23:00, LA 로는 오늘 06:00
    expect(clockLabel(at('2026-11-26T14:00:00Z'), now, 'Asia/Seoul')).toBe('어제 23:00');
    expect(clockLabel(at('2026-11-26T14:00:00Z'), now, 'America/Los_Angeles')).toBe('오늘 06:00');
  });
  it('dayLabelWithYear — 해가 다를 때만 연도를 붙인다', () => {
    expect(dayLabelWithYear(at('2026-11-03T05:00:00Z'), now, 'Asia/Seoul')).toBe(dayLabel(at('2026-11-03T05:00:00Z'), now, 'Asia/Seoul'));
    expect(dayLabelWithYear(at('2026-11-27T01:00:00Z'), now, 'Asia/Seoul')).toBe('오늘');
    expect(dayLabelWithYear(at('2025-11-03T05:00:00Z'), now, 'Asia/Seoul')).toBe('2025년 11월 3일 (월)');
    expect(dayLabelWithYear(at('2025-11-03T05:00:00Z'), now, 'Asia/Seoul', UI_TEXT.ja)).toBe('2025年11月3日(月)');
    expect(dayLabelWithYear(at('2025-11-03T05:00:00Z'), null, 'Asia/Seoul')).toBe(dayLabel(at('2025-11-03T05:00:00Z'), null, 'Asia/Seoul'));
  });
});
