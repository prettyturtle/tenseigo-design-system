// FunnelChart · BarList — 전환율 계산 · 순위 매기기 · 서버 그림(숨은 표 · 순서 있는 목록 · 언어를 정한 숫자)
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BarList, rankBars } from '../src/backoffice/BarList.tsx';
import { FunnelChart, funnelRates } from '../src/backoffice/FunnelChart.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const steps = [
  { label: '가입', value: 1200 },
  { label: '첫 수업', value: 900 },
  { label: '결제', value: 180 },
];

describe('funnelRates', () => {
  it('막대 길이 · 첫 단계 대비 · 이전 단계 대비', () => {
    const r = funnelRates(steps);
    expect(r.map((x) => x.ratio)).toEqual([1, 0.75, 0.15]);
    expect(r.map((x) => x.fromFirst)).toEqual([1, 0.75, 0.15]);
    expect(r.map((x) => x.fromPrev)).toEqual([null, 0.75, 0.2]);
  });
  it('0 으로 나누지 않는다', () => {
    const r = funnelRates([{ label: 'a', value: 0 }, { label: 'b', value: 0 }]);
    expect(r.map((x) => [x.ratio, x.fromFirst, x.fromPrev])).toEqual([[0, null, null], [0, null, null]]);
    expect(funnelRates([])).toEqual([]);
  });
});

describe('FunnelChart 서버 그림', () => {
  const html = renderToStaticMarkup(h(FunnelChart, { label: '가입 깔때기', steps }));
  it('숨은 표에 단계 · 수 · 전환율, 첫 단계의 이전 대비는 —', () => {
    expect(html).toContain('<caption>가입 깔때기</caption>');
    expect(html).toContain('1,200');
    expect(html).toContain('20%');
    expect(html).toContain('<td>—</td>');
    expect(html).toContain('role="img"');
  });
  it('막대 길이는 비율(%)로 — 잰 너비 없이 같은 그림', () => {
    expect(html).toContain('width:75%');
    expect(html).toContain('width:15%');
  });
  it('일본어 화면', () => {
    const ja = renderToStaticMarkup(h(UiTextProvider, { locale: 'ja-JP', children: h(FunnelChart, { label: 'x', steps: [{ label: 'a', value: 1 }] }) }));
    expect(ja).not.toMatch(/[가-힣]/);
  });
});

describe('rankBars', () => {
  const items = [
    { label: '학교', value: 12 },
    { label: '선생님', value: 30 },
    { label: '숙제', value: 30 },
    { label: '교실', value: 5 },
  ];
  it('큰 값부터, 같은 값은 같은 순위, limit 개만, 가장 큰 값이 1', () => {
    const r = rankBars(items, { limit: 3 });
    expect(r.map((x) => [x.label, x.rank, x.ratio])).toEqual([
      ['선생님', 1, 1],
      ['숙제', 1, 1],
      ['학교', 3, 0.4],
    ]);
  });
  it('sort=false 면 받은 차례, 순위는 자리', () => expect(rankBars(items, { sort: false }).map((x) => x.rank)).toEqual([1, 2, 3, 4]));
  it('값이 모두 0 이면 막대 0', () => expect(rankBars([{ label: 'a', value: 0 }]).map((x) => x.ratio)).toEqual([0]));
});

describe('BarList 서버 그림', () => {
  it('순서 있는 목록 · 링크 · 언어를 정한 숫자', () => {
    const out = renderToStaticMarkup(h(BarList, { label: '많이 틀린 단어', items: [{ label: '先生', value: 1234, href: '/vocab/sensei', lang: 'ja' }, { label: '学校', value: 99 }] }));
    expect(out).toContain('<ol aria-label="많이 틀린 단어"');
    expect(out).toContain('href="/vocab/sensei"');
    expect(out).toContain('1,234');
    expect(out).toContain('lang="ja"');
    const de = renderToStaticMarkup(h(BarList, { label: 'x', locale: 'de-DE', items: [{ label: 'a', value: 1234 }] }));
    expect(de).toContain('1.234');
  });
  it('줄이 없으면 empty, 그것도 없으면 아무것도 그리지 않는다', () => {
    expect(renderToStaticMarkup(h(BarList, { label: 'x', items: [] }))).toBe('');
    expect(renderToStaticMarkup(h(BarList, { label: 'x', items: [], empty: '아직 기록이 없어요' }))).toContain('아직 기록이 없어요');
  });
});
