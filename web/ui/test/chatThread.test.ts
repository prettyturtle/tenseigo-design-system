// ChatThread — 맨 아래 붙어 있는지 · 서버 그림
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ChatThread, isNearBottom } from '../src/learning/ChatThread.tsx';

describe('isNearBottom — 맨 아래 근처면 새 메시지에 따라 내려간다', () => {
  it('끝이면 true', () => expect(isNearBottom({ scrollTop: 600, scrollHeight: 1000, clientHeight: 400 })).toBe(true));
  it('조금 위(48 안)면 true', () => expect(isNearBottom({ scrollTop: 560, scrollHeight: 1000, clientHeight: 400 })).toBe(true));
  it('그보다 위로 올렸으면 false', () => expect(isNearBottom({ scrollTop: 300, scrollHeight: 1000, clientHeight: 400 })).toBe(false));
  it('굴릴 것이 없으면 true', () => expect(isNearBottom({ scrollTop: 0, scrollHeight: 300, clientHeight: 400 })).toBe(true));
});

describe('서버 그림', () => {
  const messages = [
    { id: '1', side: 'other' as const, name: '다나카 선생님', line: '{今日|きょう}はどう？', meaning: '오늘은 어때?', time: '오후 3:02' },
    { id: '2', side: 'me' as const, line: '元気です！' },
  ];
  const out = renderToStaticMarkup(h(ChatThread, { messages, typing: '다나카 선생님', composer: h('div', { id: 'composer' }) }));
  it('대화 기록 — role="log" · polite', () => {
    expect(out).toContain('role="log"');
    expect(out).toContain('aria-live="polite"');
    expect(out).toContain('aria-label="대화"');
  });
  it('양쪽 말풍선 · 내 이름 기본값 · 넘긴 시각 글자 그대로', () => {
    expect(out).toContain('다나카 선생님');
    expect(out).toContain('나');
    expect(out).toContain('오후 3:02');
  });
  it('입력 중 표시와 입력칸 자리', () => {
    expect(out).toContain('다나카 선생님 입력 중');
    expect(out).toContain('id="composer"');
  });
  it('첫 그림에는 「새 메시지 보기」가 없다', () => expect(out).not.toContain('새 메시지 보기'));
});

describe('내 말풍선은 SpeakerBubble 의 side="me" 로 그린다', () => {
  const out = renderToStaticMarkup(h(ChatThread, { messages: [{ id: '1', side: 'me' as const, line: '元気です！' }] }));
  it('안쪽 구조에 기대는 선택자 없이 뒤집힌다', () => {
    expect(out).not.toContain('[&amp;&gt;div');
    expect(out).toContain('flex-row-reverse');
    expect(out).toContain('bg-accent-soft');
  });
});
