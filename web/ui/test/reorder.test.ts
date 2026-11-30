// 손잡이로 들고 옮기는 키 규칙 — SortableList · PhotoAttach · Kanban 이 같은 표를 쓴다
import { describe, expect, it } from 'vitest';
import { reorderKeyAction } from '../src/lib/reorder.ts';

const line = (key: string, at: number) => (key === 'ArrowDown' ? Math.min(3, at + 1) : key === 'ArrowUp' ? Math.max(0, at - 1) : null);

describe('reorderKeyAction', () => {
  it('들고 있지 않으면 Space · Enter 로 들기, 다른 키는 받지 않는다', () => {
    expect(reorderKeyAction(' ', null, line)).toEqual({ kind: 'pick' });
    expect(reorderKeyAction('Enter', null, line)).toEqual({ kind: 'pick' });
    expect(reorderKeyAction('ArrowDown', null, line)).toBeNull();
    expect(reorderKeyAction('Escape', null, line)).toBeNull();
  });
  it('들고 있으면 Space · Enter 놓기, Esc 취소', () => {
    expect(reorderKeyAction(' ', { to: 1 }, line)).toEqual({ kind: 'drop' });
    expect(reorderKeyAction('Enter', { to: 1 }, line)).toEqual({ kind: 'drop' });
    expect(reorderKeyAction('Escape', { to: 1 }, line)).toEqual({ kind: 'cancel' });
  });
  it('화살표는 자리 셈이 준 곳으로, 끝에서는 stay(키는 받음), 모르는 키는 null', () => {
    expect(reorderKeyAction('ArrowDown', { to: 1 }, line)).toEqual({ kind: 'move', to: 2 });
    expect(reorderKeyAction('ArrowDown', { to: 3 }, line)).toEqual({ kind: 'stay' });
    expect(reorderKeyAction('a', { to: 1 }, line)).toBeNull();
  });
  it('자리가 객체면 same 으로 견준다 (칸반 열 · 차례)', () => {
    const grid = (key: string, at: { col: number; index: number }) => (key === 'ArrowRight' ? { col: Math.min(1, at.col + 1), index: at.index } : null);
    const same = (a: { col: number; index: number }, b: { col: number; index: number }) => a.col === b.col && a.index === b.index;
    expect(reorderKeyAction('ArrowRight', { to: { col: 0, index: 2 } }, grid, same)).toEqual({ kind: 'move', to: { col: 1, index: 2 } });
    expect(reorderKeyAction('ArrowRight', { to: { col: 1, index: 2 } }, grid, same)).toEqual({ kind: 'stay' });
  });
});
