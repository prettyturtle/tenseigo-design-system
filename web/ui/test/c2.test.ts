// 새 부품 C2 — 스티커 수첩 · 오늘의 일과 · 축하 카드 · 레이더 그래프, 보건실 쉬는 날 · 내 답 줄 (DOM 없이 보는 순수 계산과 서버 그림)
import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CalendarHeatmap } from '../src/data-display/CalendarHeatmap.tsx';
import { radarPoint, radarPolygon, radarRings, RadarChart } from '../src/data-display/RadarChart.tsx';
import { DailySchedule, scheduleText } from '../src/learning/DailySchedule.tsx';
import { answerDiff, closestAnswer } from '../src/learning/FeedbackSheet.tsx';
import { shareFileName, shareMethod, wrapLines } from '../src/learning/ShareCard.tsx';
import { stickerLabel, StickerBook } from '../src/learning/StickerBook.tsx';
import { StreakCounter } from '../src/learning/StreakCounter.tsx';
import { UI_TEXT } from '../src/lib/uiText.ts';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);
const ko = UI_TEXT.ko;

describe('RadarChart 계산', () => {
  it('첫 축은 위, 시계 방향으로 돈다', () => {
    expect(radarPoint(0, 4, 1, 10, 50, 50)).toEqual([50, 40]);
    expect(radarPoint(1, 4, 1, 10, 50, 50)).toEqual([60, 50]);
    expect(radarPoint(2, 4, 0.5, 10, 50, 50)).toEqual([50, 55]);
  });
  it('값은 0..max 로 자르고 숫자가 아니면 0', () => {
    expect(radarPolygon([5, 10, Number.NaN, -3], 5, 10, 50, 50)).toBe('50,40 60,50 50,50 50,50');
  });
  it('눈금 — 정수 max 가 10 이하면 한 칸씩, 아니면 4칸', () => {
    expect(radarRings(5)).toEqual([1, 2, 3, 4, 5]);
    expect(radarRings(100)).toEqual([25, 50, 75, 100]);
    expect(radarRings(100, 2)).toEqual([50, 100]);
  });
  it('보이지 않는 표로 값을 읽어 준다 (지난 학기와 함께)', () => {
    const out = html(
      createElement(RadarChart, {
        axes: ['듣기', '말하기', '읽기'],
        series: [
          { name: '이번 학기', values: [4, 3, 5] },
          { name: '지난 학기', values: [3, 3, 4] },
        ],
        max: 5,
        label: '기술별 성적',
      }),
    );
    expect(out).toContain('<table class="sr-only">');
    expect(out).toContain('<caption>기술별 성적</caption>');
    expect(out).toContain('<th scope="col">지난 학기</th>');
    expect(out).toMatch(/<th scope="row">말하기<\/th><td>3<\/td><td>3<\/td>/);
  });
});

describe('StickerBook', () => {
  it('받은 스티커 — 이름 · 연도 · 새 스티커', () => {
    expect(stickerLabel({ name: '칠석', earned: true, year: 2027, isNew: true }, ko)).toBe(`칠석, 2027${ko.stickerYear.replace('{year}', '')}, ${ko.stickerNew}`);
  });
  it('못 받은 스티커 — 이름 대신 안내', () => {
    expect(stickerLabel({ name: '첫 주 개근', earned: false, hint: '7일 연속 등교하면 받아요' }, ko)).toBe(`${ko.stickerLocked}, 7일 연속 등교하면 받아요`);
  });
  it('몇 개 받았는지 읽어 준다', () => {
    const out = html(
      createElement(StickerBook, {
        stickers: [
          { id: 'a', name: '첫 만남', art: '/a.png', earned: true },
          { id: 'b', name: '첫 주 개근', art: '/b.png', earned: false },
        ],
      }),
    );
    expect(out).toContain(`aria-label="${ko.stickerBook}, ${ko.stickerCount.replace('{total}', '2').replace('{n}', '1')}"`);
  });
});

describe('DailySchedule', () => {
  it('칸 이름은 사전에서, 넘긴 글자가 이긴다', () => {
    expect(scheduleText({ id: 'morning', done: false }, ko)).toEqual({ label: ko.scheduleMorning, hint: ko.scheduleMorningHint });
    expect(scheduleText({ id: 'class', done: false, label: '1교시', hint: '장면 1/2' }, ko)).toEqual({ label: '1교시', hint: '장면 1/2' });
  });
  it('다 채우면 「참 잘했어요」', () => {
    const slots = [
      { id: 'morning', done: true },
      { id: 'class', done: true },
      { id: 'after', done: true },
    ] as const;
    expect(html(createElement(DailySchedule, { slots: [...slots] }))).toContain(ko.scheduleAllDone);
    expect(html(createElement(DailySchedule, { slots: [{ id: 'morning', done: true }, { id: 'class', done: false }, { id: 'after', done: false }] }))).not.toContain(ko.scheduleAllDone);
  });
});

describe('ShareCard 계산', () => {
  it('글자 수로 줄을 나눈다 — 전각 1, 반각 0.5', () => {
    expect(wrapLines('가나다라마바', 4)).toEqual(['가나다라', '마바']);
    expect(wrapLines('abcdefgh가', 4)).toEqual(['abcdefgh', '가']);
    expect(wrapLines('한 학기 동안 하루도 빠지지 않았어요', 8)).toEqual(['한 학기 동안', '하루도 빠지지', '않았어요']);
  });
  it('파일 공유가 되면 공유, 아니면 내려받기', () => {
    const file = new File(['x'], 'a.png', { type: 'image/png' });
    expect(shareMethod({ canShare: () => true, share: async () => {} }, file)).toBe('share');
    expect(shareMethod({ canShare: () => false, share: async () => {} }, file)).toBe('download');
    expect(shareMethod({}, file)).toBe('download');
    expect(shareMethod(undefined, file)).toBe('download');
  });
  it('파일 이름에서 쓸 수 없는 글자를 뺀다', () => {
    expect(shareFileName('졸업장 / 하루')).toBe('졸업장-하루.png');
    expect(shareFileName('')).toBe('tenseigo.png');
  });
});

describe('보건실 쉬는 날', () => {
  it('StreakCounter — 이번 주 칸에 보건실 표시와 읽어 주는 글', () => {
    const out = html(createElement(StreakCounter, { days: 8, variant: 'card', week: [true, 'rest', true, null, null, null, null], today: 2 }));
    expect(out).toContain(`火, ${ko.restDay}`);
    expect(out).toContain('lucide-bandage');
  });
  it('CalendarHeatmap — 그날 칸과 범례', () => {
    const month = html(createElement(CalendarHeatmap, { data: [], month: '2026-11', today: '2026-11-20', restDays: ['2026-11-04'] }));
    expect(month).toContain(`, ${ko.restDay}`);
    expect(month).toContain('lucide-bandage');
    const weeks = html(createElement(CalendarHeatmap, { data: [], layout: 'weeks', weeks: 4, today: '2026-11-20', restDays: ['2026-11-04', '2026-11-05'] }));
    expect(weeks).toContain(ko.restDay);
  });
});

describe('FeedbackSheet 내 답', () => {
  it('다른 글자만 칠한다 — 내 답은 빠지거나 틀린 곳, 정답은 고칠 곳', () => {
    expect(answerDiff('おつかれ', 'おつかれさま')).toEqual({ mine: [], correct: [{ start: 4, end: 6 }] });
    expect(answerDiff('ありがとう', 'ありがと')).toEqual({ mine: [{ start: 4, end: 5 }], correct: [] });
    expect(answerDiff('こんばんわ', 'こんばんは')).toEqual({ mine: [{ start: 4, end: 5 }], correct: [{ start: 4, end: 5 }] });
  });
  it('가나로 쓴 답은 정답의 읽기(가나)와 견준다 — 한자를 가나로 쓴 것은 틀린 곳이 아니다', () => {
    expect(closestAnswer('おつかれさまでした！', 'お{疲|つか}れ{様|さま}です！')).toBe('おつかれさまです！');
    expect(closestAnswer('お疲れ様でした！', 'お{疲|つか}れ{様|さま}です！')).toBe('お疲れ様です！');
  });
});
