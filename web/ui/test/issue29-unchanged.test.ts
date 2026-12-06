// #29(카드 안 그래프 말풍선이 잘림) — 그래프 몸체 마크업이 그대로인지만 본다: 가리키지 않은 그래프의 서버 그림은 글자 하나까지 같아야 한다.
// 말풍선은 가리켰을 때만 그려져 서버 그림에 없으므로 말풍선 자체의 회귀는 여기서 잡지 못한다 — issue29.test.ts 와 스모크(그래프 말풍선)가 맡는다.
// 스냅숏은 고치기 전(0.10.0)에 찍어 두었다 — 바뀌면 기존 화면이 달라진 것이다 (스냅숏 이름이 바뀌지 않게 describe · it 이름은 그대로 둔다)
import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BarChart } from '../src/backoffice/BarChart.tsx';
import { FunnelChart } from '../src/backoffice/FunnelChart.tsx';
import { HeatmapGrid } from '../src/backoffice/HeatmapGrid.tsx';
import { LineChart } from '../src/backoffice/LineChart.tsx';
import { ScatterChart } from '../src/backoffice/ScatterChart.tsx';
import { ScheduleTimeline } from '../src/backoffice/ScheduleTimeline.tsx';
import { UptimeBars } from '../src/backoffice/UptimeBars.tsx';
import { Card } from '../src/data-display/Card.tsx';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);
const days = [
  { date: '2026-11-25', status: 'ok' as const, uptime: 1 },
  { date: '2026-11-26', status: 'degraded' as const, uptime: 0.98, note: '음성 생성 지연' },
  { date: '2026-11-27', status: 'down' as const, uptime: 0.9 },
  { date: '2026-11-28', status: 'none' as const },
];

describe('#29 — 가리키지 않은 그래프는 전과 같다 (서버 그림)', () => {
  it('UptimeBars — 그대로 · 카드 맨 아래', () => {
    expect(html(h(UptimeBars, { label: '예약 앱', days }))).toMatchSnapshot();
    expect(html(h(Card, { title: '서비스 상태', children: h(UptimeBars, { label: '예약 앱', days }) }))).toMatchSnapshot();
  });
  it('FunnelChart · HeatmapGrid · ScatterChart', () => {
    expect(html(h(FunnelChart, { label: '가입 깔때기', steps: [{ label: '가입', value: 100 }, { label: '결제', value: 20 }] }))).toMatchSnapshot();
    expect(html(h(HeatmapGrid, { label: '요일별', rows: ['월', '화'], columns: ['0시', '1시'], values: [[0, 3], [6, 1]], unit: '명' }))).toMatchSnapshot();
    expect(html(h(ScatterChart, { label: '산점', xLabel: 'x', yLabel: 'y', series: [{ name: '중1', points: [{ x: 1, y: 2, label: '하루' }] }] }))).toMatchSnapshot();
  });
  it('BarChart · LineChart · ScheduleTimeline', () => {
    expect(html(h(BarChart, { label: '요일별', data: [{ label: '월', value: 3 }, { label: '화', value: 5 }] }))).toMatchSnapshot();
    expect(html(h(LineChart, { label: '추세', labels: ['1', '2', '3'], series: [{ name: '활성', values: [1, 2, 3] }] }))).toMatchSnapshot();
    expect(html(h(ScheduleTimeline, { label: '일정', items: [{ id: 'a', label: '봄 장면', start: '2027-03-02', end: '2027-03-20' }], today: '2027-03-12' }))).toMatchSnapshot();
  });
});
