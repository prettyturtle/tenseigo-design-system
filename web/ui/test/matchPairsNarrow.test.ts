// MatchPairs 좁은 칸(이슈 #32) — 낱말을 줄이는 기준 폭은 다른 토큰에서 셈한 값이고, 부품이 그 토큰으로 바뀐다
import { readFileSync } from 'node:fs';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MatchPairs } from '../src/learning/MatchPairs.tsx';

const read = (f: string) => JSON.parse(readFileSync(new URL(`../../../tokens/tokens/${f}`, import.meta.url), 'utf8'));
const px = (v: string) => Number(/^(\d+(?:\.\d+)?)px$/.exec(v)![1]);
const semantic = read('semantic.json');
const component = read('component.json');

describe('MatchPairs 좁은 칸', () => {
  it('container.matchPairs = 2 × (다섯 글자 jaLine + choice.keySize + space.1) + space.3', () => {
    const word = 5 * px(semantic.type.jaLine.size.$value);
    const column = word + px(component.choice.keySize.$value) + px(semantic.space['1'].$value);
    expect(px(semantic.container.matchPairs.$value)).toBe(2 * column + px(semantic.space['3'].$value));
  });
  it('그보다 좁으면 낱말을 body 크기로, 굵기는 jaLine 그대로 — 뿌리는 담는 칸 폭을 채우는 @container', () => {
    const out = renderToStaticMarkup(h(MatchPairs, { pairs: [{ id: 'a', word: 'こんにちは', meaning: '안녕하세요' }] }));
    // jaLine 글자는 match-word(styles.css)가 맡는다 — 이슈 #34 에서 text-ja-line 을 대신함
    expect(out).toMatch(/class="[^"]*\bmatch-word @max-match-pairs:text-body @max-match-pairs:font-medium\b/);
    expect(out).toMatch(/^<div role="group"[^>]*class="[^"]*@container[^"]*\bw-full\b/);
  });
});
