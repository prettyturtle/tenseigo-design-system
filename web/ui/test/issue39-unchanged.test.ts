// 개선 요청 #39(메시지 칸 contentClassName)로 넓힌 ChatThread 는 새 속성을 안 쓰면 서버 그림이 넓히기 전과 글자 하나까지 같아야 한다.
// 스냅숏은 넓히기 전(0.11.2)에 찍어 두었다 — 바뀌면 기존 화면이 달라진 것이다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ChatThread, type ChatMessage, type ChatThreadProps } from '../src/learning/ChatThread.tsx';

const html = (p: Partial<ChatThreadProps>) => renderToStaticMarkup(h(ChatThread, { messages: MESSAGES, ...p }));
const MESSAGES: ChatMessage[] = [
  { id: '1', side: 'other', name: '하루', avatarText: '春', line: '{今日|きょう}はどう？', meaning: '오늘은 어때?', time: '오후 3:02', divider: '12월 8일' },
  { id: '2', side: 'me', line: '元気です！', status: 'read', time: '오후 3:03' },
  { id: '3', side: 'me', line: 'また明日', continued: true, pending: 'sending' },
];

describe('#39 — 새 속성 없이 그리면 전과 같다 (서버 그림)', () => {
  it('기본 · 입력 중 · 입력 자리', () => {
    expect(html({})).toMatchSnapshot();
    expect(html({ typing: '하루', composer: h('div', { id: 'composer' }) })).toMatchSnapshot();
  });
  it('일반 채팅 · 글 문단 · 앞쪽 불러오기(기다림 · 끝)', () => {
    expect(html({ plain: true, otherStyle: 'text', typing: '하루' })).toMatchSnapshot();
    expect(html({ onLoadOlder: () => {}, typing: '하루' })).toMatchSnapshot();
    expect(html({ onLoadOlder: () => {}, olderStatus: 'end', className: 'h-120' })).toMatchSnapshot();
  });
});
