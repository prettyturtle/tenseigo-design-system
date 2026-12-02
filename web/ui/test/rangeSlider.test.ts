// RangeSlider — 손잡이 둘의 값 계산과 서버 그림
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { keyTarget, moveThumb, nearestThumb, RangeSlider, snapValue } from '../src/inputs/RangeSlider.tsx';

const B = { min: 0, max: 100, step: 5 };

describe('snapValue — 한 칸(step)에 맞추고 범위 안으로', () => {
  it('가장 가까운 칸으로', () => {
    expect(snapValue(12, B)).toBe(10);
    expect(snapValue(13, B)).toBe(15);
  });
  it('범위 밖은 끝으로', () => {
    expect(snapValue(-3, B)).toBe(0);
    expect(snapValue(140, B)).toBe(100);
  });
  it('소수 칸도 떠다니는 오차 없이', () => {
    expect(snapValue(0.7000001, { min: 0.6, max: 1.4, step: 0.1 })).toBe(0.7);
  });
});

describe('moveThumb — 손잡이는 서로 넘어가지 않는다', () => {
  it('아래 손잡이는 위 손잡이를 넘지 않는다', () => {
    expect(moveThumb([20, 60], 0, 80, B)).toEqual([60, 60]);
  });
  it('위 손잡이는 아래 손잡이 밑으로 가지 않는다', () => {
    expect(moveThumb([20, 60], 1, 5, B)).toEqual([20, 20]);
  });
  it('minDistance 만큼 떨어져 있다', () => {
    expect(moveThumb([20, 60], 0, 80, { ...B, minDistance: 10 })).toEqual([50, 60]);
    expect(moveThumb([20, 60], 1, 0, { ...B, minDistance: 10 })).toEqual([20, 30]);
  });
  it('보통 움직임은 칸에 맞춘다', () => {
    expect(moveThumb([20, 60], 0, 33, B)).toEqual([35, 60]);
    expect(moveThumb([20, 60], 1, 98, B)).toEqual([20, 100]);
  });
});

describe('nearestThumb — 누른 자리에서 가까운 손잡이', () => {
  it('가까운 쪽', () => {
    expect(nearestThumb(25, [20, 60])).toBe(0);
    expect(nearestThumb(50, [20, 60])).toBe(1);
  });
  it('두 손잡이가 겹치면 누른 쪽 방향의 손잡이', () => {
    expect(nearestThumb(30, [50, 50])).toBe(0);
    expect(nearestThumb(70, [50, 50])).toBe(1);
  });
  it('끝에서 겹치면 움직일 수 있는 손잡이 — 최댓값에선 작은 쪽, 최솟값에선 큰 쪽', () => {
    const b = { min: 0, max: 100, step: 1 };
    expect(nearestThumb(100, [100, 100], b)).toBe(0);
    expect(nearestThumb(0, [0, 0], b)).toBe(1);
    // 끝이 아니면 그대로 누른 쪽 방향
    expect(nearestThumb(70, [50, 50], b)).toBe(1);
  });
});

describe('keyTarget — 키보드', () => {
  it('화살표는 한 칸, PageUp/Down 은 큰 폭, Home/End 는 끝', () => {
    expect(keyTarget('ArrowRight', 20, B, 25)).toBe(25);
    expect(keyTarget('ArrowUp', 20, B, 25)).toBe(25);
    expect(keyTarget('ArrowLeft', 20, B, 25)).toBe(15);
    expect(keyTarget('ArrowDown', 20, B, 25)).toBe(15);
    expect(keyTarget('PageUp', 20, B, 25)).toBe(45);
    expect(keyTarget('PageDown', 20, B, 25)).toBe(-5);
    expect(keyTarget('Home', 20, B, 25)).toBe(0);
    expect(keyTarget('End', 20, B, 25)).toBe(100);
  });
  it('다른 키는 undefined', () => expect(keyTarget('a', 20, B, 25)).toBeUndefined());
});

describe('RangeSlider — 서버 그림', () => {
  const out = renderToStaticMarkup(h(RangeSlider, { label: '가격', defaultValue: [20, 60], step: 5, format: (v: number) => `${v}원` }));
  it('손잡이 둘이 slider 이고 서로를 한계로 읽는다', () => {
    expect(out.match(/role="slider"/g)?.length).toBe(2);
    expect(out).toMatch(/aria-label="가격 최소"[^>]*/);
    expect(out).toMatch(/aria-label="가격 최대"[^>]*/);
    expect(out).toContain('aria-valuenow="20"');
    expect(out).toContain('aria-valuenow="60"');
    expect(out).toContain('aria-valuetext="20원"');
    expect(out).toContain('aria-valuetext="60원"');
  });
  it('값 줄에 범위를 보인다', () => expect(out).toContain('20원 ~ 60원'));
});
