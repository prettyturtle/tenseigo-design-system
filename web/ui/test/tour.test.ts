// Tour — 비춤 자리와 카드 자리 계산 (iOS·Android 가 같은 규칙을 옮긴다)
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Tour, tourLayout } from '../src/overlays/Tour.tsx';

const viewport = { width: 390, height: 800 };
const card = { width: 280, height: 160 };

describe('tourLayout', () => {
  it('대상 둘레를 pad 만큼 넓혀 비추고, 카드는 그 아래 가운데', () => {
    const l = tourLayout({ target: { top: 100, left: 150, width: 90, height: 40 }, card, viewport, placement: 'bottom', pad: 8, gap: 8, margin: 12 });
    expect(l.spot).toEqual({ top: 92, left: 142, width: 106, height: 56 });
    expect(l.card).toEqual({ top: 156, left: 55, placement: 'bottom' });
  });
  it('아래 자리가 모자라면 위로 뒤집는다', () => {
    const l = tourLayout({ target: { top: 700, left: 20, width: 60, height: 40 }, card, viewport, placement: 'bottom', pad: 8, gap: 8, margin: 12 });
    expect(l.card.placement).toBe('top');
    expect(l.card.top).toBe(700 - 8 - 8 - 160);
    expect(l.card.left).toBe(12);
  });
  it('대상이 없으면 비춤 없이 카드만 화면 가운데', () => {
    const l = tourLayout({ target: null, card, viewport, placement: 'bottom', pad: 8, gap: 8, margin: 12 });
    expect(l.spot).toBeNull();
    expect(l.card).toEqual({ top: 320, left: 55, placement: 'bottom' });
  });
});

describe('Tour 서버 그림', () => {
  it('열려 있어도 서버와 첫 그림은 비운다', () => {
    expect(renderToStaticMarkup(h(Tour, { open: true, step: 0, steps: [{ title: '안녕' }], onStepChange: () => {}, onClose: () => {} }))).toBe('');
  });
});
