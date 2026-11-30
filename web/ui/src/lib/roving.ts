/* 화살표로 칸 사이를 옮기는 규칙(APG roving tabindex) 한 곳. 부품은 누른 키와 지금 칸을 넘기고, 갈 칸을 받아 포커스 · 값을 옮긴다. */

/** horizontal ←→ · vertical ↑↓ · both 네 방향(→↓ 다음, ←↑ 앞 — 라디오 묶음) */
export type RovingOrientation = 'horizontal' | 'vertical' | 'both';

/** 칸 수, 또는 칸마다 꺼짐(true · { disabled: true })이 적힌 목록 — 꺼진 칸은 건너뛴다 */
export type RovingItems = number | readonly boolean[] | readonly { readonly disabled?: boolean }[];

export interface RovingOptions {
  orientation: RovingOrientation;
  /** 오른쪽에서 왼쪽으로 쓰는 화면 — ←→ 를 뒤집는다 (horizontal · both) */
  rtl?: boolean;
  /** ↑ 가 다음 — 값을 올리는 묶음(별점 · 휠). 기본은 ↓ 가 다음 */
  upIsNext?: boolean;
  /** 끝에서 더 가면 반대쪽 끝으로 돈다 (기본 true). false 면 끝에 머문다 */
  wrap?: boolean;
  /** Home · End 로 처음 · 끝 (기본 true) */
  homeEnd?: boolean;
  /** PageUp · PageDown 으로 이만큼 (주지 않으면 받지 않는다). 끝을 넘으면 끝에 머문다 */
  page?: number;
  /** 아무 칸도 안 짚었을 때(index < 0) — ends: 다음은 첫 칸 · 앞은 끝 칸, first: 어느 쪽이든 첫 칸 (기본 ends) */
  fromNone?: 'ends' | 'first';
}

export type RovingAction = 'next' | 'prev' | 'first' | 'last' | 'pageNext' | 'pagePrev';

/** 누른 키가 이 묶음에서 무슨 이동인가. 받지 않는 키는 null */
export function rovingAction(key: string, { orientation, rtl = false, upIsNext = false, homeEnd = true, page }: RovingOptions): RovingAction | null {
  if (homeEnd && key === 'Home') return 'first';
  if (homeEnd && key === 'End') return 'last';
  if (page !== undefined && (key === 'PageUp' || key === 'PageDown')) return (key === 'PageUp') === upIsNext ? 'pageNext' : 'pagePrev';
  if (orientation !== 'horizontal' && (key === 'ArrowUp' || key === 'ArrowDown')) return (key === 'ArrowUp') === upIsNext ? 'next' : 'prev';
  if (orientation !== 'vertical' && (key === 'ArrowLeft' || key === 'ArrowRight')) return (key === 'ArrowRight') !== rtl ? 'next' : 'prev';
  return null;
}

const countOf = (items: RovingItems) => (typeof items === 'number' ? items : items.length);
const isOff = (items: RovingItems, i: number) => {
  if (typeof items === 'number') return false;
  const it = items[i];
  return typeof it === 'boolean' ? it : !!it?.disabled;
};

/** from 다음(dir 쪽)의 켜진 칸. wrap 이면 끝에서 돌아 from 까지 본다. 없으면 null — from 은 -1 · 칸 수처럼 범위 밖이어도 된다 */
export function stepIndex(from: number, dir: 1 | -1, items: RovingItems, wrap: boolean): number | null {
  const n = countOf(items);
  if (wrap) {
    for (let k = 1; k <= n; k++) {
      const i = (((from + dir * k) % n) + n) % n;
      if (!isOff(items, i)) return i;
    }
    return null;
  }
  for (let i = from + dir; i >= 0 && i < n; i += dir) if (!isOff(items, i)) return i;
  return null;
}

/** index 가 꺼졌으면 dir 쪽으로 가장 가까운 켜진 칸, 그쪽에 없으면 반대쪽. index 자신이 켜졌으면 index. 다 꺼졌으면 null */
export function nearestEnabled(index: number, dir: 1 | -1, items: RovingItems): number | null {
  const n = countOf(items);
  for (const d of [dir, -dir]) for (let i = index; i >= 0 && i < n; i += d) if (!isOff(items, i)) return i;
  return null;
}

/**
 * 누른 키로 갈 칸 번호. 받지 않는 키 · 칸이 없음 · 다 꺼짐이면 null (부품은 null 이면 키를 그냥 둔다).
 * 끝에 머무는 묶음(wrap: false)이 끝에서 더 가면 지금 칸을 돌려준다 — 키는 받았으니 부품은 preventDefault 한다.
 */
export function rovingIndex(key: string, index: number, items: RovingItems, options: RovingOptions): number | null {
  const action = rovingAction(key, options);
  const n = countOf(items);
  if (!action || n <= 0) return null;
  const wrap = options.wrap ?? true;
  const first = () => stepIndex(-1, 1, items, false);
  const last = () => stepIndex(n, -1, items, false);
  switch (action) {
    case 'first':
      return first();
    case 'last':
      return last();
    case 'pageNext':
    case 'pagePrev': {
      const dir = action === 'pageNext' ? 1 : -1;
      return nearestEnabled(Math.max(0, Math.min(n - 1, index + dir * options.page!)), dir, items);
    }
    default: {
      const dir = action === 'next' ? 1 : -1;
      if (index < 0 || index >= n) return dir === 1 || options.fromNone === 'first' ? first() : last();
      if (wrap) return stepIndex(index, dir, items, true);
      return stepIndex(index, dir, items, false) ?? index;
    }
  }
}
