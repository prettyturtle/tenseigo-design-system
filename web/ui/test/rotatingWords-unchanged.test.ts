// RotatingWords 의 자리 폭이 지금 낱말을 따르게 바뀌면서, 예전 모양(가장 긴 낱말 폭)은 slotWidth="longest" 로 남겼다.
// 이 속성을 주면 서버 그림이 바꾸기 전(0.9.0)의 기본과 글자 하나까지 같아야 한다 — 스냅숏은 바꾸기 전에 찍어 두었다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { RotatingWords, type RotatingWordsProps } from '../src/marketing/RotatingWords.tsx';

const html = (p: RotatingWordsProps) => renderToStaticMarkup(h(RotatingWords, { ...p, slotWidth: 'longest' } as RotatingWordsProps));
const WORDS = ['주문', '길 묻기', '자기소개', '인사'];

describe('RotatingWords slotWidth="longest" — 바꾸기 전 기본 그림과 같다 (서버 그림)', () => {
  it('앞 글 · 뒤 글 · 앞만 · 뒤만 · 둘 다 없음', () => {
    expect(html({ before: '일본어로 ', words: WORDS, after: ' 하기' })).toMatchSnapshot();
    expect(html({ before: '일본어로 ', words: WORDS })).toMatchSnapshot();
    expect(html({ words: ['봄', '여름', '가을', '겨울'], after: '에도 매일 한 장면' })).toMatchSnapshot();
    expect(html({ words: WORDS })).toMatchSnapshot();
  });
  it('낱말 하나 · 빈 목록', () => {
    expect(html({ before: '일본어로 ', words: ['주문'], after: ' 하기' })).toMatchSnapshot();
    expect(html({ words: [] })).toMatchSnapshot();
  });
  it('label · className · interval · rounds', () => {
    expect(html({ before: '일본어로 ', words: WORDS, after: ' 하기', label: '일본어로 여러 상황 말하기' })).toMatchSnapshot();
    expect(html({ before: '일본어로 ', words: WORDS, after: ' 하기', className: 'text-display text-text' })).toMatchSnapshot();
    expect(html({ words: ['봄', '여름'], after: '에도', interval: 1600, rounds: 0 })).toMatchSnapshot();
    expect(html({ words: ['봄', '여름'], after: '에도', rounds: 3 })).toMatchSnapshot();
  });
  it('앞뒤가 요소일 때 — 읽어 주는 문장은 글자인 것만', () => {
    expect(html({ before: h('strong', null, '일본어로 '), words: WORDS, after: h('em', null, ' 하기') })).toMatchSnapshot();
    expect(html({ before: h('strong', null, '일본어로 '), words: WORDS, after: ' 하기' })).toMatchSnapshot();
  });
});
