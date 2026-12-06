// 개선 요청 #33(칩 줄 끝 흐림 · 줄 바꿔 감기 wrapSuggestions)으로 넓힌 ChatComposer · ScrollFog 는 새 속성을 안 쓰면 서버 그림이 넓히기 전과 글자 하나까지 같아야 한다.
// 흐림은 화면이 뜬 뒤에만 단다. 스냅숏은 넓히기 전(0.10.0)에 찍어 두었다 — 바뀌면 기존 화면이 달라진 것이다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ScrollFog } from '../src/data-display/ScrollFog.tsx';
import { ChatComposer, type ChatComposerProps } from '../src/learning/ChatComposer.tsx';

const html = (p: Omit<ChatComposerProps, 'onSend'>) => renderToStaticMarkup(h(ChatComposer, { onSend: () => {}, ...p }));
const chips = ['楽しかった！', 'まあまあかな。', 'ちょっと疲れた…'];

describe('#33 — 새 속성 없이 그리면 전과 같다 (서버 그림)', () => {
  it('답변 예시 칩 — 채우기 · 바로 보내기 · 고른 칩 · 한국어', () => {
    expect(html({ suggestions: chips })).toMatchSnapshot();
    expect(html({ suggestions: chips, pickMode: 'send' })).toMatchSnapshot();
    expect(html({ suggestions: chips, value: 'まあまあかな。', onValueChange: () => {} })).toMatchSnapshot();
    expect(html({ suggestions: ['네', '아니요'], lang: 'ko', suggestionsLabel: '빠른 답' })).toMatchSnapshot();
  });
  it('꺼짐 · 답하는 중 · 상자 모양 · 칩 없음', () => {
    expect(html({ suggestions: chips, disabled: true })).toMatchSnapshot();
    expect(html({ suggestions: chips, pickMode: 'send', responding: true, onStop: () => {} })).toMatchSnapshot();
    expect(html({ suggestions: chips, variant: 'box', onVoiceMode: () => {} })).toMatchSnapshot();
    expect(html({ suggestions: [] })).toMatchSnapshot();
    expect(html({})).toMatchSnapshot();
  });
  it('ScrollFog 그대로 · 스크롤 막대 숨김', () => {
    expect(renderToStaticMarkup(h(ScrollFog, { children: 'x' }))).toMatchSnapshot();
    expect(renderToStaticMarkup(h(ScrollFog, { hideScrollbar: true, className: 'mb-3', children: 'x' }))).toMatchSnapshot();
  });
});
