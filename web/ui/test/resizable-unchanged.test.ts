// Resizable 에 stackBelow 를 더하기 전에 찍어 둔 서버 그림 — 새 속성을 안 쓰면 글자 하나까지 같아야 한다.
// 바뀌면 기존 화면이 달라진 것이다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Resizable } from '../src/backoffice/Resizable.tsx';

const two = [
  { id: 'list', label: '장면 목록', content: 'L', minSize: 20, maxSize: 60 },
  { id: 'detail', label: '장면 상세', content: 'D', minSize: 30 },
];

describe('Resizable — stackBelow 없이 그리면 전과 같다 (서버 그림)', () => {
  it('좌우 배치', () => {
    expect(renderToStaticMarkup(h(Resizable, { panels: two }))).toMatchSnapshot();
    expect(renderToStaticMarkup(h(Resizable, { panels: two, defaultSizes: [35, 65], storageKey: 'k', handleLabel: '나누기', className: 'h-72 w-full' }))).toMatchSnapshot();
  });
  it('위아래 배치 · 세 패널', () => {
    const three = ['a', 'b', 'c'].map((id) => ({ id, label: id, content: id, minSize: 15 }));
    expect(renderToStaticMarkup(h(Resizable, { direction: 'vertical', panels: three, className: 'h-80' }))).toMatchSnapshot();
  });
});
