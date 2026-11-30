// 글자 놀이(kana) 의 かるた 카드 — 큰 가나 한 장, ChoiceCard 와 같은 다섯 상태
import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { KanaCard } from '../src/learning/KanaCard.tsx';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);
// 이름은 글자로 읽힌다(가나는 lang=ja) — 보이지 않는 이름 글자만 모아 본다
const name = (out: string) => [...out.matchAll(/<span[^>]*class="sr-only"[^>]*>([^<]*)<\/span>/g)].map((m) => m[1]).join('');

describe('KanaCard', () => {
  it('가나를 크게, 번호와 함께 읽어 준다', () => {
    const out = html(createElement(KanaCard, { kana: 'か', index: 2 }));
    expect(name(out)).toBe('카드 2, か');
    expect(out).toContain('text-display');
  });
  it('정답·오답은 읽어 주는 이름에 붙고 더 누를 수 없다', () => {
    const out = html(createElement(KanaCard, { kana: 'か', index: 1, state: 'correct' }));
    expect(name(out)).toBe('카드 1, か, 정답');
    expect(out).toContain('aria-disabled="true"');
  });
  it('읽어 주는 이름은 화면 언어로 넘길 수 있다', () => {
    expect(name(html(createElement(KanaCard, { kana: 'き', label: 'カード 3' })))).toBe('カード 3, き');
  });
});
