// 화면 본보기(web/ui/templates/backoffice)는 쓰는 앱이 그대로 복사해 간다 — 서버 그림에서 ☰ · 본문(main)이 하나씩이고, 그리는 시각에 따라 달라지지 않아야 한다.
// web/ui 가 아니라 여기 두는 까닭: 본보기는 @tenseigo/ui/… 로 자기 패키지를 가져오고, 그 이름을 원본(src)으로 푸는 조건(tenseigo-source)은 문서 사이트 설정에만 있다
import { AdminShell } from '@tenseigo/ui/backoffice/AdminShell';
import { AdminLayout, AdminSidebar } from '@tenseigo/ui/templates/backoffice/AdminLayout.tsx';
import { DashboardScreen, SAMPLE_DASHBOARD } from '@tenseigo/ui/templates/backoffice/DashboardScreen.tsx';
import { DetailScreen, SAMPLE_NOTICE } from '@tenseigo/ui/templates/backoffice/DetailScreen.tsx';
import { ListScreen, SAMPLE_NOTICES } from '@tenseigo/ui/templates/backoffice/ListScreen.tsx';
import { LoginScreen } from '@tenseigo/ui/templates/backoffice/LoginScreen.tsx';
import { createElement as h, type ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

const noop = () => {};
const save = async () => {};
const inShell = (screen: ReactNode) => h(AdminShell, { sidebar: h(AdminSidebar, { current: '/admin/notices' }), children: screen });
const screens: [string, () => ReactNode][] = [
  ['AdminLayout + DashboardScreen', () => h(AdminLayout, { current: '/admin', navigate: noop, children: h(DashboardScreen, { data: SAMPLE_DASHBOARD, navigate: noop }) })],
  ['DashboardScreen', () => inShell(h(DashboardScreen, { data: SAMPLE_DASHBOARD, navigate: noop }))],
  ['ListScreen', () => inShell(h(ListScreen, { notices: SAMPLE_NOTICES, navigate: noop }))],
  ['DetailScreen', () => inShell(h(DetailScreen, { notice: SAMPLE_NOTICE, navigate: noop, onSave: save }))],
];
const count = (html: string, re: RegExp) => html.match(re)?.length ?? 0;

afterEach(() => vi.useRealTimers());

describe('화면 본보기 — 서버 그림', () => {
  it.each(screens)('%s: ☰ 단추 하나 · 본문(main) 하나 · 옆 메뉴의 지금 항목', (_, screen) => {
    const html = renderToString(screen());
    expect(count(html, /aria-label="메뉴 열기"/g)).toBe(1);
    expect(count(html, /<main\b/g)).toBe(1);
    expect(html).toContain('<main id="main" data-scroll-region="y"');
    expect(html).toMatch(/aria-current="page"/);
  });
  it('LoginScreen: AdminShell 밖 — ☰ 없음 · 본문(main) 하나', () => {
    const html = renderToString(h(LoginScreen, { onSubmit: async () => null }));
    expect(count(html, /aria-label="메뉴 열기"/g)).toBe(0);
    expect(count(html, /<main\b/g)).toBe(1);
  });
  it('mainId 를 넘기면 본문 id 가 바뀐다', () => {
    expect(renderToString(inShell(h(ListScreen, { notices: SAMPLE_NOTICES, navigate: noop, mainId: 'list-main' })))).toContain('<main id="list-main"');
    expect(renderToString(h(LoginScreen, { onSubmit: async () => null, mainId: 'login-main' }))).toContain('<main id="login-main"');
  });
  it.each([...screens, ['LoginScreen', () => h(LoginScreen, { onSubmit: async () => null })] as [string, () => ReactNode]])(
    '%s: 시각이 달라도 서버 그림이 같다',
    (_, screen) => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
      const a = renderToString(screen());
      vi.setSystemTime(new Date('2031-07-15T13:45:30Z'));
      const b = renderToString(screen());
      expect(b).toBe(a);
    },
  );
});
