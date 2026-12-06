// #29 — 그래프 말풍선(ChartTooltip)이 overflow 를 가린 조상(카드 등)에 잘리지 않는다.
// 최상위 층(popover="manual")에 올리고, 자리는 지금처럼 그래프 칸 기준으로 셈한다 — 자리가 넉넉하면 전과 같은 자리
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ChartTooltip, placeChartTooltip } from '../src/backoffice/ChartTooltip.tsx';

const box = { top: 300, left: 40 };
const base = { box, width: 400, height: 70, viewportHeight: 900, viewportWidth: 1440 };

describe('placeChartTooltip — 자리 셈', () => {
  it('아래가 넉넉하면 전과 같은 자리 (칸 원점 + 가리킨 점, 좌우는 칸 안으로)', () => {
    expect(placeChartTooltip({ ...base, x: 200, y: 36 })).toEqual({ top: 336, left: 40 + 200 - 80 });
    expect(placeChartTooltip({ ...base, x: 10, y: 36 })).toEqual({ top: 336, left: 40 });
    expect(placeChartTooltip({ ...base, x: 395, y: 36 })).toEqual({ top: 336, left: 40 + 400 - 160 });
    // above 를 줘도 자리가 있으면 그대로
    expect(placeChartTooltip({ ...base, x: 200, y: 36, above: -4 })).toEqual({ top: 336, left: 160 });
  });
  it('화면 아래로 넘치면 above 자리(말풍선 아래 끝)로 올린다', () => {
    const low = { ...base, box: { top: 860, left: 40 } };
    expect(placeChartTooltip({ ...low, x: 200, y: 36, above: -4 })).toEqual({ top: 860 - 4 - 70, left: 160 });
  });
  it('칸이 화면 밖까지 넓으면(옆으로 굴리는 칸) 화면 안으로 당긴다 — 화면 안이면 그대로', () => {
    const wide = { ...base, box: { top: 300, left: -200 }, width: 1300, viewportWidth: 390 };
    expect(placeChartTooltip({ ...wide, x: 520, y: 36 })).toEqual({ top: 336, left: 390 - 160 });
    expect(placeChartTooltip({ ...wide, x: 150, y: 36 })).toEqual({ top: 336, left: 0 });
    expect(placeChartTooltip({ ...wide, x: 400, y: 36 })).toEqual({ top: 336, left: 120 });
  });
  it('above 가 없거나 위가 더 좁으면 뒤집지 않는다', () => {
    const low = { ...base, box: { top: 860, left: 40 } };
    expect(placeChartTooltip({ ...low, x: 200, y: 36 })).toEqual({ top: 896, left: 160 });
    const short = { ...base, viewportHeight: 120, box: { top: 20, left: 40 } };
    expect(placeChartTooltip({ ...short, x: 200, y: 36, above: -4 })).toEqual({ top: 56, left: 160 });
  });
});

describe('ChartTooltip — 서버 그림', () => {
  const out = renderToStaticMarkup(h(ChartTooltip, { x: 100, y: 36, width: 400, title: '2026년 11월 27일', children: '장애' }));
  it('최상위 층에 올라가는 고정 말풍선 — 조상의 overflow 에 잘리지 않는다', () => {
    expect(out).toContain('popover="manual"');
    // z-10 은 Popover API 가 없는 브라우저에서 층 대신 고정 위치로 뜰 때 이웃 그래프에 덮이지 않게 (층 안에서는 쓰이지 않는다)
    expect(out).toMatch(/<div aria-hidden="true" popover="manual" class="pointer-events-none fixed inset-auto z-10 m-0 /);
  });
  it('모양은 그대로 (폭 · 면 · 글 · 그림자 · 테두리)', () => {
    expect(out).toContain('w-40 overflow-visible rounded-sm border-0 bg-surface-raised px-2.5 py-2 text-caption text-text shadow-2 ring-1 ring-border');
    expect(out).toContain('<span class="mb-1 block font-semibold">2026년 11월 27일</span><span class="flex flex-col gap-0.5">장애</span>');
  });
  it('자리 기준점 — 전의 말풍선처럼 그래프 칸 왼쪽 위에 놓인 빈 점', () => {
    expect(out.startsWith('<span aria-hidden="true" class="pointer-events-none absolute top-0 left-0"></span>')).toBe(true);
  });
});
