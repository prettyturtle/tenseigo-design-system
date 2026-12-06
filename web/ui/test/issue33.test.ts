// 개선 요청 #33 — ChatComposer 칩 줄. 넘치면 끝 흐림을 칩 글자까지 닿게 넓게(ScrollFog fade="lg"), wrapSuggestions 면 옆으로 밀지 않고 줄을 바꿔 감는다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { fogMask, fogScrollPadding, ScrollFog } from '../src/data-display/ScrollFog.tsx';
import { ChatComposer, type ChatComposerProps } from '../src/learning/ChatComposer.tsx';

const html = (p: Omit<ChatComposerProps, 'onSend'>) => renderToStaticMarkup(h(ChatComposer, { onSend: () => {}, ...p }));
const chips = ['楽しかった！', 'まあまあかな。', 'ちょっと疲れた…'];
/** 칩 묶음(role=group)의 class */
const groupClass = (out: string) => /role="group"[^>]*class="([^"]*)"/.exec(out)![1]!.split(' ');
/** 칩 묶음을 감싼 상자(ScrollFog)의 class */
const stripClass = (out: string) => /<div class="([^"]*)"><div role="group"/.exec(out)![1]!.split(' ');

describe('wrapSuggestions — 줄을 바꿔 감는다', () => {
  it('켜면 칩 묶음이 줄을 바꾸고 내용 폭(w-max)으로 늘지 않는다', () => {
    const cls = groupClass(html({ suggestions: chips, wrapSuggestions: true }));
    expect(cls).toContain('flex-wrap');
    expect(cls).not.toContain('w-max');
    expect(cls).toContain('gap-2');
  });
  it('끄면(기본) 지금처럼 한 줄로 옆으로 민다', () => {
    for (const out of [html({ suggestions: chips }), html({ suggestions: chips, wrapSuggestions: false })]) {
      const cls = groupClass(out);
      expect(cls).toContain('w-max');
      expect(cls).not.toContain('flex-wrap');
    }
  });
  it('감아도 칩 · 묶음 이름 · 고른 칩은 그대로다 (읽기 · 포커스 순서가 같다)', () => {
    const wrapped = html({ suggestions: chips, wrapSuggestions: true, value: 'まあまあかな。', onValueChange: () => {} });
    const plain = html({ suggestions: chips, value: 'まあまあかな。', onValueChange: () => {} });
    const buttons = (s: string) => s.match(/<button[^>]*>/g)!;
    expect(buttons(wrapped)).toEqual(buttons(plain));
    expect(wrapped).toContain('aria-label="답변 예시"');
  });
  it('감아도 칩 줄 상자는 같다 — 줄보다 긴 칩이 있으면 감은 묶음 전체가 그 안에서 옆으로 밀린다', () => {
    expect(stripClass(html({ suggestions: chips, wrapSuggestions: true }))).toEqual(stripClass(html({ suggestions: chips })));
  });
  it('칩이 없으면 감을 것도 없다', () => {
    expect(html({ suggestions: [], wrapSuggestions: true })).not.toContain('role="group"');
  });
});

describe('ScrollFog fade — 흐린 폭', () => {
  it('lg 는 space.12 만큼 흐린다 (md · 기본은 space.8)', () => {
    expect(fogMask({ start: false, end: true }, false, 'lg')).toContain('var(--space-12)');
    expect(fogMask({ start: false, end: true }, false, 'lg')).not.toContain('var(--space-8)');
    expect(fogMask({ start: false, end: true }, false)).toBe(fogMask({ start: false, end: true }, false, 'md'));
  });
  it('흐릴 곳이 없으면 lg 도 마스크가 없다', () => expect(fogMask({ start: false, end: false }, false, 'lg')).toBeUndefined());
  it('lg 는 흐린 폭만큼 안쪽에 멈춘다 — 흐릴 때만 scroll-padding 을 단다 (md 는 class 그대로)', () => {
    expect(fogScrollPadding('lg', true)).toBe('var(--space-12)');
    expect(fogScrollPadding('lg', false)).toBeUndefined();
    expect(fogScrollPadding('md', true)).toBeUndefined();
  });
  it('lg 의 서버 그림은 md 와 같다 — 흐림 · 안쪽 멈춤은 화면이 뜬 뒤에', () => {
    expect(renderToStaticMarkup(h(ScrollFog, { fade: 'lg', hideScrollbar: true, children: 'x' }))).toBe(renderToStaticMarkup(h(ScrollFog, { hideScrollbar: true, children: 'x' })));
  });
});
