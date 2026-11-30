// InlineAlert — 제목·행동·닫기 없이 설명만 있으면 아이콘 칸 높이를 설명 줄 높이(type.caption)로 두어 첫 줄 가운데에 맞춘다. 그 밖의 모양은 그대로
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { InlineAlert } from '../src/feedback/InlineAlert.tsx';

const LINE = 'h-(--text-caption--line-height)';
const html = (props: Record<string, unknown>) => renderToStaticMarkup(createElement(InlineAlert, props as never, '설명 글'));

describe('InlineAlert icon alignment', () => {
  it('a body-only alert sits its icon on the first line of the body', () => {
    expect(html({ tone: 'info' })).toContain(LINE);
  });
  it('a title, an action or a dismiss button keeps the old top-aligned icon', () => {
    expect(html({ tone: 'info', title: '제목' })).not.toContain(LINE);
    expect(html({ tone: 'info', action: createElement('button', null, '행동') })).not.toContain(LINE);
    expect(html({ tone: 'info', onDismiss: () => {} })).not.toContain(LINE);
  });
});
