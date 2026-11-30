// FileTrigger — 보이는 버튼이 숨긴 파일 입력을 연다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Button } from '../src/actions/Button.tsx';
import { FileTrigger } from '../src/actions/FileTrigger.tsx';

const noop = () => {};

describe('FileTrigger 그림', () => {
  it('숨긴 입력에 accept · multiple · capture', () => {
    const out = renderToStaticMarkup(h(FileTrigger, { accept: ['image/*', '.pdf'], multiple: true, capture: 'environment', onSelect: noop, children: h(Button, null, '사진 선택') }));
    expect(out).toMatch(/<input type="file"[^>]*accept="image\/\*,\.pdf"/);
    expect(out).toMatch(/<input[^>]*multiple=""/);
    expect(out).toMatch(/<input[^>]*capture="environment"/);
    expect(out).toMatch(/<input[^>]*hidden=""/);
    expect(out).toMatch(/<input[^>]*tabindex="-1"/);
    expect(out).toContain('>사진 선택<');
  });
  it('고르지 않은 것은 달지 않는다', () => {
    const out = renderToStaticMarkup(h(FileTrigger, { onSelect: noop, children: h(Button, null, '파일') }));
    expect(out).not.toMatch(/accept=|multiple|capture/);
  });
});
