// △ 부분 정답 — 채점은 ○ △ ✓ 세 가지. 진행 점·답 줄·결과 시트가 △ 를 ✓ 와 따로 그린다
import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AnswerLine } from '../src/learning/AnswerLine.tsx';
import { feedbackCopy, feedbackStamp } from '../src/learning/FeedbackSheet.tsx';
import { ProgressDots } from '../src/learning/ProgressDots.tsx';
import { TextField } from '../src/inputs/TextField.tsx';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);
const noop = () => {};

describe('△ 부분 정답', () => {
  it('ProgressDots — △(부분 정답)는 맞힘·틀림과 따로 센다', () => {
    const out = html(createElement(ProgressDots, { total: 4, current: 3, results: ['correct', 'partial', 'wrong'] }));
    expect(out).toContain('맞힘 1 · 부분 정답 1 · 틀림 1');
  });
  it('ProgressDots — △ 가 없으면 읽어 주는 글은 그대로', () => {
    const out = html(createElement(ProgressDots, { total: 3, current: 2, results: ['correct', 'wrong'] }));
    expect(out).toContain('맞힘 1 · 틀림 1');
    expect(out).not.toContain('부분 정답');
  });
  it('AnswerLine — partial 이면 부분 정답을 알리고 흔들지 않는다', () => {
    const out = html(createElement(AnswerLine, { tiles: [{ id: 'a', text: 'わあ' }], value: ['a'], onChange: noop, result: 'partial' }));
    expect(out).toContain('부분 정답. わあ');
  });
  // Sheet 는 브라우저에서만 그려지므로(서버 그림은 비어 있음) 결과마다의 문구·도장 표를 본다
  it('FeedbackSheet — partial 은 「거의 맞았어요」·계속, 도장은 △', () => {
    expect(feedbackCopy.partial).toEqual({ title: '거의 맞았어요', cta: '계속' });
    expect(feedbackStamp('partial').id).toBe('sankaku');
    expect(feedbackStamp('correct').id).toBe('maru');
    expect(feedbackStamp('wrong').id).toBe('check');
  });
});

describe('△ 부분 정답 — 일본어 답 입력', () => {
  it('TextField ja: partial 이면 정답 색 테두리(흔들지 않음)', () => {
    const out = html(createElement(TextField, { label: '답', variant: 'ja', value: 'うまれたお', result: 'partial' }));
    expect(out).toContain('inset-ring-correct');
    expect(out).not.toContain('inset-ring-wrong');
  });
});
