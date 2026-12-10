// TabBar 가운데 강조 탭(prominent) — 솟은 원, 가운데가 아니면 보통 탭으로 + 개발 중 경고, 동작(onPress) 모드
import { BookOpen, Home, PenLine, Search, User } from 'lucide-react';
import { createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TabBar, type TabBarItem, type TabBarProps } from '../src/navigation/TabBar.tsx';

const html = (p: TabBarProps) => renderToStaticMarkup(h(TabBar, p));
const CIRCLE = 'size-(--tab-bar-center-size)';
const PILL = 'bg-accent-soft';
const five = (center: Partial<TabBarItem> = {}): TabBarItem[] => [
  { id: 'home', label: '홈', icon: Home },
  { id: 'search', label: '찾기', icon: Search },
  { id: 'write', label: '글쓰기', icon: PenLine, prominent: true, ...center },
  { id: 'lesson', label: '수업', icon: BookOpen },
  { id: 'me', label: '나', icon: User },
];
/** 그려진 <button> 하나씩 — 순서대로 */
const buttons = (markup: string) => markup.match(/<button[\s\S]*?<\/button>/g) ?? [];

/** DOM 이 없어 렌더 안에서 TabBar 를 불러 탭마다의 누름 함수(onPress)를 잡는다 */
function pressOf(props: TabBarProps) {
  const presses = new Map<string, (reselect: boolean) => void>();
  const Probe = () => {
    const nav = TabBar(props) as ReactElement<{ children: ReactElement<{ children: ReactElement<{ onPress: (r: boolean) => void }>[] }> }>;
    for (const el of nav.props.children.props.children) presses.set(String(el.key), el.props.onPress);
    return null;
  };
  renderToStaticMarkup(h(Probe));
  return (id: string, reselect = false) => presses.get(id)!(reselect);
}

afterEach(() => vi.restoreAllMocks());

describe('TabBar 가운데 강조 탭 — 모양', () => {
  it('홀수 개의 가운데 탭이면 솟은 원(포인트 색 + 위 글자색, 면 색 고리 + 그림자)을 그린다', () => {
    const btn = buttons(html({ items: five() }))[2]!;
    expect(btn).toContain(CIRCLE);
    expect(btn).toContain('bg-accent text-on-accent');
    expect(btn).toContain('var(--tab-bar-center-ring)_var(--color-surface)');
    expect(btn).toContain('var(--elevation-2)');
    // 라벨은 다른 탭과 같은 자리 · 같은 모양
    expect(btn).toContain('<span class="max-w-full truncate px-1">글쓰기</span>');
  });
  it('3개의 가운데도 된다', () => {
    const items = five().slice(1, 4);
    expect(buttons(html({ items }))[1]).toContain(CIRCLE);
  });
  it('고르면 aria-current 와 강조 글자색이지만 알약은 그리지 않는다(원이 곧 강조)', () => {
    const btn = buttons(html({ items: five(), value: 'write' }))[2]!;
    expect(btn).toContain('aria-current="page"');
    expect(btn).toContain('text-accent-strong');
    expect(btn).not.toContain(PILL);
  });
  it('포커스 고리는 원에 그린다 — 칸 안쪽 고리는 쓰지 않는다', () => {
    const btn = buttons(html({ items: five() }))[2]!;
    expect(btn).toContain('group-focus-visible/tabbar:outline-solid');
    expect(btn).not.toContain('-outline-offset-4');
  });
  it('다른 탭은 그대로 — 원 없이 알약', () => {
    const all = buttons(html({ items: five(), value: 'home' }));
    expect(all[0]).toContain(PILL);
    expect(all[0]).not.toContain(CIRCLE);
    expect(all[3]).not.toContain(CIRCLE);
  });
  it('칸 전체의 올림 겹은 끄고(after:hidden) 원 안에 둥근 올림 겹을 둔다 — 다른 탭은 그대로', () => {
    const all = buttons(html({ items: five() }));
    expect(all[2]).toContain('after:hidden');
    expect(all[2]).toContain('rounded-full bg-current opacity-0');
    expect(all[2]).toContain('group-hover/tabbar:opacity-(--state-hover)');
    expect(all[0]).not.toContain('after:hidden');
  });
  it('원이 이웃 칸 위에 오게 — 가운데 버튼 z-1, 칸 줄은 isolate', () => {
    const out = html({ items: five() });
    expect(buttons(out)[2]).toMatch(/class="[^"]*\bz-1\b/);
    expect(out).toContain('grid h-(--tab-bar-height) auto-cols-fr grid-flow-col px-1 isolate');
    expect(buttons(out)[0]).not.toMatch(/\bz-1\b/);
  });
  it('배지는 원 오른쪽 위 둘레에, 이름은 버튼이 읽는다', () => {
    const btn = buttons(html({ items: five({ badge: true }) }))[2]!;
    expect(btn).toContain('absolute top-1 right-1');
    expect(btn).toContain('size-(--tab-bar-dot)');
    expect(btn).toContain('aria-label="글쓰기, 새 소식"');
  });
});

describe('TabBar 가운데 강조 탭 — 가운데가 아니면 보통 탭', () => {
  it('가운데가 아닌 자리면 원 없이 그리고 개발 중에 경고한다', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const items = five().map((x) => ({ ...x, prominent: x.id === 'home' }));
    expect(html({ items })).not.toContain(CIRCLE);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('prominent'));
  });
  it('짝수 개면 원 없이 그리고 개발 중에 경고한다', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const items = five().filter((x) => x.id !== 'me');
    expect(html({ items })).not.toContain(CIRCLE);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('prominent'));
  });
  it('운영 빌드에서는 경고하지 않는다', () => {
    vi.stubEnv('NODE_ENV', 'production');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    html({ items: five().map((x) => ({ ...x, id: `${x.id}-p`, prominent: x.id === 'me' })) });
    vi.unstubAllEnvs();
    expect(warn).not.toHaveBeenCalled();
  });
});

describe('TabBar 가운데 강조 탭 — 누름', () => {
  it('탭 모드: 누르면 onChange, 다시 누르면 onReselect', () => {
    const onChange = vi.fn();
    const onReselect = vi.fn();
    const press = pressOf({ items: five(), value: 'home', onChange, onReselect });
    press('write');
    expect(onChange).toHaveBeenCalledWith('write');
    press('write', true);
    expect(onReselect).toHaveBeenCalledWith('write');
  });
  it('동작 모드(onPress): 누르면 그 함수만 부르고 탭은 바뀌지 않는다', () => {
    const onChange = vi.fn();
    const onReselect = vi.fn();
    const onPress = vi.fn();
    const press = pressOf({ items: five({ onPress }), value: 'home', onChange, onReselect });
    press('write');
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();
    expect(onReselect).not.toHaveBeenCalled();
  });
  it('비제어에서 첫 탭이 동작이면 처음 고른 탭은 그다음 탭', () => {
    const items = [{ id: 'write', label: '글쓰기', icon: PenLine, onPress: () => {} }, ...five().filter((x) => x.id !== 'write').slice(0, 2)];
    const all = buttons(html({ items }));
    expect(all[0]).not.toContain('aria-current');
    expect(all[1]).toContain('aria-current="page"');
  });
  it('동작 모드는 value 가 그 id 여도 고른 탭이 아니다 — aria-current 없음', () => {
    const out = html({ items: five({ onPress: () => {} }), value: 'write' });
    expect(out).not.toContain('aria-current');
    expect(buttons(out)[2]).toContain(CIRCLE);
  });
});
