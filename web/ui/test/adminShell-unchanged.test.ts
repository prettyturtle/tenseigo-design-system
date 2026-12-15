// AdminPage 를 같은 파일에 더한 뒤에도 AdminShell · AdminMenuButton 의 서버 그림은 글자 하나까지 같아야 한다.
// 스냅숏은 더하기 전(0.16.0)에 찍어 두었다 — 바뀌면 기존 화면이 달라진 것이다
// AdminPage 를 더한 변경이 모양을 바꾸지 않았음을 묶는 것 — 일부러 모양을 바꿀 때는 스냅숏을 다시 찍는다
import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AdminMenuButton, AdminShell } from '../src/backoffice/AdminShell.tsx';
import { Sidebar } from '../src/navigation/Sidebar.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const html = (node: unknown) => renderToStaticMarkup(node as never);
const sidebar = h(Sidebar, { sections: [{ id: 'main', items: [{ id: 'home', label: '홈', href: '/admin' }, { id: 'users', label: '사용자' }] }], value: 'home' });
const body = (button: ReactNode = h(AdminMenuButton)) => h('main', { id: 'main' }, h('header', null, button), '본문');

describe('AdminShell · AdminMenuButton — 서버 그림이 전과 같다', () => {
  it('AdminShell — 기본 · contained · className', () => {
    expect(html(h(AdminShell, { sidebar }, body()))).toMatchSnapshot();
    expect(html(h(AdminShell, { sidebar, contained: true }, body()))).toMatchSnapshot();
    expect(html(h(AdminShell, { sidebar, contained: true, className: 'rounded-lg' }, body()))).toMatchSnapshot();
    expect(html(h(AdminShell, { sidebar }))).toMatchSnapshot();
  });
  it('AdminMenuButton — 크기 · 변형 · 이름 · className', () => {
    expect(html(h(AdminShell, { sidebar }, body(h(AdminMenuButton, { size: 'sm', className: '-ml-1' }))))).toMatchSnapshot();
    expect(html(h(AdminShell, { sidebar }, body(h(AdminMenuButton, { label: '메뉴', variant: 'ghost' }))))).toMatchSnapshot();
    expect(html(h(AdminMenuButton, { size: 'sm' }))).toBe('');
  });
  it('일본어 화면', () => {
    expect(html(h(UiTextProvider, { locale: 'ja', children: h(AdminShell, { sidebar, contained: true }, body(h(AdminMenuButton, { size: 'sm' }))) }))).toMatchSnapshot();
  });
});
