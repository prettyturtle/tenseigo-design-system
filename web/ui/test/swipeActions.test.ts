// SwipeActions — 놓았을 때 열림/닫힘/끝까지 밀기 · 끌기 범위 · 서버 그림
import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { List, ListItem } from '../src/data-display/List.tsx';
import { dragOffset, settleSwipe, SwipeActions } from '../src/data-display/SwipeActions.tsx';

const w = { leading: 80, trailing: 160, row: 360 };

describe('settleSwipe — 놓은 자리와 빠르기로 정한다', () => {
  it('반을 넘기면 그쪽이 열린다', () => {
    expect(settleSwipe(-90, 0, w, false)).toEqual({ open: 'trailing', full: false });
    expect(settleSwipe(-70, 0, w, false)).toEqual({ open: null, full: false });
    expect(settleSwipe(50, 0, w, false)).toEqual({ open: 'leading', full: false });
  });
  it('빠르게 튕기면 짧아도 열리고, 반대로 튕기면 닫힌다', () => {
    expect(settleSwipe(-20, -800, w, false).open).toBe('trailing');
    expect(settleSwipe(-120, 800, w, false).open).toBeNull();
  });
  it('끝까지 밀기 — 줄 너비의 60% 를 넘기면 첫 동작', () => {
    expect(settleSwipe(-230, 0, w, true)).toEqual({ open: null, full: true });
    expect(settleSwipe(-230, 0, w, false)).toEqual({ open: 'trailing', full: false });
  });
  it('동작이 없는 쪽은 열리지 않는다', () => expect(settleSwipe(70, 0, { ...w, leading: 0 }, false).open).toBeNull());
});

describe('dragOffset — 끈 거리를 화면 위치로', () => {
  it('동작 너비까지는 그대로', () => expect(dragOffset(-100, w, false)).toBe(-100));
  it('동작이 없는 쪽으로는 움직이지 않는다', () => expect(dragOffset(40, { ...w, leading: 0 }, false)).toBe(0));
  it('너비를 넘으면 덜 따라온다 (끝까지 밀기가 아니면)', () => {
    const x = dragOffset(-260, w, false);
    expect(x).toBeLessThan(-160);
    expect(x).toBeGreaterThan(-260);
  });
  it('끝까지 밀기면 줄 너비까지 따라온다', () => expect(dragOffset(-300, w, true)).toBe(-300));
});

describe('서버 그림 — 밀지 않아도 동작에 닿는다', () => {
  const out = renderToStaticMarkup(
    h(SwipeActions, {
      label: '첫 수업',
      trailing: [{ id: 'delete', label: '삭제', tone: 'danger', onAction: () => {} }, { id: 'archive', label: '보관', onAction: () => {} }],
      children: '첫 수업',
    }),
  );
  it('「더 보기」 메뉴 단추', () => {
    expect(out).toContain('aria-haspopup="menu"');
    expect(out).toContain('aria-label="첫 수업 더 보기"');
  });
  it('밀어서 드러나는 단추는 화면 읽기·Tab 에서 빠진다 (메뉴와 겹치지 않게)', () => {
    expect(out).toMatch(/aria-hidden="true"[^>]*>.*삭제/s);
    expect(out).toContain('tabindex="-1"');
  });
});

describe('고른 줄 · 올림 · 누름 — 「더 보기」 칸까지 한 줄 전체 (#17)', () => {
  const trailing = [{ id: 'delete', label: '삭제', tone: 'danger' as const, onAction: () => {} }];
  const swipe = (props: object, child: ReactNode = h(ListItem, { as: 'div', title: '첫 수업', onPress: () => {} })) =>
    renderToStaticMarkup(h(SwipeActions, { label: '첫 수업', as: 'li', trailing, children: child, ...props }));
  // 밀리는 줄 = touch-pan-y 를 단 한 겹
  const rowClass = (out: string) => /<div class="([^"]*touch-pan-y[^"]*)"/.exec(out)![1]!;
  const itemTag = (out: string) => /<button[^>]*aria-haspopup="menu"/.test(out) && /<div class="min-w-0"><(button|a)([^>]*)>/.exec(out)![2]!;

  it('selected 면 밀리는 줄 한 겹이 accentSoft 바탕 (bg-surface 아님)', () => {
    const row = rowClass(swipe({ selected: true }));
    expect(row.split(' ')).toContain('bg-accent-soft');
    expect(row.split(' ')).not.toContain('bg-surface');
  });
  it('selected 없으면 줄은 bg-surface 그대로', () => {
    expect(rowClass(swipe({})).split(' ')).toContain('bg-surface');
  });
  it('selected 면 안의 ListItem 이 aria-current — 바탕은 칠하지 않는다 (줄이 칠함)', () => {
    const tag = itemTag(swipe({ selected: true })) as string;
    expect(tag).toContain('aria-current="true"');
    expect(tag).not.toContain('bg-accent-soft');
  });
  it('안의 ListItem 은 올림 · 누름 바탕을 제 칸에만 칠하지 않고, 밀리는 줄이 칠한다', () => {
    const out = swipe({});
    const tag = itemTag(out) as string;
    expect(tag).not.toMatch(/hover:bg-|data-\[pressed\]:bg-/);
    expect(tag).toContain('data-swipe-target=""');
    const row = rowClass(out);
    expect(row).toMatch(/\[data-swipe-target\]:hover/);
    expect(row).toMatch(/\[data-swipe-target\]\[data-pressed\]/);
  });
  it('ListItem 에만 selected 를 줘도 줄 전체가 고른 바탕 (aria-current 를 보고 칠한다)', () => {
    const out = swipe({}, h(ListItem, { as: 'div', title: '첫 수업', selected: true, onPress: () => {} }));
    expect(itemTag(out)).toContain('aria-current="true"');
    expect(rowClass(out)).toMatch(/\[data-swipe-target\]\[aria-current\][^ ]*:bg-accent-soft/);
  });
  it('누르지 않는 ListItem 에 selected 를 주면 전처럼 제 칸에 고른 바탕 (줄이 알아챌 표시가 없어서)', () => {
    const out = swipe({}, h(ListItem, { as: 'div', title: '첫 수업', selected: true }));
    expect(out).not.toContain('data-swipe-target=""');
    expect(out).toMatch(/<div class="min-w-0"><div class="[^"]*bg-accent-soft/);
  });
  it('일반 내용(ListItem 아님)은 표시가 붙지 않는다', () => {
    expect(swipe({}, h('div', null, '첫 수업'))).not.toContain('data-swipe-target=""');
  });
});

// 고치기 전에 찍은 서버 그림 — ListItem 혼자일 때는 그대로여야 한다
describe('서버 그림 스냅숏 — selected 없이', () => {
  const trailing = [{ id: 'delete', label: '삭제', tone: 'danger' as const, onAction: () => {} }];
  it('SwipeActions + 일반 내용', () => {
    expect(renderToStaticMarkup(h(SwipeActions, { label: '첫 수업', as: 'li', trailing, children: h('div', null, '첫 수업') }))).toMatchSnapshot();
  });
  it('SwipeActions + ListItem(as=div, 누르는 줄)', () => {
    expect(renderToStaticMarkup(h(SwipeActions, { label: '첫 수업', as: 'li', trailing, children: h(ListItem, { as: 'div', title: '첫 수업', onPress: () => {} }) }))).toMatchSnapshot();
  });
  it('ListItem 혼자 — 기본 · 고름 · 링크 · 뒤 동작 · div', () => {
    expect(renderToStaticMarkup(h(ListItem, { title: '하나', onPress: () => {} }))).toMatchSnapshot();
    expect(renderToStaticMarkup(h(ListItem, { title: '하나', selected: true, onPress: () => {} }))).toMatchSnapshot();
    expect(renderToStaticMarkup(h(ListItem, { title: '하나', selected: true, href: '/a' }))).toMatchSnapshot();
    expect(renderToStaticMarkup(h(ListItem, { title: '하나', selected: true, onPress: () => {}, trailingAction: h('button', null, '읽음') }))).toMatchSnapshot();
    expect(renderToStaticMarkup(h(ListItem, { as: 'div', title: '하나', onPress: () => {} }))).toMatchSnapshot();
  });
});

// 리뷰 — 줄 문맥이 안쪽 목록(포털로 뜬 Popover · Menu 안의 List 포함)까지 새지 않고, 고른 줄 표시가 바탕과 어긋나지 않는다
describe('SwipeActions 줄 문맥의 범위 · 고른 줄 규칙', () => {
  const trailing = [{ id: 'delete', label: '삭제', tone: 'danger' as const, onAction: () => {} }];
  const swipe = (props: object, child: ReactNode) => renderToStaticMarkup(h(SwipeActions, { label: '첫 수업', as: 'li', trailing, children: child, ...props }));
  it('안쪽 List 의 ListItem 은 제 올림 · 누름 · 고른 바탕을 그대로 칠한다 (포털로 뜬 목록도 React 문맥은 이어지므로 List 가 끊는다)', () => {
    const inner = h(List, null, h(ListItem, { title: '안쪽', onPress: () => {} }));
    const out = swipe({ selected: true }, inner);
    const tag = /<ul[^>]*><li[^>]*><button([^>]*)>/.exec(out)![1]!;
    expect(tag).not.toContain('data-swipe-target');
    expect(tag).not.toContain('aria-current');
    expect(tag).toMatch(/hover:bg-/);
    expect(tag).toMatch(/data-\[pressed\]:bg-surface-2/);
  });
  it('SwipeActions selected 면 안의 ListItem 은 selected={false} 여도 고른 줄 — 바탕과 aria-current 가 함께 간다', () => {
    const out = swipe({ selected: true }, h(ListItem, { as: 'div', title: '첫 수업', selected: false, onPress: () => {} }));
    expect(/<div class="min-w-0"><button([^>]*)>/.exec(out)![1]).toContain('aria-current="true"');
  });
  it('SwipeRowContext 는 List 모듈의 공개 이름이 아니다', async () => {
    expect('SwipeRowContext' in (await import('../src/data-display/List.tsx'))).toBe(false);
  });
});
