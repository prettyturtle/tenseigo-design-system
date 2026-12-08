// 개선 요청 #40 — MatchPairs 낱말의 언어(wordLang). 영어 낱말이 lang="ja" 로 그려져 하이픈 없이 중간에서 끊기고 일본어 음성으로 읽혔다.
// 일본어가 아니면 낱말에 그 lang 을 달고, 띄어쓰기 없는 한 낱말의 상자에만 hyphens: auto — 칸보다 긴 낱말만 사전의 음절 자리에서 하이픈으로 끊긴다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MatchPairs, type MatchPair, type MatchPairsProps } from '../src/learning/MatchPairs.tsx';
import { SpeechResult } from '../src/learning/SpeechResult.tsx';

const html = (pairs: MatchPair[], p: Partial<MatchPairsProps> = {}) => renderToStaticMarkup(h(MatchPairs, { pairs, ...p }));
const EN: MatchPair[] = [
  { id: 'p', word: 'pronunciation', pron: '[프러넌시에이션]', meaning: '발음' },
  { id: 'c', word: 'consonant', meaning: '자음' },
  { id: 'pen', word: 'This is a pen.', meaning: '이것은 펜입니다.' },
  { id: 'meet', word: 'nice to meet you', meaning: '만나서 반가워요' },
];
const JA: MatchPair[] = [{ id: 'cat', word: '{猫|ねこ}', meaning: '고양이' }];
const wordBoxes = (out: string) => [...out.matchAll(/<span class="([^"]*\bmatch-word\b[^"]*)"/g)].map((m) => m[1]!.split(' '));
const EN_WORD = 'class="font-jp tracking-normal"';

describe('#40 wordLang="en"', () => {
  const out = html(EN, { wordLang: 'en' });
  it('낱말에 lang="en" — lang="ja" 는 없다', () => {
    for (const p of EN) expect(out).toContain(`<span lang="en" ${EN_WORD}>${p.word}</span>`);
    expect(out).not.toContain('lang="ja"');
  });
  it('글꼴 · 자간은 jp 와 같게 하되 .jp(일본어 줄바꿈 규칙)는 달지 않는다', () => {
    expect(out).not.toMatch(/class="(?:[^"]* )?jp(?: [^"]*)?"/);
  });
  it('띄어쓰기 없는 한 낱말의 상자에만 hyphens-auto — 구에는 걸지 않는다', () => {
    const boxes = wordBoxes(out);
    expect(boxes).toHaveLength(EN.length);
    expect(boxes.map((c) => c.includes('hyphens-auto'))).toEqual([true, true, false, false]);
  });
  it('lang · 글꼴 클래스 · hyphens-auto 말고는 wordLang 없이 그린 것과 글자 하나까지 같다(크기 · 자리 그대로)', () => {
    expect(out.replaceAll('lang="en"', 'lang="ja"').replaceAll(EN_WORD, 'class="jp"').replaceAll(' hyphens-auto', '')).toBe(html(EN));
  });
  it('en-US 같은 태그도 그대로 단다(앞뒤 공백은 뺀다)', () => {
    expect(html(EN, { wordLang: 'en-US' })).toContain(`<span lang="en-US" ${EN_WORD}>pronunciation</span>`);
    expect(html(EN, { wordLang: ' en ' })).toContain(`<span lang="en" ${EN_WORD}>pronunciation</span>`);
  });
  it('후리가나 표기는 읽지 않고 글자 그대로', () => {
    const raw = html([{ id: 'x', word: '{cat|kæt}', meaning: '고양이' }], { wordLang: 'en' });
    expect(raw).toContain(`<span lang="en" ${EN_WORD}>{cat|kæt}</span>`);
    expect(raw).not.toContain('furi-');
  });
});

describe('#40 일본어(기본)에는 hyphens 를 걸지 않는다', () => {
  for (const wordLang of [undefined, 'ja', 'ja-JP', '', '  ']) {
    it(`wordLang=${JSON.stringify(wordLang)}`, () => {
      const out = html(JA, wordLang === undefined ? {} : { wordLang });
      expect(out).toContain('lang="ja"');
      expect(out).toContain('furi-');
      for (const c of wordBoxes(out)) expect(c).not.toContain('hyphens-auto');
    });
  }
});

describe('#40 isJaLang — 공백만인 wordLang 은 기본(일본어)', () => {
  it('SpeechResult 도 주지 않은 것과 같다', () => {
    const words = [{ text: '{今日|きょう}は', judge: 'correct' as const }];
    expect(renderToStaticMarkup(h(SpeechResult, { words, wordLang: '  ' }))).toBe(renderToStaticMarkup(h(SpeechResult, { words })));
    // 앞뒤 공백은 떼고 lang 에 싣는다 — MatchPairs 와 같게
    expect(renderToStaticMarkup(h(SpeechResult, { words, wordLang: ' en ' }))).toBe(renderToStaticMarkup(h(SpeechResult, { words, wordLang: 'en' })));
  });
});
