// 아기 단계 「소리 먼저」(2026-11-16 사용자 결정 — DESIGN.md 1장 원칙 2 의 예외): 한글 발음이 크게 위, 일본어는 그 아래 작은 히라가나.
// 조각(WordTile)에도 한글 발음 줄
import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AnswerLine } from '../src/learning/AnswerLine.tsx';
import { ChoiceCard } from '../src/learning/ChoiceCard.tsx';
import { SpeakerBubble } from '../src/learning/SpeakerBubble.tsx';
import { WordTile } from '../src/learning/WordTile.tsx';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);
const noop = () => {};

describe('emphasis="sound"', () => {
  it('SpeakerBubble — 발음이 일본어보다 앞, 일본어는 작은 글자', () => {
    const out = html(createElement(SpeakerBubble, { name: '엄마', line: 'かわいいね', pron: '카와이이네', defaultRevealed: true, emphasis: 'sound' }));
    expect(out.indexOf('카와이이네')).toBeLessThan(out.indexOf('かわいいね'));
    expect(out).toMatch(/text-caption[^"]*"[^>]*><span lang="ja"/);
  });
  it('SpeakerBubble — 기본(ja)은 지금 모양 그대로(일본어가 먼저)', () => {
    const out = html(createElement(SpeakerBubble, { name: '엄마', line: 'かわいいね', pron: '카와이이네', defaultRevealed: true }));
    expect(out.indexOf('かわいいね')).toBeLessThan(out.indexOf('카와이이네'));
  });
  it('ChoiceCard — 발음이 일본어보다 앞', () => {
    const out = html(createElement(ChoiceCard, { index: 1, text: 'わあ', pron: '와-', emphasis: 'sound' }));
    // 읽어 주는 이름(aria-label)이 아니라 보이는 글자끼리 견준다
    expect(out.lastIndexOf('와-')).toBeLessThan(out.lastIndexOf('わあ'));
  });
});

describe('조각의 한글 발음 줄', () => {
  it('WordTile pron', () => {
    expect(html(createElement(WordTile, { text: 'かわいいね', pron: '카와이이네' }))).toMatch(/class="[^"]*pron[^"]*">카와이이네</);
  });
  it('AnswerLine 이 조각의 발음을 넘긴다', () => {
    expect(html(createElement(AnswerLine, { tiles: [{ id: 'a', text: 'わあ', pron: '와-' }], value: [], onChange: noop }))).toMatch(/class="[^"]*pron[^"]*">와-</);
  });
});
