// 개선 요청 #23 — SpeechResult 낱말의 언어(wordLang). 일본어가 아닌 문장도 화면 읽기가 그 언어로 읽게 한다.
// 스냅숏은 wordLang 을 더하기 전 코드로 찍었다 — 주지 않으면(기본 ja) 글자 하나까지 같아야 한다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SpeechResult, type SpeechResultProps } from '../src/learning/SpeechResult.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const ja: SpeechResultProps['words'] = [
  { text: '{今日|きょう}は', judge: 'correct' },
  { text: 'いい', judge: 'close' },
  { text: '{天気|てんき}', judge: 'wrong' },
  { text: 'です', judge: 'missing' },
  { text: 'ね' },
];
const en: SpeechResultProps['words'] = [
  { text: 'How', judge: 'correct' },
  { text: 'are', judge: 'close' },
  { text: 'you', judge: 'wrong' },
  { text: 'today', judge: 'missing' },
];
const html = (p: SpeechResultProps) => renderToStaticMarkup(h(SpeechResult, p));

describe('#23 wordLang 을 주지 않으면 전과 같다 (서버 그림)', () => {
  it('기본 모양 — 점수 · 소리 · 받아 적는 중', () => {
    expect(html({ words: ja, interim: 'げんき', score: 80, recordingSrc: '/me.webm', modelSrc: '/line.mp3' })).toMatchSnapshot();
  });
  it('글자만 모양 — 받아 적는 중 · 빈 상태', () => {
    expect(html({ words: ja, interim: 'げんき', variant: 'compact', label: '인식 결과' })).toMatchSnapshot();
    expect(html({ variant: 'compact' })).toMatchSnapshot();
  });
  it('ja 로 시작하는 태그 · 빈 값은 기본과 같다', () => {
    for (const wordLang of ['ja', 'ja-JP', '']) {
      expect(html({ words: ja, interim: 'げ', wordLang })).toBe(html({ words: ja, interim: 'げ' }));
      expect(html({ words: ja, interim: 'げ', wordLang, variant: 'compact' })).toBe(html({ words: ja, interim: 'げ', variant: 'compact' }));
    }
  });
});

describe('#23 일본어가 아닌 낱말 (wordLang="en")', () => {
  for (const variant of ['default', 'compact'] as const) {
    describe(variant, () => {
      const out = html({ words: en, interim: 'and', wordLang: 'en', variant });
      it('낱말 · 받아 적는 중인 글에 lang="en", lang="ja" 는 없다', () => {
        for (const w of ['How', 'are', 'you', 'today']) expect(out).toContain(`<span lang="en">${w}</span>`);
        expect(out).toMatch(/<span lang="en" class="[^"]*text-text-subtle[^"]*">and<\/span>/);
        expect(out).not.toContain('lang="ja"');
      });
      it('일본어 글꼴(jp) · 후리가나를 쓰지 않는다', () => {
        expect(out).not.toMatch(/class="[^"]*\bjp\b/);
        expect(out).not.toContain('furi-');
      });
      it('판정 글자는 화면 언어 그대로 — lang 을 달지 않는다', () => {
        expect(out).toContain('<span class="sr-only">, 정답</span>');
        expect(out).toContain('<span class="sr-only">, 누락</span>');
        expect(out).not.toMatch(/<span[^>]*lang="en"[^>]*>(?:<span[^>]*>)*, /);
      });
      it('판정 칠은 일본어와 같다', () => {
        const looks = (s: string) => [...s.matchAll(/<span class="([^"]*)"><span lang=/g)].map((m) => m[1]);
        expect(looks(out)).toHaveLength(4);
        expect(looks(out)).toEqual(looks(html({ words: ja!.slice(0, 4), variant })));
      });
    });
  }
  it('후리가나 표기는 읽지 않고 글자 그대로 둔다', () => {
    expect(html({ words: [{ text: '{a|b}' }], wordLang: 'en' })).toContain('<span lang="en">{a|b}</span>');
    expect(html({ words: [{ text: '{a|b}' }], wordLang: 'en', variant: 'compact' })).toContain('<span lang="en">{a|b}</span>');
  });
  it('빈 상태 문구 · 묶음 이름은 화면 언어 — lang 없음', () => {
    const empty = html({ wordLang: 'en', variant: 'compact' });
    expect(empty).toBe(html({ variant: 'compact' }));
    expect(empty).not.toContain('lang=');
  });
  it('일본어 화면에서도 판정은 일본어, 낱말만 en', () => {
    const out = renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: h(SpeechResult, { words: en, wordLang: 'en' }) }));
    expect(out).toContain('<span lang="en">How</span><span class="sr-only">, 正解</span>');
  });
});
