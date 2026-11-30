// 넓힌 부품(StreakCounter · CalendarHeatmap)은 새 속성을 안 쓰면 서버 그림이 넓히기 전과 글자 하나까지 같아야 한다.
// 스냅숏은 넓히기 전에 찍어 두었다 — 바뀌면 기존 화면이 달라진 것이다
import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CalendarHeatmap } from '../src/data-display/CalendarHeatmap.tsx';
import { StreakCounter } from '../src/learning/StreakCounter.tsx';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);
const noop = () => {};

describe('새 속성을 안 쓰면 그대로', () => {
  it('StreakCounter badge · card', () => {
    expect(html(createElement(StreakCounter, { days: 5 }))).toMatchSnapshot();
    expect(html(createElement(StreakCounter, { days: 12, todayDone: true, variant: 'card', week: [true, true, false, true, null, null, null], today: 3 }))).toMatchSnapshot();
  });
  it('CalendarHeatmap month · weeks', () => {
    const data = [
      { date: '2026-11-02', value: 10 },
      { date: '2026-11-03', value: 20 },
      { date: '2026-11-05', value: 40 },
    ];
    expect(html(createElement(CalendarHeatmap, { data, month: '2026-11', today: '2026-11-20' }))).toMatchSnapshot();
    expect(html(createElement(CalendarHeatmap, { data, month: '2026-11', today: '2026-11-20', onSelect: noop, selected: '2026-11-03' }))).toMatchSnapshot();
    expect(html(createElement(CalendarHeatmap, { data, layout: 'weeks', weeks: 4, today: '2026-11-20' }))).toMatchSnapshot();
  });
});
