// Lightbox — 밀기 판정과 서버 그림
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Lightbox, swipeIntent } from '../src/overlays/Lightbox.tsx';

const box = { width: 400, height: 800 };
const still = { vx: 0, vy: 0 };

describe('swipeIntent — 손을 뗀 순간의 밀기 판정', () => {
  it('아래로 충분히 끌면 닫기', () => expect(swipeIntent({ ...box, ...still, dx: 10, dy: 300 })).toBe('close'));
  it('아래로 빠르게 튕겨도 닫기', () => expect(swipeIntent({ ...box, dx: 0, dy: 40, vx: 0, vy: 900 })).toBe('close'));
  it('위로 끌면 아무 일도 없다', () => expect(swipeIntent({ ...box, ...still, dx: 0, dy: -300 })).toBeNull());
  it('왼쪽으로 밀면 다음, 오른쪽이면 이전', () => {
    expect(swipeIntent({ ...box, ...still, dx: -120, dy: 10 })).toBe('next');
    expect(swipeIntent({ ...box, ...still, dx: 120, dy: 10 })).toBe('prev');
    expect(swipeIntent({ ...box, dx: -20, dy: 0, vx: -900, vy: 0 })).toBe('next');
  });
  it('조금 움직인 것은 무시한다', () => expect(swipeIntent({ ...box, ...still, dx: 30, dy: 40 })).toBeNull());
  it('가로가 더 크면 세로가 길어도 닫지 않는다', () => expect(swipeIntent({ ...box, ...still, dx: -260, dy: 220 })).toBe('next'));
});

describe('Lightbox 서버 그림', () => {
  it('열려 있어도 서버와 첫 그림은 비운다 (화면이 뜬 뒤 최상위 층에)', () => {
    expect(renderToStaticMarkup(h(Lightbox, { open: true, images: [{ src: '/a.png', alt: 'a' }] }))).toBe('');
  });
});
