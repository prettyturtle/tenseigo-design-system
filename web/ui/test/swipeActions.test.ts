// SwipeActions — 놓았을 때 열림/닫힘/끝까지 밀기 · 끌기 범위 · 서버 그림
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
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
