'use client';

/* DataTable 의 정렬·쪽 나누기. 화면과 떼어 두어 서버 정렬로 바꿔도 같은 규칙을 쓴다. */

export type SortDir = 'asc' | 'desc';

export interface SortState {
  key: string;
  dir: SortDir;
}

const collator = new Intl.Collator('ko', { numeric: true, sensitivity: 'base' });

function compare(a: unknown, b: unknown): number {
  if (a == null || b == null) return a == null ? (b == null ? 0 : 1) : -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  return collator.compare(String(a), String(b));
}

/** 새 배열을 돌려준다. 같은 값은 원래 순서를 지킨다 (Array.prototype.sort 는 안정 정렬) */
export function sortRows<T>(rows: T[], sort: SortState | null, value: (row: T, key: string) => unknown): T[] {
  if (!sort) return rows;
  const sign = sort.dir === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => sign * compare(value(a, sort.key), value(b, sort.key)));
}

export function pageCount(total: number, size: number): number {
  return Math.max(1, Math.ceil(total / Math.max(1, size)));
}

/** 제어(value 를 넘김)와 비제어(defaultValue) 둘 다 받는 상태 — 정렬·쪽·선택이 쓴다. 본체는 lib 에 있다 */
export { useControllable } from '../lib/useControllable.ts';

/* 내용에 맞춘 열 폭 (DataTableColumn.fit) — 잴 후보 고르기와 폭 정하기. */

export interface SizedColumn {
  key: string;
  width?: number;
  fit?: boolean;
  grow?: boolean;
  maxWidth?: number;
}

const WIDE = /[\u1100-\u115f\u2e80-\u303e\u3041-\u33ff\u3400-\u9fff\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe4f\uff00-\uff60\uffe0-\uffe6]/;

/** 글자 폭 어림 — 한·중·일 글자는 2, 나머지는 1. 잴 후보를 고르는 데만 쓴다 */
export function textUnits(s: string): number {
  let n = 0;
  for (const ch of s) n += WIDE.test(ch) ? 2 : 1;
  return n;
}

/**
 * 폭을 잴 후보 행. 보이는 쪽이 아니라 넘겨받은 모든 행에서, 글자가 같은 행은 하나만 두고 어림 폭이 넓은 순으로 k 개.
 * 같은 폭은 글자 순서로 가르므로 행 순서(정렬·쪽)와 상관없이 같은 후보가 나온다.
 * 글자를 알 수 없는 행(빈 글자 — 칸을 cell 로만 그리는 열)은 어림할 수 없으니 하나씩 다 후보로 둔다.
 */
export function fitSample<T>(rows: T[], text: (row: T) => string, k = 24): T[] {
  const seen = new Map<string, T>();
  const blank: T[] = [];
  for (const r of rows) {
    const t = text(r);
    if (t === '') blank.push(r);
    else if (!seen.has(t)) seen.set(t, r);
  }
  return [...seen.entries()]
    .map(([t, r]) => ({ t, r, u: textUnits(t) }))
    .sort((a, b) => b.u - a.u || (a.t < b.t ? -1 : a.t > b.t ? 1 : 0))
    .map((x) => x.r)
    .concat(blank)
    .slice(0, k);
}

/**
 * 열 폭(px). measured 는 잰 폭(좌우 여백 포함) — 머리는 `h:<key>`, fit 열의 가장 넓은 칸은 `c:<key>`,
 * 잘리면 안 되는 단추·링크가 든 칸 가운데 가장 넓은 칸은 `b:<key>`(모든 열). 재기 전이면 null.
 * 어느 열도 머리 글자와 단추보다 좁아지지 않는다.
 * 고정 폭은 그대로 두되 머리 글자보다 좁아지지 않고, fit 은 가장 넓은 칸(maxWidth 로 자름)·머리·width 중 큰 값, 폭이 없거나 grow 면 undefined(남은 자리).
 */
export function columnWidths(columns: SizedColumn[], measured: Record<string, number> | null): (number | undefined)[] {
  return columns.map((c) => {
    const head = Math.max(measured?.[`h:${c.key}`] ?? 0, measured?.[`b:${c.key}`] ?? 0);
    if (c.fit && c.grow) return undefined;
    if (c.fit) {
      const content = Math.min(measured?.[`c:${c.key}`] ?? 0, c.maxWidth ?? Infinity);
      return Math.max(head, content, c.width ?? 0) || undefined;
    }
    return c.width ? Math.max(c.width, head) : undefined;
  });
}

/**
 * 폭 없는 열이 저마다 최소 폭(머리 글자, grow 면 가장 넓은 칸)을 지키려면 그 열들에 줘야 하는 폭의 합.
 * 표는 폭 없는 열에 남은 자리를 똑같이 나누므로 가장 큰 최소 폭 × 열 수다.
 */
export function flexMinWidth(columns: SizedColumn[], measured: Record<string, number> | null): number {
  const widths = columnWidths(columns, measured);
  const mins = columns
    .filter((_, i) => widths[i] === undefined)
    .map((c) => Math.max(measured?.[`h:${c.key}`] ?? 0, measured?.[`b:${c.key}`] ?? 0, c.grow ? Math.min(measured?.[`c:${c.key}`] ?? 0, c.maxWidth ?? Infinity) : 0));
  return mins.length * Math.max(0, ...mins);
}

/* 좁은 화면 카드 (DataTable layout) — 열이 카드에서 맡는 자리. */

export type CardRole = 'title' | 'field' | 'actions' | 'hidden';

/**
 * 열마다 카드에서 맡는 자리. card 를 준 열은 그대로, 나머지는 — 어느 열에도 title 을 주지 않았으면 card 를 안 준 첫 열이 제목,
 * 머리 글자가 빈 열(동작 열)은 카드 아래 동작, 그 밖은 「머리 글자 · 값」 줄. 받는 열은 숨긴 열을 뺀 보이는 열이다
 */
export function cardRoles(columns: { header: string; card?: CardRole }[]): CardRole[] {
  let title = columns.some((c) => c.card === 'title');
  return columns.map((c) => {
    if (c.card) return c.card;
    if (!title) {
      title = true;
      return 'title';
    }
    return c.header ? 'field' : 'actions';
  });
}

/**
 * 표와 카드 중 무엇을 그릴지. auto 는 화면 폭을 모르는 첫 그림(phone=null — 서버 · 하이드레이션)에 둘 다 그려 CSS 로 하나만 보이고,
 * 마운트 뒤 폭을 알면 보이는 쪽만 남긴다(칸 내용이 두 번 마운트되지 않게). virtualize 표(virtual)는 layout 과 상관없이 표다
 */
export function tableParts(layout: 'auto' | 'table' | 'cards', virtual: boolean, phone: boolean | null): { cards: boolean; table: boolean } {
  if (virtual || layout === 'table') return { cards: false, table: true };
  if (layout === 'cards') return { cards: true, table: false };
  return { cards: phone !== false, table: phone !== true };
}
