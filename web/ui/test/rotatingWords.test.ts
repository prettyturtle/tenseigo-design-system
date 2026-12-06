// RotatingWords 기본 자리 폭 = 지금 낱말. 서버 그림은 재지 않고도 첫 낱말 폭이 되도록 첫 낱말만 흐름 안에 두고 나머지는 띄운다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { RotatingWords, type RotatingWordsProps } from '../src/marketing/RotatingWords.tsx';

const html = (p: RotatingWordsProps) => renderToStaticMarkup(h(RotatingWords, p));
const WORDS = ['주문', '길 묻기', '자기소개', '인사'];
/** 낱말 span 들의 class — 바뀌는 자리 안의 자식 */
const wordClasses = (out: string) => [...out.matchAll(/<span class="([^"]*)">([^<]*)<\/span>/g)].filter(([, , w]) => WORDS.includes(w!) || ['봄', '여름'].includes(w!));

describe('RotatingWords 기본 — 자리 폭이 지금 낱말을 따른다 (서버 그림)', () => {
  const out = html({ before: '일본어로 ', words: WORDS, after: ' 하기' });

  it('읽어 주는 문장은 그대로 한 문장', () => {
    expect(out).toContain('<span class="sr-only">일본어로 주문 하기</span>');
  });
  it('서버 그림에 잰 폭(인라인 width)이 없다', () => {
    expect(out).not.toContain('style=');
    expect(out).not.toContain('width');
  });
  it('첫 낱말만 흐름 안에 있고 나머지는 띄워서 자리 폭에 들지 않는다', () => {
    const words = wordClasses(out);
    expect(words.map(([, , w]) => w)).toEqual(WORDS);
    const [first, ...rest] = words;
    expect(first![1]).toContain('[grid-area:1/1]');
    expect(first![1]).not.toContain('absolute');
    expect(first![1]).toContain('opacity-100');
    for (const [, c] of rest) {
      expect(c).toContain('absolute');
      expect(c).not.toContain('[grid-area:1/1]');
      expect(c).toContain('opacity-0');
    }
  });
  it('낱말은 한 줄 — 띄운 낱말이 좁은 자리 안에서 꺾이지 않는다', () => {
    for (const [, c] of wordClasses(out)) expect(c).toContain('whitespace-nowrap');
  });
  it('띄운 낱말의 기준이 되도록 자리는 relative, 위아래로 움직이는 낱말은 자리 밖에서 잘린다', () => {
    expect(out).toMatch(/<span class="[^"]*\brelative\b[^"]*\binline-grid\b[^"]*overflow-hidden[^"]*">/);
  });
  it('서버 그림에는 움직임 클래스가 없다', () => {
    expect(out).not.toContain('translate-y-2');
    expect(out).not.toContain('transition-[width]');
    expect(out).not.toContain('delay-');
  });
  it('slotWidth="longest" 와 그림이 다르다', () => {
    expect(out).not.toBe(html({ before: '일본어로 ', words: WORDS, after: ' 하기', slotWidth: 'longest' }));
  });
  it('slotWidth="current" 는 기본과 같다', () => {
    expect(html({ before: '일본어로 ', words: WORDS, after: ' 하기', slotWidth: 'current' })).toBe(out);
  });
  it('낱말 하나 — 흐름 안에 그대로', () => {
    const one = wordClasses(html({ words: ['봄'], after: '에도' }));
    expect(one).toHaveLength(1);
    expect(one[0]![1]).toContain('[grid-area:1/1]');
  });
});
