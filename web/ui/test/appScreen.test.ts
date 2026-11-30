// AppScreen · ScreenStack — 학습 앱 화면 틀과 화면 쌓기
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AppScreen, phoneLandscape } from '../src/navigation/AppScreen.tsx';
import { ScreenStack, stackChange } from '../src/navigation/ScreenStack.tsx';

const html = (n: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(n);

describe('phoneLandscape — 휴대폰 가로 (위 막대 · 아래 칸을 붙이지 않음)', () => {
  it('높이 480 미만이고 폭이 높이의 1.5배 이상일 때만', () => {
    expect(phoneLandscape(844, 390)).toBe(true);
    expect(phoneLandscape(568, 320)).toBe(true);
    expect(phoneLandscape(390, 844)).toBe(false);
    expect(phoneLandscape(390, 300)).toBe(false);
    expect(phoneLandscape(1024, 600)).toBe(false);
  });
});

describe('stackChange — 쌓인 화면이 어떻게 바뀌었나', () => {
  it('새 화면이 위에 오면 push', () => {
    expect(stackChange(['home'], ['home', 'scene'])).toBe('push');
    expect(stackChange(['home'], ['home', 'scene', 'play'])).toBe('push');
    expect(stackChange(['home', 'a'], ['home', 'b'])).toBe('push');
  });
  it('아래에 있던 화면이 위로 오면 pop', () => {
    expect(stackChange(['home', 'scene'], ['home'])).toBe('pop');
    expect(stackChange(['home', 'scene', 'play'], ['home'])).toBe('pop');
  });
  it('맨 위가 그대로면 none', () => {
    expect(stackChange(['home'], ['home'])).toBe('none');
    expect(stackChange(['a', 'home'], ['b', 'home'])).toBe('none');
  });
});

describe('AppScreen 그림', () => {
  const page = html(h(AppScreen, { top: h('header', null, 'T'), bottom: h('footer', null, 'B'), children: h('p', null, '본문') }));
  it('기본은 문서가 굴러가고 화면 높이는 dvh', () => {
    expect(page).toMatch(/^<div class="[^"]*\bmin-h-dvh\b/);
    expect(page).not.toContain('overflow-y-auto');
  });
  it('위 · 아래 칸은 붙는다 (서버 그림은 세로 화면 기준)', () => {
    expect(page).toMatch(/<div class="[^"]*\bsticky top-0\b[^"]*"><header>T<\/header>/);
    expect(page).toMatch(/<div class="[^"]*\bsticky bottom-0\b[^"]*"><footer>B<\/footer>/);
  });
  it('옆 안전 영역만큼 띄운다 (가로 화면 노치)', () => {
    expect(page).toContain('pl-[env(safe-area-inset-left)]');
    expect(page).toContain('pr-[env(safe-area-inset-right)]');
  });
  it('위 · 아래 칸이 없으면 본문이 안전 영역을 띄운다', () => {
    const bare = html(h(AppScreen, { children: 'x' }));
    expect(bare).toContain('pt-[max(var(--space-4),env(safe-area-inset-top))]');
    expect(bare).toContain('pb-[max(var(--space-8),env(safe-area-inset-bottom))]');
    expect(page).not.toContain('safe-area-inset-top');
  });
  it('self 는 화면 틀이 스스로 굴러간다', () => {
    const self = html(h(AppScreen, { scroll: 'self', children: 'x' }));
    expect(self).toMatch(/^<div class="[^"]*\bh-dvh\b[^"]*\boverflow-y-auto\b/);
  });
  it('padded={false} 면 본문 여백 없이 가장자리까지', () => {
    expect(html(h(AppScreen, { children: 'x' }))).toContain('px-5');
    expect(html(h(AppScreen, { padded: false, children: 'x' }))).not.toContain('px-5');
  });
});

describe('ScreenStack 그림', () => {
  const screens = [
    { key: 'home', node: h(AppScreen, { children: '홈' }) },
    { key: 'scene', node: h(AppScreen, { children: '장면' }) },
  ];
  const out = html(h(ScreenStack, { screens }));
  const layers = [...out.matchAll(/<div data-screen="(\w+)"[^>]*>/g)];
  it('쌓인 화면이 모두 그려진다 (스크롤 자리 · 입력이 남는다)', () => expect(layers.map((l) => l[1])).toEqual(['home', 'scene']));
  it('맨 위만 보이고, 아래 화면은 읽기 · 포커스에서 빠진다', () => {
    expect(layers[0]![0]).toContain('inert=""');
    expect(layers[0]![0]).toContain('visibility:hidden');
    expect(layers[1]![0]).not.toContain('inert');
    expect(layers[1]![0]).not.toContain('visibility:hidden');
  });
  it('쌓인 화면 안의 AppScreen 은 스스로 굴러간다', () => {
    expect(out).toContain('overflow-y-auto');
    expect(out).not.toContain('min-h-dvh');
  });
});
