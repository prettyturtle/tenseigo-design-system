// Kanban — 열 나누기 · 카드 옮기기 · 키보드 자리 셈 · 포인터 자리 셈 · 서버 그림
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { columnAt, groupByColumn, Kanban, kanbanKeyTarget, moveCard, positionOf, slotAt, type KanbanColumn, type KanbanItem } from '../src/backoffice/Kanban.tsx';

const columns: KanbanColumn[] = [
  { id: 'todo', title: '할 일' },
  { id: 'doing', title: '진행 중', limit: 2 },
  { id: 'done', title: '완료' },
];
const items: KanbanItem[] = [
  { id: 'a', label: '입학식', column: 'todo' },
  { id: 'b', label: '첫 수업', column: 'doing' },
  { id: 'c', label: '급식 시간', column: 'todo' },
  { id: 'd', label: '배구부', column: 'doing' },
  { id: 'e', label: '하굣길', column: 'todo' },
];
const ids = (list: readonly KanbanItem[], col: string) => list.filter((x) => x.column === col).map((x) => x.id);

describe('열 나누기 · 자리', () => {
  it('groupByColumn — items 순서 그대로, 없는 열의 카드는 빠진다', () => {
    const g = groupByColumn(columns, [...items, { id: 'z', label: '?', column: 'nope' }]);
    expect(g.get('todo')!.map((x) => x.id)).toEqual(['a', 'c', 'e']);
    expect(g.get('done')).toEqual([]);
    expect([...g.values()].flat().some((x) => x.id === 'z')).toBe(false);
  });
  it('positionOf — 열 안 몇 번째', () => {
    expect(positionOf(items, 'e')).toEqual({ column: 'todo', index: 2 });
    expect(positionOf(items, 'd')).toEqual({ column: 'doing', index: 1 });
    expect(positionOf(items, 'x')).toBeNull();
  });
});

describe('moveCard', () => {
  it('같은 열 안에서 순서만', () => {
    const next = moveCard(items, 'e', { column: 'todo', index: 0 });
    expect(ids(next, 'todo')).toEqual(['e', 'a', 'c']);
    expect(ids(next, 'doing')).toEqual(['b', 'd']);
  });
  it('다른 열의 가운데 · 끝 · 빈 열', () => {
    expect(ids(moveCard(items, 'a', { column: 'doing', index: 1 }), 'doing')).toEqual(['b', 'a', 'd']);
    expect(ids(moveCard(items, 'a', { column: 'doing', index: 9 }), 'doing')).toEqual(['b', 'd', 'a']);
    const toDone = moveCard(items, 'c', { column: 'done', index: 0 });
    expect(ids(toDone, 'done')).toEqual(['c']);
    expect(ids(toDone, 'todo')).toEqual(['a', 'e']);
    expect(toDone.find((x) => x.id === 'c')!.column).toBe('done');
  });
  it('원본을 바꾸지 않고, 옮긴 카드만 새 객체', () => {
    const before = JSON.stringify(items);
    const next = moveCard(items, 'a', { column: 'done', index: 0 });
    expect(JSON.stringify(items)).toBe(before);
    expect(next.find((x) => x.id === 'b')).toBe(items[1]);
  });
  it('없는 id 는 그대로', () => expect(moveCard(items, 'x', { column: 'done', index: 0 })).toEqual(items));
});

describe('kanbanKeyTarget — 든 카드의 키보드 이동', () => {
  // 든 카드를 뺀 열마다 카드 수
  const counts = [2, 2, 0];
  it('↑↓ 는 열 안 자리 (0 ~ 카드 수), 끝에서 멈춘다', () => {
    expect(kanbanKeyTarget('ArrowDown', { col: 0, index: 0 }, counts)).toEqual({ col: 0, index: 1 });
    expect(kanbanKeyTarget('ArrowDown', { col: 0, index: 2 }, counts)).toEqual({ col: 0, index: 2 });
    expect(kanbanKeyTarget('ArrowUp', { col: 0, index: 0 }, counts)).toEqual({ col: 0, index: 0 });
  });
  it('←→ 는 옆 열, 자리는 그 열 길이 안으로', () => {
    expect(kanbanKeyTarget('ArrowRight', { col: 0, index: 2 }, counts)).toEqual({ col: 1, index: 2 });
    expect(kanbanKeyTarget('ArrowRight', { col: 1, index: 2 }, counts)).toEqual({ col: 2, index: 0 });
    expect(kanbanKeyTarget('ArrowLeft', { col: 0, index: 1 }, counts)).toEqual({ col: 0, index: 1 });
  });
  it('Home · End 는 열의 처음 · 끝, 다른 키는 null', () => {
    expect(kanbanKeyTarget('End', { col: 1, index: 0 }, counts)).toEqual({ col: 1, index: 2 });
    expect(kanbanKeyTarget('Home', { col: 1, index: 2 }, counts)).toEqual({ col: 1, index: 0 });
    expect(kanbanKeyTarget('a', { col: 1, index: 0 }, counts)).toBeNull();
  });
});

describe('포인터 자리 셈', () => {
  it('slotAt — 가운데가 위에 있는 카드 수', () => {
    expect(slotAt([10, 50, 90], 5)).toBe(0);
    expect(slotAt([10, 50, 90], 60)).toBe(2);
    expect(slotAt([], 60)).toBe(0);
  });
  it('columnAt — 든 열, 틈이면 가까운 열', () => {
    const boxes = [
      { left: 0, right: 100 },
      { left: 116, right: 216 },
      { left: 232, right: 332 },
    ];
    expect(columnAt(boxes, 150)).toBe(1);
    expect(columnAt(boxes, 110)).toBe(1);
    expect(columnAt(boxes, 900)).toBe(2);
    expect(columnAt(boxes, -40)).toBe(0);
  });
});

describe('서버 그림', () => {
  const html = renderToStaticMarkup(h(Kanban, { label: '장면 작업', columns, items, onMove: () => {}, onAdd: () => {} }));
  it('열마다 이름 · 카드 수, 최대가 있으면 n/최대 — 넘으면 경고', () => {
    expect(html).toContain('aria-label="할 일, 카드 3개"');
    expect(html).toContain('2/2');
    expect(html).toContain('카드 2개, 최대 2개');
    const over = renderToStaticMarkup(h(Kanban, { label: 'x', columns: [{ id: 'todo', title: '할 일', limit: 1 }], items, onMove: () => {} }));
    expect(over).toContain('카드 3개, 최대 1개를 넘었어요');
  });
  it('손잡이 이름 · 사용법 · 빈 열 · 카드 추가', () => {
    expect(html).toContain('aria-label="입학식 이동"');
    expect(html).toContain('Space 로 들고 좌우 화살표로');
    expect(html).toContain('카드가 없어요');
    expect(html.match(/카드 추가/g)).toHaveLength(3);
  });
  it('같은 입력이면 같은 그림 (하이드레이션)', () => {
    expect(renderToStaticMarkup(h(Kanban, { label: '장면 작업', columns, items, onMove: () => {}, onAdd: () => {} }))).toBe(html);
  });
});
