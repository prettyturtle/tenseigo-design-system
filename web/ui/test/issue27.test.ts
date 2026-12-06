// 이슈 #27 — 손가락 · 마우스로 연 Menu 시트는 항목이 아니라 시트에 포커스를 둔다 (키보드로 열면 지금처럼 첫 항목).
// 실제 포커스 이동은 스모크(Chromium · WebKit)가 보고, 여기서는 시트가 포커스를 줄 곳을 고르는 표시(data-autofocus)만 본다
import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { MenuRow, MenuSheet } from '../src/overlays/Menu.tsx';

// Sheet 는 화면이 뜬 뒤에야 그려서(서버 그림은 비어 있다) 안의 항목을 정적으로 볼 수 없다 — 내용만 그대로 그리는 대역으로 바꾼다
vi.mock('../src/overlays/Sheet.tsx', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../src/overlays/Sheet.tsx')>()),
  Sheet: ({ children }: { children?: ReactNode }) => h('div', null, children),
}));

const noop = () => {};
const row = (extra: object) =>
  renderToStaticMarkup(h(MenuRow, { item: { value: 'a', label: '가' }, first: true, checkable: false, checked: false, onChoose: noop, tabbable: true, ...extra } as never));
const sheet = (extra: object) =>
  renderToStaticMarkup(h(MenuSheet, { open: true, label: '공유', items: [{ value: 'a', label: '가' }, { value: 'b', label: '나' }], onChoose: noop, onClose: noop, ...extra } as never));

describe('Menu 시트 열 때 포커스 (이슈 #27)', () => {
  it('focusOnOpen=false 면 첫 줄에 data-autofocus 가 없다 — 시트는 시트에 포커스를 준다', () => {
    expect(row({ focusOnOpen: false })).not.toContain('data-autofocus');
  });
  it('focusOnOpen=false 여도 첫 줄은 Tab 순서에 그대로 남는다', () => {
    expect(row({ focusOnOpen: false })).toContain('tabindex="0"');
  });
  it('기본은 지금처럼 첫 줄(또는 고른 줄)이 data-autofocus', () => {
    expect(row({})).toContain('data-autofocus="true"');
    expect(row({ first: false })).not.toContain('data-autofocus');
  });
  it("MenuSheet initialFocus='panel' 이면 어느 항목에도 data-autofocus 가 없고, 첫 항목은 Tab 순서에 남는다", () => {
    const out = sheet({ initialFocus: 'panel' });
    expect(out).toContain('role="menuitem"');
    expect(out).not.toContain('data-autofocus');
    expect(out).toContain('tabindex="0"');
  });
  it('MenuSheet 기본(item) · 고른 값이 있으면 그 항목이 data-autofocus', () => {
    expect(sheet({}).match(/data-autofocus/g)).toHaveLength(1);
    expect(sheet({ selectedValue: 'b' })).toMatch(/data-autofocus="true"[^>]*>(?:(?!<button).)*나/);
  });
});
