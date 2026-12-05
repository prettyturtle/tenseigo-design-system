// 개선 요청 #19 — SpeechResult 의 누락 판정(missing)과 표 칸에 넣는 글자만 모양(variant="compact"). 기본 모양은 그대로다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SpeechResult, type SpeechResultProps } from '../src/learning/SpeechResult.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const words: SpeechResultProps['words'] = [
  { text: '{今日|きょう}は', judge: 'correct' },
  { text: 'いい', judge: 'close' },
  { text: '{天気|てんき}', judge: 'wrong' },
  { text: 'です', judge: 'missing' },
];
const html = (p: SpeechResultProps) => renderToStaticMarkup(h(SpeechResult, p));
const ja = (p: SpeechResultProps) => renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: h(SpeechResult, p) }));
/** 글자를 품은 낱말 칸의 class — 낱말 글자 바로 앞 여는 태그를 찾는다 */
const wordClass = (out: string, text: string) => new RegExp(`<span class="([^"]*)">(?:<span[^>]*>)*${text}`).exec(out)?.[1] ?? '';

describe('#19 누락 판정 — 기본 모양', () => {
  const out = html({ words });
  it('칠 없이 점선 테두리 + 옅은 글자 — 바탕 색이 아니라 선 모양 · 빈 바탕으로 가른다', () => {
    const c = wordClass(out, 'です');
    expect(c).toContain('outline-dotted');
    expect(c).toContain('outline-border-input');
    expect(c).toContain('text-text-muted');
    expect(c).not.toMatch(/\bbg-/);
  });
  it('판정을 글자로도 읽어 준다 — 한국어 · 일본어', () => {
    expect(out).toContain('<span class="sr-only">, 누락</span>');
    expect(ja({ words })).toContain('<span class="sr-only">, 言い漏れ</span>');
  });
  it('variant="default" 는 주지 않은 것과 같은 그림이다', () => {
    expect(html({ words, variant: 'default', score: 50, recordingSrc: '/me.webm' })).toBe(html({ words, score: 50, recordingSrc: '/me.webm' }));
  });
});

describe('#19 글자만 모양 (variant="compact")', () => {
  const out = html({ words, variant: 'compact', score: 80, recordingSrc: '/me.webm', modelSrc: '/line.mp3' });
  it('점수 · 듣기 버튼 · 낱말 상자(테두리 · 모서리 · 안쪽 여백) · 후리가나가 없다', () => {
    expect(out).not.toContain('<button');
    expect(out).not.toContain('80');
    expect(out).not.toContain('<ruby');
    expect(out).not.toContain('text-ja-line');
    expect(out).not.toMatch(/\b(shadow-|outline-|rounded-|px-1)/);
  });
  it('낱말은 형광펜처럼 판정 바탕을 칠한 글로 한 줄에 흐른다 — 글자 색은 본문 그대로(정답 색 글자는 밝은 바탕에서 4.5 미만)', () => {
    expect(out).not.toContain('flex');
    expect(wordClass(out, '今日は')).toContain('bg-correct-soft');
    expect(wordClass(out, 'いい')).toContain('bg-correct-soft');
    expect(wordClass(out, '天気')).toContain('bg-wrong-soft');
    expect(wordClass(out, 'です')).toContain('text-text-muted');
    expect(wordClass(out, 'です')).not.toMatch(/\bbg-/);
    expect(out).not.toMatch(/\btext-(correct|wrong)\b/);
    expect(out).toContain('lang="ja"');
  });
  it('색만으로 가르지 않는다 — 비슷함 긴 점선 · 오답 실선 · 누락 짧은 점선 밑줄, 정답은 밑줄 없음', () => {
    expect(wordClass(out, '今日は')).not.toContain('underline');
    expect(wordClass(out, 'いい')).toMatch(/underline.*decoration-dashed|decoration-dashed.*underline/);
    expect(wordClass(out, '天気')).toContain('underline');
    expect(wordClass(out, 'いい')).toContain('decoration-correct');
    expect(wordClass(out, '天気')).toContain('decoration-wrong');
    expect(wordClass(out, '天気')).not.toMatch(/decoration-(dashed|dotted)/);
    expect(wordClass(out, 'です')).toMatch(/underline.*decoration-dotted|decoration-dotted.*underline/);
  });
  it('판정은 글자로 읽어 준다', () => {
    for (const s of ['정답', '부분 정답', '오답', '누락']) expect(out).toContain(`<span class="sr-only">, ${s}</span>`);
  });
  it('묶음 이름은 그대로 — label 로 바꿀 수 있다', () => {
    expect(out).toContain('role="group"');
    expect(out).toContain('aria-label="내가 말한 문장"');
    expect(html({ words, variant: 'compact', label: '인식 결과' })).toContain('aria-label="인식 결과"');
  });
  it('판정 전 낱말은 칠하지 않는다', () => {
    const bare = html({ words: [{ text: 'はい' }], variant: 'compact' });
    expect(wordClass(bare, 'はい')).not.toMatch(/\bbg-|text-text-muted|underline/);
    expect(bare).not.toContain('sr-only');
  });
  it('받아 적는 중인 글은 옅게 잇는다', () => {
    const live = html({ words: [{ text: 'こんにちは' }], interim: 'げんき', variant: 'compact' });
    expect(live).toMatch(/class="[^"]*text-text-subtle[^"]*"[^>]*>げんき</);
  });
  it('빈 상태 — 낱말도 받아 적는 중인 글도 없으면 문구 사전의 「인식된 말 없음」', () => {
    expect(html({ variant: 'compact' })).toContain('인식된 말 없음');
    expect(html({ words: [], interim: '', variant: 'compact' })).toContain('인식된 말 없음');
    expect(html({ words: [], interim: 'げ', variant: 'compact' })).not.toContain('인식된 말 없음');
    expect(ja({ variant: 'compact' })).toContain('認識された言葉なし');
  });
  it('기본 모양에는 빈 상태 문구를 더하지 않는다 (그림 그대로)', () => {
    expect(html({})).not.toContain('인식된 말 없음');
  });
  it('일본어 화면에는 한국어가 섞이지 않는다', () => {
    const out = ja({ words, variant: 'compact' });
    expect(out).toContain(', 正解');
    expect(out).toContain(', 言い漏れ');
    expect(out).not.toMatch(/[가-힣]/);
  });
});
