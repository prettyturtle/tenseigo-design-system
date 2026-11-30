// 글자 나누기 — 언어를 정해 두고, 합친 글자를 쪼개지 않는다
import { describe, expect, it } from 'vitest';
import { graphemes } from '../src/lib/graphemes.ts';
import { typewriterUnits } from '../src/learning/TypewriterText.tsx';

describe('graphemes', () => {
  it('합친 글자 · 이모지를 한 글자로', () => {
    expect(graphemes('がき', 'ja')).toEqual(['が', 'き']);
    expect(graphemes('👍🏽a', 'ko')).toEqual(['👍🏽', 'a']);
    expect(graphemes('', 'ja')).toEqual([]);
  });
  it('TypewriterText 가 같은 나눔을 쓴다 (RubyText 는 lib 을 바로 쓴다)', () => {
    const s = 'こんにちは、が👍🏽 안녕';
    expect(typewriterUnits([{ text: s }], 'ko')).toBe(graphemes(s, 'ko').length);
  });
  it('Intl.Segmenter 가 없으면 코드 포인트 단위', () => {
    const real = Object.getOwnPropertyDescriptor(Intl, 'Segmenter')!;
    Reflect.deleteProperty(Intl, 'Segmenter');
    try {
      expect(graphemes('a👍🏽', 'ja')).toEqual(Array.from('a👍🏽'));
    } finally {
      Object.defineProperty(Intl, 'Segmenter', real);
    }
  });
});
