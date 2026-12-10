// 가운데 강조 탭(prominent)을 더한 TabBar 는 새 속성을 안 쓰면 서버 그림이 넓히기 전과 글자 하나까지 같아야 한다.
// 스냅숏은 넓히기 전(0.14.1)에 찍어 두었다 — 바뀌면 기존 화면이 달라진 것이다
import { Bell, BookOpen, Home, NotebookPen, Search, User } from 'lucide-react';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TabBar, type TabBarItem, type TabBarProps } from '../src/navigation/TabBar.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const html = (p: TabBarProps) => renderToStaticMarkup(h(TabBar, p));
const four: TabBarItem[] = [
  { id: 'home', label: '홈', icon: Home },
  { id: 'lesson', label: '수업', icon: BookOpen },
  { id: 'diary', label: '일기', icon: NotebookPen, badge: true },
  { id: 'me', label: '나', icon: User },
];
const five: TabBarItem[] = [four[0]!, { id: 'search', label: '찾기', icon: Search }, { ...four[1]!, badge: 3 }, { ...four[2]!, badge: 120 }, four[3]!];

describe('TabBar — 새 속성 없이 그리면 전과 같다 (서버 그림)', () => {
  it('3 · 4 · 5개, 고른 탭 자리마다', () => {
    expect(html({ items: four.slice(0, 3) })).toMatchSnapshot();
    expect(html({ items: four })).toMatchSnapshot();
    expect(html({ items: four, value: 'diary' })).toMatchSnapshot();
    expect(html({ items: five, value: 'lesson' })).toMatchSnapshot();
    expect(html({ items: five, defaultValue: 'me' })).toMatchSnapshot();
  });
  it('safeArea · label · className · 배지', () => {
    expect(html({ items: four, safeArea: false })).toMatchSnapshot();
    expect(html({ items: four, label: '메뉴', className: 'x', id: 'bar' })).toMatchSnapshot();
    expect(html({ items: [{ id: 'a', label: '알림', icon: Bell, badge: 0 }, ...four.slice(1)] })).toMatchSnapshot();
  });
  it('일본어 화면', () => {
    expect(renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: h(TabBar, { items: five }) }))).toMatchSnapshot();
  });
});
