// AdminShell — 서버 첫 그림: 넓은 화면 틀(메뉴 칸 + 본문)과 좁은 화면의 ☰ 단추가 CSS 로만 갈린다. 서랍은 첫 그림에 없다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AdminMenuButton, AdminShell, closesDrawer, type PressTarget } from '../src/backoffice/AdminShell.tsx';
import { Sidebar } from '../src/navigation/Sidebar.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const html = (node: unknown) => renderToStaticMarkup(node as never);
const sidebar = h(Sidebar, { sections: [{ id: 'main', items: [{ id: 'home', label: '홈', href: '/admin' }] }], value: 'home' });
const shell = (extra: object = {}) => h(AdminShell, { sidebar, ...extra }, h('main', { id: 'main' }, h(AdminMenuButton), '본문'));

describe('AdminMenuButton', () => {
  it('셸 밖이면 아무것도 그리지 않는다', () => {
    expect(html(h(AdminMenuButton))).toBe('');
  });
  it('셸 안이면 좁을 때만 보이는 ☰ 단추 — 읽어 주는 이름 · 닫힘 상태', () => {
    const out = html(shell());
    expect(out).toMatch(/<button[^>]*aria-label="메뉴 열기"/);
    expect(out).toMatch(/aria-label="메뉴 열기"[^>]*aria-expanded="false"|aria-expanded="false"[^>]*aria-label="메뉴 열기"/);
    expect(out).toMatch(/<button[^>]*class="[^"]*@min-\[1024px\]\/shell:hidden/);
  });
  it('일본어 화면이면 일본어 이름', () => {
    expect(html(h(UiTextProvider, { locale: 'ja', children: shell() }))).toContain('aria-label="メニューを開く"');
  });
});

describe('AdminShell', () => {
  it('이름 붙인 컨테이너 안의 그리드 — 넓으면(1024px, breakpoint.lg 와 같은 px — 글자 크기 설정과 무관) 메뉴 칸 + 본문, 좁으면 본문 한 칸', () => {
    const out = html(shell());
    expect(out).toMatch(/class="[^"]*@container\/shell/);
    expect(out).toContain('@min-[1024px]/shell:grid-cols-[var(--sidebar-width)_minmax(0,1fr)]');
    expect(out).not.toContain('@5xl');
    expect(out).toContain('grid-cols-[minmax(0,1fr)]');
    // 메뉴 칸은 좁으면 숨고 넓으면 감싼 칸 없이 그리드 칸이 된다
    expect(out).toMatch(/<div class="hidden @min-\[1024px\]\/shell:contents"><nav /);
    expect(out).toContain('<main id="main">');
  });
  it('서버 첫 그림에는 서랍이 없다 — 메뉴는 한 번만', () => {
    const out = html(shell());
    expect(out).not.toContain('<dialog');
    expect(out).not.toContain('role="dialog"');
    expect(out.match(/<nav /g)?.length).toBe(1);
  });
  it('기본은 화면에 깔리고(fixed inset-0), contained 면 부모 칸에 맞춘다', () => {
    expect(html(shell())).toMatch(/^<div class="[^"]*fixed inset-0/);
    const boxed = html(shell({ contained: true, className: 'rounded-lg' }));
    expect(boxed).toMatch(/^<div class="[^"]*relative/);
    expect(boxed).not.toMatch(/^<div class="[^"]*fixed/);
    expect(boxed).toMatch(/^<div class="[^"]*rounded-lg/);
  });
});

// 서랍 안 누름 판별 — DOM 없이 돌도록 판별에 쓰는 속성만 가진 가짜 요소
const node = (tag: string, attrs: Record<string, string> = {}, parent: PressTarget | null = null): PressTarget => ({
  tagName: tag.toUpperCase(),
  parentElement: parent,
  getAttribute: (n) => attrs[n] ?? null,
  hasAttribute: (n) => n in attrs,
});

describe('closesDrawer — 서랍 안에서 무엇을 누르면 닫는가', () => {
  const root = node('div');
  const none = {};
  it('링크(안의 글자 포함) · 보통 단추는 닫는다', () => {
    const link = node('a', { href: '/admin' }, root);
    expect(closesDrawer(link, root, none)).toBe(true);
    expect(closesDrawer(node('span', {}, link), root, none)).toBe(true);
    expect(closesDrawer(node('button', { type: 'button' }, root), root, none)).toBe(true);
  });
  it('켜고 끄는 단추(aria-pressed) · 스위치(role=switch)는 두고 연다', () => {
    expect(closesDrawer(node('button', { 'aria-pressed': 'false' }, root), root, none)).toBe(false);
    expect(closesDrawer(node('button', { role: 'switch', 'aria-checked': 'true' }, root), root, none)).toBe(false);
    expect(closesDrawer(node('span', {}, node('div', { role: 'switch' }, root)), root, none)).toBe(false);
  });
  it('무언가를 펼치는 단추(aria-haspopup · aria-expanded)와 못 누르는 단추는 두고 연다', () => {
    expect(closesDrawer(node('button', { 'aria-haspopup': 'menu' }, root), root, none)).toBe(false);
    expect(closesDrawer(node('button', { 'aria-expanded': 'false' }, root), root, none)).toBe(false);
    expect(closesDrawer(node('button', { disabled: '' }, root), root, none)).toBe(false);
    expect(closesDrawer(node('a', { href: '/x', 'aria-disabled': 'true' }, root), root, none)).toBe(false);
  });
  it('입력칸 · href 없는 a · 빈 자리는 닫지 않는다', () => {
    expect(closesDrawer(node('input', { type: 'checkbox' }, node('label', {}, root)), root, none)).toBe(false);
    expect(closesDrawer(node('a', {}, root), root, none)).toBe(false);
    expect(closesDrawer(node('div', {}, root), root, none)).toBe(false);
    expect(closesDrawer(root, root, none)).toBe(false);
    expect(closesDrawer(null, root, none)).toBe(false);
  });
  it('서랍 밖(다른 층으로 옮겨 그린 것)의 누름은 닫지 않는다', () => {
    expect(closesDrawer(node('a', { href: '/x' }), root, none)).toBe(false);
  });
  it('⌘ · Ctrl · Shift 를 누른 클릭(새 탭 · 새 창)은 닫지 않는다', () => {
    const link = node('a', { href: '/admin' }, root);
    expect(closesDrawer(link, root, { metaKey: true })).toBe(false);
    expect(closesDrawer(link, root, { ctrlKey: true })).toBe(false);
    expect(closesDrawer(link, root, { shiftKey: true })).toBe(false);
  });
});
