// 개선 요청 #40(낱말 언어 wordLang)으로 넓힌 MatchPairs 는 wordLang 을 안 주거나 ja 로 주면 서버 그림이 넓히기 전과 글자 하나까지 같아야 한다.
// 스냅숏은 넓히기 전(0.12.0)에 찍어 두었다 — 바뀌면 기존 화면이 달라진 것이다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MatchPairs, type MatchPair, type MatchPairsProps } from '../src/learning/MatchPairs.tsx';

const html = (pairs: MatchPair[], p: Partial<MatchPairsProps> = {}) => renderToStaticMarkup(h(MatchPairs, { pairs, ...p }));
const JA: MatchPair[] = [
  { id: 'cat', word: '{猫|ねこ}', pron: '[네코]', meaning: '고양이' },
  { id: 'hi', word: 'こんにちは', meaning: '안녕하세요' },
  { id: 'station', word: 'すみません、{駅|えき}はどこですか', meaning: '실례합니다, 역은 어디예요?' },
  { id: 'meet', word: 'お{目|め}にかかれて{光栄|こうえい}です', meaning: '만나 뵙게 되어 영광입니다' },
];
// 0.12.0 에서 영어 낱말을 넘기던 그대로 — 그때도 lang="ja" 로 그렸다
const EN: MatchPair[] = [
  { id: 'p', word: 'pronunciation', meaning: '발음' },
  { id: 'c', word: 'consonant', meaning: '자음' },
  { id: 'pen', word: 'This is a pen.', meaning: '이것은 펜입니다.' },
];

describe('#40 — wordLang 없이(또는 ja) 그리면 전과 같다 (서버 그림)', () => {
  it('일본어 낱말 · 후리가나 · 발음 줄', () => {
    expect(html(JA)).toMatchSnapshot();
    expect(html(JA, { seed: 7, defaultMatched: ['hi'], disabled: true })).toMatchSnapshot();
  });
  it('영어 낱말을 wordLang 없이 넘긴 그림', () => {
    expect(html(EN)).toMatchSnapshot();
  });
  it('wordLang="ja" · "ja-JP" 도 주지 않은 것과 같다', () => {
    expect(html(JA, { wordLang: 'ja' } as Partial<MatchPairsProps>)).toBe(html(JA));
    expect(html(JA, { wordLang: 'ja-JP' } as Partial<MatchPairsProps>)).toBe(html(JA));
  });
});
