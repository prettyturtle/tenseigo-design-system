// ScrollFog — 더 볼 것이 있는 쪽 끝만 흐리게. 서버 그림에는 흐림이 없다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { fogEdges, fogMask, ScrollFog } from '../src/data-display/ScrollFog.tsx';

describe('fogEdges', () => {
  it('처음 · 가운데 · 끝 · 넘치지 않음', () => {
    expect(fogEdges({ scrollLeft: 0, scrollWidth: 300, clientWidth: 100 })).toEqual({ start: false, end: true });
    expect(fogEdges({ scrollLeft: 100, scrollWidth: 300, clientWidth: 100 })).toEqual({ start: true, end: true });
    expect(fogEdges({ scrollLeft: 200, scrollWidth: 300, clientWidth: 100 })).toEqual({ start: true, end: false });
    expect(fogEdges({ scrollLeft: 0, scrollWidth: 100, clientWidth: 100 })).toEqual({ start: false, end: false });
  });
  it('반 픽셀 차이는 끝으로 본다', () => expect(fogEdges({ scrollLeft: 199.5, scrollWidth: 300, clientWidth: 100 })).toEqual({ start: true, end: false }));
  it('오른쪽에서 왼쪽 화면은 scrollLeft 가 음수', () => expect(fogEdges({ scrollLeft: -100, scrollWidth: 300, clientWidth: 100 })).toEqual({ start: true, end: true }));
});

describe('fogMask', () => {
  it('흐릴 곳이 없으면 마스크도 없다', () => expect(fogMask({ start: false, end: false }, false)).toBeUndefined());
  it('간격 토큰만큼 흐린다', () => {
    const m = fogMask({ start: false, end: true }, false)!;
    expect(m).toContain('linear-gradient(to right');
    expect(m).toContain('var(--space-8)');
    expect(m.startsWith('linear-gradient(to right, black 0')).toBe(true);
  });
  it('오른쪽에서 왼쪽 화면은 방향이 뒤집힌다', () => expect(fogMask({ start: true, end: false }, true)).toContain('to left'));
});

describe('ScrollFog 그림', () => {
  it('첫 그림에는 마스크가 없다', () => {
    const out = renderToStaticMarkup(h(ScrollFog, { children: 'x' }));
    expect(out).not.toMatch(/mask/i);
    expect(out).toContain('overflow-x-auto');
  });
  it('세로 막대가 생기지 않는다 — 세로는 막고 윤곽 자리만 안쪽에 둔다', () => {
    const out = renderToStaticMarkup(h(ScrollFog, { children: 'x' }));
    expect(out).toContain('overflow-y-hidden');
  });
  it('첫 · 끝 칸의 포커스 윤곽도 잘리지 않는다 — 네 쪽 모두 안쪽 space.1 · 바깥 −space.1 (자리는 그대로)', () => {
    const cls = /class="([^"]*)"/.exec(renderToStaticMarkup(h(ScrollFog, { children: 'x' })))![1]!.split(' ');
    expect(cls).toContain('p-1');
    expect(cls).toContain('-m-1');
    expect(cls.some((c) => /^-?m[xy]-|^p[xy]-/.test(c))).toBe(false);
    expect(cls).toContain('scroll-px-8');
  });
});
