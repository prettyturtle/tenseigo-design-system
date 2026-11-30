// 보강 V3(그래프 · 표 · 일정 · 재생 · 코드 · 진행) — 새 속성을 안 쓰면 서버 그림이 전과 같아야 한다. 고치기 전에 찍은 스냅숏과 비교
import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AudioClipPlayer } from '../src/backoffice/AudioClipPlayer.tsx';
import { BarChart } from '../src/backoffice/BarChart.tsx';
import { DataTable } from '../src/backoffice/DataTable.tsx';
import { LineChart } from '../src/backoffice/LineChart.tsx';
import { ScheduleTimeline } from '../src/backoffice/ScheduleTimeline.tsx';
import { CodeBlock } from '../src/data-display/CodeBlock.tsx';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '../src/data-display/Table.tsx';
import { Progress } from '../src/feedback/Progress.tsx';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);

type Row = { id: string; name: string; n: number };
const rows: Row[] = Array.from({ length: 30 }, (_, i) => ({ id: `r${i}`, name: `장면 ${i}`, n: i * 3 }));
const columns = [
  { key: 'name', header: '이름', sortable: true },
  { key: 'n', header: '대사 수', align: 'end' as const, width: 96 },
];

describe('보강 V3 — 새 속성 없이 그리면 전과 같다 (서버 그림)', () => {
  it('BarChart · LineChart', () => {
    const data = [
      { label: '월', value: 3 },
      { label: '화', value: 5, tone: 'neutral' as const },
    ];
    expect(html(h(BarChart, { label: '요일별', data }))).toMatchSnapshot();
    expect(html(h(LineChart, { label: '추세', labels: ['1', '2', '3'], series: [{ name: '활성', values: [1, 2, 3] }] }))).toMatchSnapshot();
    expect(
      html(
        h(LineChart, {
          label: '추세',
          labels: ['1', '2', '3'],
          series: [
            { name: '활성', values: [1, 2, 3] },
            { name: '완료', values: [0, 1, 2], tone: 'success' },
          ],
        }),
      ),
    ).toMatchSnapshot();
  });
  it('DataTable 쪽 나누기 · 높이 고정', () => {
    expect(html(h(DataTable<Row>, { label: '장면', columns, rows, rowId: (r) => r.id }))).toMatchSnapshot();
    expect(html(h(DataTable<Row>, { label: '장면', columns, rows, rowId: (r) => r.id, height: 240, selectable: true }))).toMatchSnapshot();
  });
  it('ScheduleTimeline', () => {
    const items = [
      { id: 'a', label: '봄 장면', start: '2027-03-02', end: '2027-03-20' },
      { id: 'b', label: '공지', start: '2027-03-10', end: '2027-04-02', tone: 'warning' as const },
    ];
    expect(html(h(ScheduleTimeline, { label: '일정', items, today: '2027-03-12' }))).toMatchSnapshot();
    expect(html(h(ScheduleTimeline, { label: '일정', items, today: '2027-03-12', onItemSelect: () => {}, zoom: 'week' }))).toMatchSnapshot();
  });
  it('AudioClipPlayer 보통 · 한 줄', () => {
    const p = { label: '대사 3 음성', src: '/a.mp3', peaks: [0.2, 0.8, 0.5], duration: 3.2, score: 0.9, expected: 'こんにちは', transcript: 'こんにちわ', voice: '미오' };
    expect(html(h(AudioClipPlayer, p))).toMatchSnapshot();
    expect(html(h(AudioClipPlayer, { ...p, compact: true, onRegenerate: () => {} }))).toMatchSnapshot();
  });
  it('CodeBlock', () => {
    const code = 'const a = 1;\nconst b = 2;';
    expect(html(h(CodeBlock, { code, lang: 'ts' }))).toMatchSnapshot();
    expect(html(h(CodeBlock, { code, lang: 'ts', lineNumbers: true, wrapToggle: true }))).toMatchSnapshot();
  });
  it('Progress 막대 · 고리', () => {
    expect(html(h(Progress, { label: '수업 진행', value: 3, max: 8, showLabel: true }))).toMatchSnapshot();
    expect(html(h(Progress, { label: '수업 진행', value: 30, variant: 'ring' }))).toMatchSnapshot();
    expect(html(h(Progress, { label: '수업 진행', indeterminate: true }))).toMatchSnapshot();
  });
  it('Table', () => {
    expect(
      html(
        h(Table, {
          caption: '표',
          zebra: true,
          children: [
            h(TableHead, { key: 'h', children: h(TableRow, null, h(TableHeaderCell, null, '이름'), h(TableHeaderCell, { numeric: true }, '수')) }),
            h(TableBody, { key: 'b', children: h(TableRow, null, h(TableHeaderCell, { scope: 'row' }, '가'), h(TableCell, { numeric: true }, '1')) }),
          ],
        }),
      ),
    ).toMatchSnapshot();
  });
});
