// 개선 요청 #40 — MatchPairs 낱말의 언어(wordLang). 영어 낱말이 lang="ja" 로 그려져 하이픈 없이 중간에서 끊기고 일본어 음성으로 읽혔다.
// 일본어가 아니면 낱말에 그 lang 을 달고 낱말 상자에 hyphens: auto — 안 들어가는 낱말만 사전의 음절 자리에서 하이픈으로 끊긴다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MatchPairs, type MatchPair, type MatchPairsProps } from '../src/learning/MatchPairs.tsx';

const html = (pairs: MatchPair[], p: Partial<MatchPairsProps> = {}) => renderToStaticMarkup(h(MatchPairs, { pairs, ...p }));
const EN: MatchPair[] = [
  { id: 'p', word: 'pronunciation', pron: '[프러넌시에이션]', meaning: '발음' },
  { id: 'c', word: 'consonant', meaning: '자음' },
  { id: 'pen', word: 'This is a pen.', meaning: '이것은 펜입니다.' },
  { id: 'meet', word: 'nice to meet you', meaning: '만나서 반가워요' },
];
const JA: MatchPair[] = [{ id: 'cat', word: '{猫|ねこ}', meaning: '고양이' }];
const wordBoxes = (out: string) => [...out.matchAll(/<span class="([^"]*\bmatch-word\b[^"]*)"/g)].map((m) => m[1]!);

describe('#40 wordLang="en"', () => {
  const out = html(EN, { wordLang: 'en' });
  it('낱말에 lang="en" — lang="ja" 는 없다', () => {
    for (const p of EN) expect(out).toContain(`<span lang="en" class="jp">${p.word}</span>`);
    expect(out).not.toContain('lang="ja"');
  });
  it('낱말 상자에 hyphens-auto', () => {
    const boxes = wordBoxes(out);
    expect(boxes).toHaveLength(EN.length);
    for (const c of boxes) expect(c.split(' ')).toContain('hyphens-auto');
  });
  it('lang · hyphens-auto 말고는 wordLang 없이 그린 것과 글자 하나까지 같다(글꼴 · 크기 · 자리 그대로)', () => {
    expect(out.replaceAll('lang="en"', 'lang="ja"').replaceAll(' hyphens-auto', '')).toBe(html(EN));
  });
  it('en-US 같은 태그도 그대로 단다', () => {
    expect(html(EN, { wordLang: 'en-US' })).toContain('<span lang="en-US" class="jp">pronunciation</span>');
  });
  it('후리가나 표기는 읽지 않고 글자 그대로', () => {
    const raw = html([{ id: 'x', word: '{cat|kæt}', meaning: '고양이' }], { wordLang: 'en' });
    expect(raw).toContain('<span lang="en" class="jp">{cat|kæt}</span>');
    expect(raw).not.toContain('furi-');
  });
});

describe('#40 일본어(기본)에는 hyphens 를 걸지 않는다', () => {
  for (const wordLang of [undefined, 'ja', 'ja-JP', '']) {
    it(`wordLang=${JSON.stringify(wordLang)}`, () => {
      const out = html(JA, wordLang === undefined ? {} : { wordLang });
      expect(out).toContain('lang="ja"');
      expect(out).toContain('furi-');
      for (const c of wordBoxes(out)) expect(c.split(' ')).not.toContain('hyphens-auto');
    });
  }
});
