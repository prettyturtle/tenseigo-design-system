// 손잡이로 들고 옮기는 키 규칙 한 곳 — SortableList · PhotoAttach · Kanban. 자리 셈(한 줄 · 격자 · 칸반 열)과 읽어 줄 말 · 포커스는 부품이 정한다

export type ReorderKeyAction<P> = { kind: 'pick' } | { kind: 'drop' } | { kind: 'cancel' } | { kind: 'move'; to: P } | { kind: 'stay' };

/**
 * 손잡이에서 누른 키가 무슨 일인가. 들고 있지 않으면 Space · Enter 로 들기, 들고 있으면 Space · Enter 놓기 · Esc 취소 ·
 * 그 밖은 target 이 준 자리로 옮기기(같은 자리면 stay — 끝에 닿음). 받지 않는 키는 null 이고, 아니면 부품은 preventDefault 한다.
 */
export function reorderKeyAction<P>(key: string, held: { to: P } | null, target: (key: string, at: P) => P | null, same: (a: P, b: P) => boolean = Object.is): ReorderKeyAction<P> | null {
  const press = key === ' ' || key === 'Enter';
  if (!held) return press ? { kind: 'pick' } : null;
  if (press) return { kind: 'drop' };
  if (key === 'Escape') return { kind: 'cancel' };
  const to = target(key, held.to);
  if (to === null) return null;
  return same(to, held.to) ? { kind: 'stay' } : { kind: 'move', to };
}
