// AdminPage — 화면마다의 머리 막대(☰ · 위치 · 동작) + 굴러가는 본문(main). 쓰는 앱마다 손으로 짜던 것을 부품으로 옮겼다
import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AdminPage, AdminShell } from '../src/backoffice/AdminShell.tsx';
import { Sidebar } from '../src/navigation/Sidebar.tsx';

const html = (node: unknown) => renderToStaticMarkup(node as never);
const sidebar = h(Sidebar, { sections: [{ id: 'main', items: [{ id: 'home', label: '홈', href: '/admin' }] }], value: 'home' });
const inShell = (props: object, ...children: ReactNode[]) => html(h(AdminShell, { sidebar, contained: true }, h(AdminPage as never, props, ...children)));

describe('AdminPage', () => {
  it('세로 칸 안에 머리 막대 → 본문(main) 순서, 막대는 ☰ · 위치 · 동작 순서', () => {
    const out = inShell({ breadcrumb: h('span', { id: 'crumb' }, '위치'), actions: h('span', { id: 'act' }, '동작') }, h('p', null, '내용'));
    const page = out.slice(out.indexOf('<div class="flex min-h-0 min-w-0 flex-col bg-bg">'));
    expect(page).toMatch(/^<div class="flex min-h-0 min-w-0 flex-col bg-bg"><header /);
    expect(page).toContain('<header class="flex h-13 shrink-0 items-center gap-3 border-b border-border bg-surface px-4 @min-[1024px]/shell:px-5">');
    const menu = page.indexOf('aria-label="메뉴 열기"');
    const crumb = page.indexOf('id="crumb"');
    const act = page.indexOf('id="act"');
    const main = page.indexOf('<main');
    expect(menu).toBeGreaterThan(0);
    expect(crumb).toBeGreaterThan(menu);
    expect(act).toBeGreaterThan(crumb);
    expect(main).toBeGreaterThan(page.indexOf('</header>'));
    expect(page).toContain('<div class="ml-auto flex items-center gap-2"><span id="act">');
    // ☰ 는 머리 막대 높이에 맞춘 작은 단추, 앞을 조금 당긴다
    expect(page).toMatch(/<button[^>]*class="[^"]*-ml-1/);
    expect(page.slice(main)).toContain('<p>내용</p>');
  });
  it('동작이 없으면 오른쪽 칸을 그리지 않는다', () => {
    const out = inShell({ breadcrumb: '위치' });
    expect(out).not.toContain('ml-auto');
  });
  it('본문은 굴러가는 칸(main) — 기본 id 는 main, mainId · className 을 받는다', () => {
    const out = inShell({});
    expect(out).toContain('<main id="main" data-scroll-region="y" class="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pt-5 pb-10 @min-[1024px]/shell:px-6">');
    const custom = inShell({ mainId: 'content', className: 'max-w-5xl' });
    expect(custom).toMatch(/<main id="content" data-scroll-region="y" class="[^"]*overflow-y-auto[^"]* max-w-5xl"/);
    expect(custom).not.toContain('id="main"');
  });
  it('AdminShell 밖에서도 그린다 — ☰ 만 빠진다', () => {
    const out = html(h(AdminPage as never, { breadcrumb: '위치' }, '내용'));
    expect(out).toMatch(/^<div class="flex min-h-0 min-w-0 flex-col bg-bg"><header [^>]*>위치<\/header><main id="main"/);
    expect(out).not.toContain('<button');
  });
});
