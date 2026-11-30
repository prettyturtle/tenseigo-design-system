// Rating — 별 채움 계산 · 키보드 · 서버 그림의 접근성 속성
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Rating, ratingKey, starFill } from '../src/inputs/Rating.tsx';

const html = (props: Parameters<typeof Rating>[0]) => renderToStaticMarkup(createElement(Rating, props));

describe('starFill — 읽기 전용은 0.5 단위로', () => {
  const row = (v: number, max = 5) => Array.from({ length: max }, (_, i) => starFill(v, i));
  it('3.5 → 별 셋 반', () => expect(row(3.5)).toEqual([1, 1, 1, 0.5, 0]));
  it('가까운 0.5 로 맞춘다', () => {
    expect(row(3.2)).toEqual([1, 1, 1, 0, 0]);
    expect(row(3.3)).toEqual([1, 1, 1, 0.5, 0]);
    expect(row(4.8)).toEqual([1, 1, 1, 1, 1]);
  });
  it('범위 밖은 0 ~ max 로', () => {
    expect(row(-1)).toEqual([0, 0, 0, 0, 0]);
    expect(row(9)).toEqual([1, 1, 1, 1, 1]);
  });
});

describe('ratingKey — 라디오 묶음 키보드', () => {
  it('→ ↑ 하나 올리고 ← ↓ 하나 내린다 (1 ~ max)', () => {
    expect(ratingKey('ArrowRight', 3, 5)).toBe(4);
    expect(ratingKey('ArrowUp', 5, 5)).toBe(5);
    expect(ratingKey('ArrowLeft', 3, 5)).toBe(2);
    expect(ratingKey('ArrowDown', 1, 5)).toBe(1);
  });
  it('아직 안 골랐으면(0) 화살표는 첫 별부터', () => {
    expect(ratingKey('ArrowRight', 0, 5)).toBe(1);
    expect(ratingKey('ArrowLeft', 0, 5)).toBe(1);
  });
  it('Home · End', () => {
    expect(ratingKey('Home', 3, 5)).toBe(1);
    expect(ratingKey('End', 3, 10)).toBe(10);
  });
  it('다른 키는 undefined', () => expect(ratingKey('Enter', 3, 5)).toBeUndefined());
});

describe('Rating 서버 그림', () => {
  it('고르기: radiogroup 안에 별마다 radio, 고른 별만 checked · Tab 자리', () => {
    const out = html({ label: '장면 평가', defaultValue: 3 });
    expect(out).toMatch(/role="radiogroup"[^>]*aria-label="장면 평가"/);
    const radios = [...out.matchAll(/<button[^>]*role="radio"[^>]*>/g)].map((m) => m[0]);
    expect(radios).toHaveLength(5);
    expect(radios[2]).toContain('aria-checked="true"');
    expect(radios[2]).toContain('tabindex="0"');
    expect(radios[0]).toContain('aria-checked="false"');
    expect(radios[0]).toContain('tabindex="-1"');
    expect(radios[0]).toContain('aria-label="1점"');
  });
  it('안 골랐으면 첫 별이 Tab 자리', () => {
    const radios = [...html({ label: '평가' }).matchAll(/<button[^>]*role="radio"[^>]*>/g)].map((m) => m[0]);
    expect(radios[0]).toContain('tabindex="0"');
    expect(radios.every((r) => r.includes('aria-checked="false"'))).toBe(true);
  });
  it('읽기 전용: 그림 하나로 "5점 만점에 3.5점"', () => {
    const out = html({ label: '평균 평가', value: 3.5, readOnly: true });
    expect(out).toContain('role="img"');
    expect(out).toContain('aria-label="평균 평가 — 5점 만점에 3.5점"');
    expect(out).not.toContain('role="radio"');
  });
});
