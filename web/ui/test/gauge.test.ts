// Gauge — 범위 안의 값을 반원으로. role=meter 로 읽힌다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Gauge, gaugePoint, gaugeRatio } from '../src/feedback/Gauge.tsx';

describe('gaugeRatio', () => {
  it('범위 안의 비율', () => {
    expect(gaugeRatio(50, 0, 100)).toBe(0.5);
    expect(gaugeRatio(30, 20, 40)).toBe(0.5);
  });
  it('범위 밖은 끝으로 자른다', () => {
    expect(gaugeRatio(-5, 0, 100)).toBe(0);
    expect(gaugeRatio(150, 0, 100)).toBe(1);
  });
  it('범위가 없으면(max ≤ min) · 숫자가 아니면 0', () => {
    expect(gaugeRatio(5, 10, 10)).toBe(0);
    expect(gaugeRatio(Number.NaN, 0, 100)).toBe(0);
  });
});

describe('gaugePoint — 0 은 왼쪽 끝, 0.5 는 맨 위, 1 은 오른쪽 끝', () => {
  const near = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    expect(a.x).toBeCloseTo(b.x, 6);
    expect(a.y).toBeCloseTo(b.y, 6);
  };
  it('세 점', () => {
    near(gaugePoint(0, 50, 50, 40), { x: 10, y: 50 });
    near(gaugePoint(0.5, 50, 50, 40), { x: 50, y: 10 });
    near(gaugePoint(1, 50, 50, 40), { x: 90, y: 50 });
  });
});

describe('Gauge 서버 그림', () => {
  it('role=meter · 이름 · 최소 · 최대 · 지금 값 (범위 밖 값은 잘라서)', () => {
    const html = renderToStaticMarkup(h(Gauge, { value: 120, label: '말하기 점수' }));
    expect(html).toContain('role="meter"');
    expect(html).toContain('aria-label="말하기 점수"');
    expect(html).toContain('aria-valuemin="0"');
    expect(html).toContain('aria-valuemax="100"');
    expect(html).toContain('aria-valuenow="100"');
  });
  it('읽어 주는 값을 줄 수 있고, 가운데 글자도 같다', () => {
    const html = renderToStaticMarkup(h(Gauge, { value: 72, label: '말하기 점수', valueText: '72점' }));
    expect(html).toContain('aria-valuetext="72점"');
    expect(html).toContain('>72점<');
  });
  it('기준 눈금은 범위 안의 것만 그린다', () => {
    const html = renderToStaticMarkup(h(Gauge, { value: 40, label: 'x', thresholds: [60, 80, 200] }));
    expect(html.match(/data-threshold/g)?.length).toBe(2);
  });
  it('최소 · 최대 글자 (기본 숫자, 바꿀 수 있음)', () => {
    const html = renderToStaticMarkup(h(Gauge, { value: 3, min: 1, max: 5, label: 'x', minLabel: '쉬움', maxLabel: '어려움' }));
    expect(html).toContain('쉬움');
    expect(html).toContain('어려움');
    expect(renderToStaticMarkup(h(Gauge, { value: 3, min: 1, max: 5, label: 'x' }))).toMatch(/>1<.*>5</);
  });
});
