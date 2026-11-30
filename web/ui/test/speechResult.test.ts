// SpeechResult — 알아들은 문장과 낱말마다의 판정(WordTile 채점 칠), 점수, 내 녹음 · 대사 다시 듣기
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { clampScore, SpeechResult } from '../src/learning/SpeechResult.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const words = [
  { text: '{今日|きょう}は', judge: 'correct' as const },
  { text: 'いい', judge: 'close' as const },
  { text: '{天気|てんき}', judge: 'wrong' as const },
];

describe('clampScore — 0~100 정수', () => {
  it('반올림', () => expect(clampScore(86.6)).toBe(87));
  it('범위 밖은 끝으로', () => {
    expect(clampScore(120)).toBe(100);
    expect(clampScore(-3)).toBe(0);
  });
  it('숫자가 아니면 0', () => expect(clampScore(Number.NaN)).toBe(0));
});

describe('서버 그림', () => {
  const out = renderToStaticMarkup(h(SpeechResult, { words, score: 86.6, recordingSrc: '/me.webm', modelSrc: '/line.mp3' }));
  it('판정 칠은 WordTile 과 같은 토큰 — 정답 · 오답은 테두리, 비슷함은 점선', () => {
    expect(out).toContain('bg-correct-soft shadow-[inset_0_0_0_1.5px_var(--color-correct)]');
    expect(out).toContain('bg-wrong-soft shadow-[inset_0_0_0_1.5px_var(--color-wrong)]');
    expect(out).toContain('outline-dashed');
  });
  it('판정은 글자로도 읽어 준다', () => {
    expect(out).toContain('<span class="sr-only">, 정답</span>');
    expect(out).toContain('<span class="sr-only">, 부분 정답</span>');
    expect(out).toContain('<span class="sr-only">, 오답</span>');
  });
  it('점수 — 보이는 값과 읽어 주는 값', () => {
    expect(out).toContain('>87점<');
    expect(out).toContain('발음 점수 — 100점 만점에 87점');
  });
  it('대사 듣기와 내 녹음 듣기', () => {
    expect(out).toContain('aria-label="대사 듣기"');
    expect(out).toContain('aria-label="내 녹음 듣기"');
  });
  it('묶음 이름', () => expect(out).toContain('aria-label="내가 말한 문장"'));
  it('받아 적는 중인 글은 옅게', () => {
    const live = renderToStaticMarkup(h(SpeechResult, { words: [{ text: 'こんにちは' }], interim: 'げんき' }));
    expect(live).toMatch(/class="[^"]*text-text-subtle[^"]*"[^>]*>げんき</);
    expect(live).not.toContain('sr-only">, ');
  });
  it('점수 · 소리가 없으면 그리지 않는다', () => {
    const bare = renderToStaticMarkup(h(SpeechResult, { words }));
    expect(bare).not.toContain('점');
    expect(bare).not.toContain('<button');
  });
  it('일본어 화면', () => {
    const ja = renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: h(SpeechResult, { words, score: 50, recordingSrc: '/me.webm' }) }));
    expect(ja).toContain('aria-label="自分の録音を聞く"');
    expect(ja).toContain(', 正解');
    expect(ja).not.toMatch(/[가-힣]/);
  });
});
