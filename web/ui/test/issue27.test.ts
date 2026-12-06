// 이슈 #27 — 손가락 · 마우스로 연 Menu 시트는 항목이 아니라 시트 면에 포커스를 둔다 (키보드로 열면 지금처럼 첫 항목).
// 실제 포커스 이동은 스모크(Chromium · WebKit)가 보고, 여기서는 시트가 포커스를 줄 곳을 고르는 표시(data-autofocus)만 본다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MenuRow } from '../src/overlays/Menu.tsx';

const row = (extra: object) =>
  renderToStaticMarkup(h(MenuRow, { item: { value: 'a', label: '가' }, first: true, checkable: false, checked: false, onChoose: () => {}, tabbable: true, ...extra } as never));

describe('Menu 시트 열 때 포커스 (이슈 #27)', () => {
  it('autoFocus=false 면 첫 줄에 data-autofocus 가 없다 — 시트는 면에 포커스를 준다', () => {
    expect(row({ autoFocus: false })).not.toContain('data-autofocus');
  });
  it('autoFocus=false 여도 첫 줄은 Tab 순서에 그대로 남는다', () => {
    expect(row({ autoFocus: false })).toContain('tabindex="0"');
  });
  it('기본은 지금처럼 첫 줄(또는 고른 줄)이 data-autofocus', () => {
    expect(row({})).toContain('data-autofocus="true"');
    expect(row({ first: false })).not.toContain('data-autofocus');
  });
});
