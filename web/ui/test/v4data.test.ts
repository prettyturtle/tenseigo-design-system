// 보강 V4 새 부품 — Timeline · HeatmapGrid · ScatterChart · UptimeBars (계산 도우미와 서버 그림)
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { autoThresholds, heatmapKey as gridKey, HeatmapGrid } from '../src/backoffice/HeatmapGrid.tsx';
import { nearestPoint, ScatterChart, scatterOrder } from '../src/backoffice/ScatterChart.tsx';
import { uptimeCounts, uptimeRateOf, UptimeBars } from '../src/backoffice/UptimeBars.tsx';
import { Timeline } from '../src/data-display/Timeline.tsx';

const html = (node: unknown) => renderToStaticMarkup(node as never);

describe('Timeline', () => {
  const items = [
    { id: 'a', time: '09:12', dateTime: '2026-11-27T09:12:00+09:00', title: '주문했어요', tone: 'accent' as const },
    { id: 'b', time: '10:40', title: '배송을 시작했어요', description: '우체국 택배', tone: 'success' as const },
    { id: 'c', title: '도착 예정' },
  ];
  it('세로 줄은 마지막 항목 아래에 없다 · 시각 칸은 time 이 있는 항목만', () => {
    const out = html(h(Timeline, { items, label: '배송 기록' }));
    expect(out).toContain('<ol aria-label="배송 기록" class="relative">');
    expect(out.match(/w-px bg-border/g)).toHaveLength(2);
    expect(out).toContain('<time dateTime="2026-11-27T09:12:00+09:00"');
    expect(out).toContain('bg-success-soft text-success');
    expect(out).toContain('우체국 택배');
  });
  it('어느 항목에도 time 이 없으면 시각 칸을 두지 않는다', () => {
    const out = html(h(Timeline, { items: [{ id: 'x', title: '가' }, { id: 'y', title: '나' }] }));
    expect(out).not.toContain('grid-cols-[calc(var(--spacing)*12)_calc(var(--spacing)*7)_minmax(0,1fr)]');
    expect(out).toContain('grid-cols-[calc(var(--spacing)*7)_minmax(0,1fr)]');
  });
});

describe('HeatmapGrid', () => {
  it('autoThresholds — 가장 큰 값의 1/3 · 2/3 (올림), 값이 없으면 [1, 2]', () => {
    expect(autoThresholds([[0, 3], [9, 6]])).toEqual([3, 6]);
    expect(autoThresholds([[10]])).toEqual([4, 7]);
    expect(autoThresholds([])).toEqual([1, 2]);
  });
  it('heatmapKey — 화살표로 칸 이동, 끝에서 멈춤, Home · End 는 줄의 처음 · 끝', () => {
    expect(gridKey('ArrowRight', null, 7, 24)).toEqual({ r: 0, c: 0 });
    expect(gridKey('ArrowRight', { r: 1, c: 23 }, 7, 24)).toEqual({ r: 1, c: 23 });
    expect(gridKey('ArrowDown', { r: 1, c: 5 }, 7, 24)).toEqual({ r: 2, c: 5 });
    expect(gridKey('ArrowUp', { r: 0, c: 5 }, 7, 24)).toEqual({ r: 0, c: 5 });
    expect(gridKey('End', { r: 3, c: 5 }, 7, 24)).toEqual({ r: 3, c: 23 });
    expect(gridKey('Home', { r: 3, c: 5 }, 7, 24)).toEqual({ r: 3, c: 0 });
    expect(gridKey('a', { r: 3, c: 5 }, 7, 24)).toBeUndefined();
  });
  it('서버 그림 — 칸마다 단계 색 · 숨은 표 · 범례', () => {
    const out = html(h(HeatmapGrid, { label: '요일별 시간대 학습', rows: ['월', '화'], columns: ['0시', '1시', '2시'], values: [[0, 3, 9], [6, 1, 0]], unit: '명' }));
    expect(out).toContain('aria-label="요일별 시간대 학습 — 화살표 키로 칸마다 값을 봅니다"');
    expect(out.match(/data-cell="\d-\d"/g)).toHaveLength(6);
    expect(out).toContain('bg-accent-strong text-on-accent');
    expect(out).toContain('<th scope="row">월</th><td>0명</td><td>3명</td><td>9명</td>');
    expect(out).toContain('적게');
  });
});

describe('ScatterChart', () => {
  const series = [
    { name: '중1', points: [{ x: 30, y: 80, label: '하루' }, { x: 10, y: 60, label: '아오이' }] },
    { name: '중2', points: [{ x: 10, y: 40, label: '켄' }] },
  ];
  it('scatterOrder — x 다음 y 순서 (키보드 차례)', () => {
    expect(scatterOrder(series).map((p) => p.point.label)).toEqual(['켄', '아오이', '하루']);
  });
  it('nearestPoint — 반지름 안의 가장 가까운 점, 없으면 null', () => {
    const pts = [{ px: 10, py: 10 }, { px: 50, py: 50 }];
    expect(nearestPoint(pts, 14, 12, 24)).toBe(0);
    expect(nearestPoint(pts, 48, 60, 24)).toBe(1);
    expect(nearestPoint(pts, 200, 200, 24)).toBeNull();
  });
  it('서버 그림 — 숨은 표(계열 · 이름 · 두 축) · 여러 계열이면 범례', () => {
    const out = html(h(ScatterChart, { label: '학습 시간과 정답률', xLabel: '학습 시간(분)', yLabel: '정답률(%)', series }));
    expect(out).toContain('<th scope="col">학습 시간(분)</th><th scope="col">정답률(%)</th>');
    expect(out).toContain('<td>중2</td><th scope="row">켄</th><td>10</td><td>40</td>');
    expect(out).toMatch(/<ul class="mb-2[^"]*" aria-hidden="true">/);
  });
});

describe('UptimeBars', () => {
  const days = [
    { date: '2026-11-25', status: 'ok' as const, uptime: 1 },
    { date: '2026-11-26', status: 'degraded' as const, uptime: 0.98, note: '음성 생성 지연' },
    { date: '2026-11-27', status: 'down' as const, uptime: 0.9 },
    { date: '2026-11-28', status: 'none' as const },
  ];
  it('uptimeCounts · uptimeRateOf — 기록 없는 날은 가동률에서 뺀다', () => {
    expect(uptimeCounts(days)).toEqual({ ok: 1, degraded: 1, down: 1, none: 1 });
    expect(uptimeRateOf(days)).toBeCloseTo(0.96);
    expect(uptimeRateOf([{ date: '2026-11-28', status: 'none' }])).toBeNull();
  });
  it('서버 그림 — 요약을 이름으로 읽고, 날마다 막대 · 숨은 표', () => {
    const out = html(h(UptimeBars, { label: '예약 앱', days }));
    expect(out).toContain('예약 앱, 최근 4일 — 정상 1일, 성능 저하 1일, 장애 1일');
    expect(out.match(/data-day="true"/g)).toHaveLength(4);
    expect(out).toContain('bg-danger');
    expect(out).toContain('<th scope="row">2026년 11월 26일</th><td>성능 저하 · 음성 생성 지연</td>');
    expect(out).toContain('가동률 96%');
  });
});
