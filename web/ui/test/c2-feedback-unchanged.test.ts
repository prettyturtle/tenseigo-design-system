// FeedbackSheet 에 「내 답」 줄을 더해도, 안 쓰면 시트 안의 그림이 넓히기 전과 같아야 한다.
// Sheet 는 브라우저에서만 열리므로(포털) 여기서는 내용과 아래 칸을 그 자리에 그리는 가짜로 바꿔 본다. 스냅숏은 넓히기 전에 찍었다
import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../src/overlays/Sheet.tsx', () => ({
  Sheet: ({ children, footer, label }: { children: ReactNode; footer?: ReactNode; label?: string }) =>
    createElement('section', { 'aria-label': label }, children, footer),
}));

const { FeedbackSheet } = await import('../src/learning/FeedbackSheet.tsx');
const html = (node: ReactNode) => renderToStaticMarkup(node as never);
const noop = () => {};
const base = { open: true, onRequestClose: noop, onContinue: noop, contained: true };

describe('FeedbackSheet — myAnswer 를 안 쓰면 그대로', () => {
  it('정답', () => expect(html(createElement(FeedbackSheet, { ...base, result: 'correct', subtitle: '딱 맞는 인사', onReplay: noop }))).toMatchSnapshot());
  it('부분 정답', () => expect(html(createElement(FeedbackSheet, { ...base, result: 'partial', answer: 'お{疲|つか}れさま' }))).toMatchSnapshot());
  it('오답 · 한국어 답', () =>
    expect(html(createElement(FeedbackSheet, { ...base, result: 'wrong', answer: '수고하셨어요', answerLang: 'ko', explanation: '선배에게는 정중하게' }))).toMatchSnapshot());
});
