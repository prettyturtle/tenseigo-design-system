import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DialogueLineEditor } from '../src/backoffice/DialogueLineEditor.tsx';

const line = { id: 'l1', speaker: 'me', ja: '私は韓国人です', ko: '저는 한국인이에요', kana: 'わたしはかんこくじんです' };
const render = (extra: Record<string, unknown> = {}) =>
  renderToStaticMarkup(createElement(DialogueLineEditor, { index: 1, line, speakers: [{ id: 'me', name: '하루' }], onChange: () => {}, withReading: true, ...extra }));

describe('DialogueLineEditor reading field', () => {
  it('labels the reading field visibly', () => {
    expect(render()).toMatch(/<label[^>]*>읽는 법 \(히라가나\)<\/label>/);
  });
  it('shows the reading note and an error look when the reading does not line up', () => {
    const html = render({ readingHelp: '자동 읽기와 달라요', readingInvalid: true });
    expect(html).toContain('자동 읽기와 달라요');
    expect(html).toContain('aria-invalid="true"');
  });
});
