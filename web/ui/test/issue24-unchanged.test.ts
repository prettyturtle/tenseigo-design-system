// 개선 요청 #24(말마다 plain · plainRuby)가 넓힌 부품은 새 속성을 안 쓰면 서버 그림이 넓히기 전과 글자 하나까지 같아야 한다.
// 스냅숏은 넓히기 전(0.8.0)에 찍어 두었다 — 바뀌면 기존 화면이 달라진 것이다
import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ChatThread } from '../src/learning/ChatThread.tsx';
import { SpeakerBubble } from '../src/learning/SpeakerBubble.tsx';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);

const messages = [
  { id: '1', side: 'other' as const, name: '하루', avatarText: '春', line: '{今日|きょう}はどう？\n둘째 줄', pron: '쿄-와 도-?', meaning: '오늘은 어때?', time: '오후 3:02', quote: { name: '나', text: '{元気|げんき}?' } },
  { id: '2', side: 'me' as const, line: '{元気|げんき}です！', time: '오후 3:03' },
  { id: '3', side: 'other' as const, name: '하루', line: '「{名前|なまえ}」는 이름이에요', revealable: true, footer: h('span', null, 'f') },
];

describe('#24 — 새 속성 없이 그리면 전과 같다 (서버 그림)', () => {
  it('ChatThread — plain 끔 · 켬, bubble · text', () => {
    expect(html(h(ChatThread, { messages }))).toMatchSnapshot();
    expect(html(h(ChatThread, { messages, plain: true }))).toMatchSnapshot();
    expect(html(h(ChatThread, { messages, otherStyle: 'text' }))).toMatchSnapshot();
    expect(html(h(ChatThread, { messages, plain: true, otherStyle: 'text' }))).toMatchSnapshot();
  });
  it('SpeakerBubble — plain 끔 · 켬', () => {
    const p = { name: '하루', line: '「{名前|なまえ}」는\n이름', pron: '[나마에]', meaning: '이름' };
    expect(html(h(SpeakerBubble, p))).toMatchSnapshot();
    expect(html(h(SpeakerBubble, { ...p, plain: true }))).toMatchSnapshot();
    expect(html(h(SpeakerBubble, { ...p, plain: true, revealable: false, faded: true }))).toMatchSnapshot();
  });
});
