'use client';
import { useEffect, useId, useRef, useState, type ClipboardEvent, type FocusEvent, type KeyboardEvent } from 'react';
import { DatePicker } from '../inputs/DatePicker.tsx';
import { isComposingKey } from '../inputs/hooks.ts';
import { Select, type SelectOption } from '../inputs/Select.tsx';
import { TextField } from '../inputs/TextField.tsx';
import { useAnnounce } from '../lib/announce.ts';
import { cn } from '../lib/cn.ts';
import { daysInMonth, pad2 } from '../lib/dates.ts';
import { normalizeQuery } from '../lib/normalize.ts';
import { rovingIndex } from '../lib/roving.ts';
import { fill, type UiText } from '../lib/uiText.ts';
import { useEscapeLayer } from '../overlays/floating.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

/** 칸 값 — 글자 · 수(비면 null) · 목록 값 · 날짜(YYYY-MM-DD) */
export type GridValue = string | number | null;

export type EditableGridColumnType = 'text' | 'number' | 'select' | 'date';

export interface EditableGridColumn<T> {
  key: string;
  header: string;
  /** 편집기와 붙여넣기 해석 — text(기본) · number · select(options) · date */
  type?: EditableGridColumnType;
  /** select 열의 고를 값. 붙여넣은 글자는 값이나 이름 어느 쪽과 같아도 받는다 */
  options?: SelectOption[];
  /** 고정 폭 (px). 폭이 없는 열이 남은 자리를 나눠 가진다 */
  width?: number;
  /** 기본: number 는 end, 나머지는 start */
  align?: 'start' | 'end';
  /** 보기만 하는 열 — 칸으로 옮겨 갈 수 있지만 고치거나 붙여 넣지 않는다 */
  readOnly?: boolean;
  /** 값 → 칸 글자 (복사할 때도 이 글자). 없으면 select 는 이름, 나머지는 그대로 */
  format?: (value: GridValue, row: T) => string;
  /** 글자 → 값을 더 따진다. 맞지 않으면 오류 문구를 돌려준다 (예: 필수 · 범위) */
  validate?: (value: GridValue, row: T) => string | undefined;
}

/** 바뀐 칸 하나 — 부모가 rows 에 반영한다 (applyGridPatches) */
export interface EditableGridPatch {
  rowId: string;
  key: string;
  value: GridValue;
}

export interface EditableGridProps<T> {
  /** 표의 읽어 주는 이름 */
  label: string;
  columns: EditableGridColumn<T>[];
  rows: T[];
  /** 행의 고유 id — 바뀐 칸을 알려 줄 때 쓴다 */
  rowId: (row: T) => string;
  /** 칸 값. 없으면 row[key] */
  getValue?: (row: T, key: string) => GridValue;
  /** 고친 칸 · 붙여 넣은 칸 · 비운 칸을 한 번에 */
  onChange: (patches: EditableGridPatch[]) => void;
  /** 왼쪽 행 머리 글자 (기본 1부터 번호) */
  rowHeader?: (row: T, index: number) => string;
  /** 이보다 높으면 표 안에서 스크롤 — 열 머리와 행 머리는 붙어 있다 (px) */
  maxHeight?: number;
  /** 이보다 좁으면 표 안에서 가로로 스크롤한다 (px) */
  minWidth?: number;
  className?: string;
}

/** 지금 칸(row · col)과 선택을 넓힌 끝 칸(endRow · endCol). 선택은 두 칸이 만드는 네모 */
export interface GridCursor {
  row: number;
  col: number;
  endRow: number;
  endCol: number;
}

export interface GridRange {
  top: number;
  left: number;
  bottom: number;
  right: number;
}

export const gridRange = (c: GridCursor): GridRange => ({
  top: Math.min(c.row, c.endRow),
  bottom: Math.max(c.row, c.endRow),
  left: Math.min(c.col, c.endCol),
  right: Math.max(c.col, c.endCol),
});

const at = (row: number, col: number): GridCursor => ({ row, col, endRow: row, endCol: col });

/**
 * 편집 중이 아닐 때 칸 옮기기. ↑↓←→ 한 칸 · Home/End 행의 처음 · 끝 · PageUp/PageDown page 행 · Ctrl(⌘)+화살표 그 방향 끝 · Ctrl+Home/End 표의 처음 · 끝.
 * Shift 를 누르면 지금 칸은 두고 끝 칸만 옮겨 선택을 넓힌다. 끝에서 더 가면 머문다. 받지 않는 키는 null.
 */
export function gridKey(cur: GridCursor, key: string, { shift = false, ctrl = false } = {}, size: { rows: number; cols: number; page?: number }): GridCursor | null {
  const { rows, cols, page = 10 } = size;
  if (rows <= 0 || cols <= 0) return null;
  const r = shift ? cur.endRow : cur.row;
  const c = shift ? cur.endCol : cur.col;
  let next: [number, number] | null = null;
  if (ctrl && (key === 'Home' || key === 'End')) next = key === 'Home' ? [0, 0] : [rows - 1, cols - 1];
  else if (ctrl && (key === 'ArrowUp' || key === 'ArrowDown')) next = [key === 'ArrowUp' ? 0 : rows - 1, c];
  else if (ctrl && (key === 'ArrowLeft' || key === 'ArrowRight')) next = [r, key === 'ArrowLeft' ? 0 : cols - 1];
  else {
    const nr = rovingIndex(key, r, rows, { orientation: 'vertical', wrap: false, homeEnd: false, page });
    if (nr !== null) next = [nr, c];
    else {
      const nc = rovingIndex(key, c, cols, { orientation: 'horizontal', wrap: false });
      if (nc !== null) next = [r, nc];
    }
  }
  if (!next) return null;
  return shift ? { ...cur, endRow: next[0], endCol: next[1] } : at(next[0], next[1]);
}

/**
 * 엑셀 · 구글 시트에서 복사한 글(탭으로 칸, 줄바꿈으로 행)을 칸 배열로. 큰따옴표로 감싼 칸 안의 탭 · 줄바꿈 · ""(따옴표 하나)를 지킨다.
 * 끝의 줄바꿈 하나는 빈 행으로 치지 않는다.
 */
export function parseTsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let i = 0;
  const s = text.replace(/\r\n?/g, '\n');
  // 칸 첫 글자가 따옴표일 때만 따옴표 칸이다 — 글 가운데의 따옴표(12" 화면)는 그대로 둔다
  let quoted = false;
  let cellStart = true;
  while (i < s.length) {
    const ch = s[i]!;
    if (quoted) {
      if (ch === '"' && s[i + 1] === '"') {
        cell += '"';
        i += 2;
        continue;
      }
      if (ch === '"') {
        quoted = false;
        i++;
        continue;
      }
      cell += ch;
      i++;
      continue;
    }
    if (cellStart && ch === '"') {
      quoted = true;
      cellStart = false;
      i++;
      continue;
    }
    cellStart = false;
    if (ch === '\t') {
      row.push(cell);
      cell = '';
      cellStart = true;
    } else if (ch === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      cellStart = true;
    } else cell += ch;
    i++;
  }
  if (!cellStart || cell !== '' || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

const NUMBER_TEXT = /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i;
// 표 프로그램이 수식으로 읽는 첫 글자 — 복사한 글이 남의 시트에서 수식으로 돌지 않게 (CSV · TSV 수식 주입)
const FORMULA_START = /^[=+\-@\t\r]/;
/** 수식으로 읽힐 글인가 — 전각(＝ ＋)은 NFKC 로, 앞 빈칸 뒤(「 =1+1」)도 본다. 수(-5 · +1)는 아니다 */
const formulaLike = (c: string) => {
  const n = c.normalize('NFKC');
  const t = n.trimStart();
  // 쉼표만 뗀다 — 빈칸이 낀 「+1 2」 는 수가 아니다
  return (FORMULA_START.test(n) || FORMULA_START.test(t)) && !NUMBER_TEXT.test(t.replace(/,/g, ''));
};
// 이미 막이(') 가 붙은 모양 — 하나 더 붙여야 붙여넣을 때 하나만 떼고 원래 글이 돌아온다
const guardedLike = (c: string) => /^'+/.test(c) && formulaLike(c.replace(/^'+/, ''));

/** 칸 배열 → 엑셀에 붙일 글. 수식으로 읽힐 칸(수가 아닌데 = + - @ 탭 · CR 로 시작, 또는 이미 ' 로 막힌 칸)은 앞에 ' 를 붙이고, 탭 · 줄바꿈 · 따옴표가 든 칸은 따옴표로 감싼다 */
export function toTsv(cells: readonly (readonly string[])[]): string {
  const guard = (c: string) => (guardedLike(c) || formulaLike(c) ? `'${c}` : c);
  return cells
    .map((r) =>
      r
        .map(guard)
        .map((c) => (/[\t\r\n"]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c))
        .join('\t'),
    )
    .join('\n');
}

export type GridParse = { ok: true; value: GridValue } | { ok: false; message: string };

/** 2026-11-27 · 2026/11/27 · 2026.11.27 · 2026. 11. 27. · 2026년 11월 27일 → 2026-11-27. 없는 날이면 null */
export function parseGridDate(text: string): string | null {
  const m = /^(\d{4})\s*[-./년]\s*(\d{1,2})\s*[-./월]\s*(\d{1,2})\s*[.일]?$/.exec(text.normalize('NFKC').trim());
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (mo < 1 || mo > 12 || d < 1 || d > daysInMonth(y, mo)) return null;
  return `${y}-${pad2(mo)}-${pad2(d)}`;
}

/** 칸 글자를 그 열의 값으로. 빈 글자는 빈 값(수는 null) — 필수 여부는 validate 가 정한다 */
export function parseGridCell<T>(column: EditableGridColumn<T>, text: string, row: T, t: UiText): GridParse {
  const raw = text.trim();
  let value: GridValue;
  switch (column.type ?? 'text') {
    case 'number': {
      const n = raw.normalize('NFKC').replace(/[,\s]/g, '');
      if (n === '') value = null;
      else if (NUMBER_TEXT.test(n)) value = Number(n);
      else return { ok: false, message: t.gridNotNumber };
      break;
    }
    case 'select': {
      const q = normalizeQuery(raw);
      const o = column.options?.find((x) => normalizeQuery(x.value) === q || normalizeQuery(x.label) === q);
      if (raw === '') value = '';
      else if (o) value = o.value;
      else return { ok: false, message: t.gridNotOption };
      break;
    }
    case 'date': {
      if (raw === '') value = '';
      else {
        const d = parseGridDate(raw);
        if (!d) return { ok: false, message: t.gridNotDate };
        value = d;
      }
      break;
    }
    default:
      value = text;
  }
  const message = column.validate?.(value, row);
  return message ? { ok: false, message } : { ok: true, value };
}

/** 칸에 보일 글자 (복사할 글자도 같다) */
export function formatGridCell<T>(column: EditableGridColumn<T>, value: GridValue, row: T): string {
  if (column.format) return column.format(value, row);
  if (value === null || value === undefined) return '';
  if (column.type === 'select') return column.options?.find((o) => o.value === value)?.label ?? String(value);
  return String(value);
}

/** 붙여넣기에서 값이 맞지 않은 칸 — 칸에 글자를 남기고 오류로 표시한다 */
export interface GridCellError {
  row: number;
  col: number;
  text: string;
  message: string;
}

export interface GridPastePlan {
  patches: EditableGridPatch[];
  errors: GridCellError[];
  /** 붙인 칸 수 (값이 같아 바뀌지 않은 칸 포함) */
  done: number;
  /** 고칠 수 없는 열이거나 표 밖이라 건너뛴 칸 수 */
  skipped: number;
}

/**
 * 붙여넣기 계획 — 선택의 왼쪽 위부터 채운다. 글이 한 칸이고 선택이 넓으면 선택 전체를 그 글로 채운다(엑셀과 같다).
 * 값이 같은 칸은 patch 를 만들지 않는다. 행을 새로 만들지 않으므로 표 밖은 건너뛴다.
 */
export function planGridPaste<T>(
  matrix: readonly (readonly string[])[],
  range: GridRange,
  columns: readonly EditableGridColumn<T>[],
  rows: readonly T[],
  rowId: (row: T) => string,
  getValue: (row: T, key: string) => GridValue,
  t: UiText,
): GridPastePlan {
  const plan: GridPastePlan = { patches: [], errors: [], done: 0, skipped: 0 };
  const single = matrix.length === 1 && matrix[0]!.length === 1;
  const height = single ? range.bottom - range.top + 1 : matrix.length;
  for (let dr = 0; dr < height; dr++) {
    const line = single ? matrix[0]! : matrix[dr]!;
    const width = single ? range.right - range.left + 1 : line.length;
    for (let dc = 0; dc < width; dc++) {
      const r = range.top + dr;
      const c = range.left + dc;
      const col = columns[c];
      const row = rows[r];
      if (!col || !row || col.readOnly) {
        plan.skipped++;
        continue;
      }
      // toTsv 가 수식 막이로 붙인 ' 는 떼고 읽는다
      const pasted = single ? line[0]! : line[dc]!;
      const text = guardedLike(pasted) ? pasted.slice(1) : pasted;
      const p = parseGridCell(col, text, row, t);
      if (!p.ok) {
        plan.errors.push({ row: r, col: c, text, message: p.message });
        continue;
      }
      plan.done++;
      if (!Object.is(p.value, getValue(row, col.key))) plan.patches.push({ rowId: rowId(row), key: col.key, value: p.value });
    }
  }
  return plan;
}

/** 부모가 patch 를 rows 에 반영하는 도우미 — 바뀐 행만 새 객체로 만든다 */
export function applyGridPatches<T extends object>(rows: readonly T[], patches: readonly EditableGridPatch[], rowId: (row: T) => string): T[] {
  if (!patches.length) return [...rows];
  const byRow = new Map<string, Record<string, GridValue>>();
  for (const p of patches) byRow.set(p.rowId, { ...byRow.get(p.rowId), [p.key]: p.value });
  return rows.map((r) => {
    const change = byRow.get(rowId(r));
    return change ? { ...r, ...change } : r;
  });
}

const readValue = <T,>(row: T, key: string): GridValue => ((row as Record<string, unknown>)[key] ?? null) as GridValue;
const errKey = (rowId: string, key: string) => `${rowId}\u0000${key}`;

interface EditState {
  row: number;
  col: number;
  draft: string;
  error?: string;
}

const HEAD = 'h-9';
const ROW = 'h-10';
// 칸마다 아래 · 오른쪽 선 — 테두리 대신 그림자라 칸 크기가 변하지 않는다
const line = 'shadow-[inset_-1px_-1px_0_var(--color-border)]';

/**
 * 엑셀처럼 칸을 옮겨 다니며 고치는 표. Tab 자리는 하나이고 화살표로 칸을 옮긴다(WAI-ARIA APG grid).
 * Enter · F2 · 글자 입력으로 고치기 시작하고, Enter 는 저장 후 아래로 · Tab 은 저장 후 오른쪽으로 · Esc 는 취소.
 * 엑셀 · 구글 시트에서 복사한 칸을 붙여 넣으면 열마다 값을 따져 채우고, 맞지 않는 칸은 글자를 남긴 채 오류로 표시한다. 수식은 없다.
 */
export function EditableGrid<T>({ label, columns, rows, rowId, getValue = readValue, onChange, rowHeader, maxHeight, minWidth, className }: EditableGridProps<T>) {
  const t = useUiText();
  const announce = useAnnounce();
  const auto = useId();
  const [cursor, setCursor] = useState<GridCursor>(at(0, 0));
  const [edit, setEdit] = useState<EditState | null>(null);
  const [errors, setErrors] = useState<Map<string, { text: string; message: string }>>(() => new Map());
  // 다음 그림 뒤에 지금 칸으로 포커스를 옮긴다 (편집을 끝냈을 때 · 키로 옮겼을 때)
  const [focusTick, setFocusTick] = useState(0);
  const wantFocus = useRef(false);
  const editRef = useRef<EditState | null>(null);
  editRef.current = edit;
  const box = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLTableSectionElement>(null);
  const editor = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const dragging = useRef(false);

  const rowCount = rows.length;
  const colCount = columns.length;
  // 행이 줄면 지금 칸을 표 안으로 당긴다
  const cur: GridCursor = {
    row: Math.min(cursor.row, Math.max(0, rowCount - 1)),
    col: Math.min(cursor.col, Math.max(0, colCount - 1)),
    endRow: Math.min(cursor.endRow, Math.max(0, rowCount - 1)),
    endCol: Math.min(cursor.endCol, Math.max(0, colCount - 1)),
  };
  const range = gridRange(cur);
  const multi = range.top !== range.bottom || range.left !== range.right;

  const focusCell = () => {
    wantFocus.current = true;
    setFocusTick((n) => n + 1);
  };
  useEffect(() => {
    if (!wantFocus.current || edit) return;
    wantFocus.current = false;
    body.current?.querySelector<HTMLElement>(`td[data-cell="${cur.row}:${cur.col}"]`)?.focus({ preventScroll: false });
  }, [focusTick, edit]);

  const typeOf = (c: number) => columns[c]?.type ?? 'text';
  const errorAt = (r: number, c: number) => {
    const row = rows[r];
    const col = columns[c];
    return row && col ? errors.get(errKey(rowId(row), col.key)) : undefined;
  };
  const setCellErrors = (list: { r: number; c: number; e?: { text: string; message: string } }[]) => {
    if (!list.length) return;
    setErrors((prev) => {
      const next = new Map(prev);
      for (const { r, c, e } of list) {
        const k = errKey(rowId(rows[r]!), columns[c]!.key);
        if (e) next.set(k, e);
        else next.delete(k);
      }
      return next;
    });
  };

  // 편집 시작 — text · number 는 입력칸(글자를 쳐서 시작하면 그 글자부터), select · date 는 목록 · 달력을 바로 연다
  const startEdit = (r: number, c: number, typed?: string) => {
    const col = columns[c];
    const row = rows[r];
    if (!col || !row) return;
    if (col.readOnly) {
      announce(t.gridReadOnly);
      return;
    }
    const kept = errorAt(r, c);
    setCursor(at(r, c));
    setEdit({ row: r, col: c, draft: typed ?? kept?.text ?? formatGridCell({ ...col, format: undefined }, getValue(row, col.key), row) });
  };
  // 입력칸이 생기면 포커스 — 글자 끝에 커서
  useEffect(() => {
    if (!edit) return;
    const type = typeOf(edit.col);
    if (type === 'text' || type === 'number') {
      const el = input.current;
      el?.focus({ preventScroll: true });
      el?.setSelectionRange(el.value.length, el.value.length);
    } else if (type === 'select') editor.current?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
    // 편집을 시작할 때만 (달력은 열리며 스스로 날짜 칸에 포커스를 준다)
  }, [edit?.row, edit?.col, edit !== null]);

  const finish = (move?: [number, number]) => {
    const e = editRef.current;
    editRef.current = null;
    setEdit(null);
    if (e && move) {
      const r = Math.max(0, Math.min(rowCount - 1, e.row + move[0]));
      const c = Math.max(0, Math.min(colCount - 1, e.col + move[1]));
      setCursor(at(r, c));
    }
    focusCell();
  };
  const commitValue = (r: number, c: number, value: GridValue) => {
    const row = rows[r]!;
    const col = columns[c]!;
    setCellErrors([{ r, c }]);
    if (!Object.is(value, getValue(row, col.key))) onChange([{ rowId: rowId(row), key: col.key, value }]);
  };
  /** 입력칸의 글자를 저장. 맞지 않으면 keepOpen 일 때 입력칸에 오류를 보이고, 아니면(칸 밖을 누름) 글자를 남긴 채 오류 칸으로 둔다 */
  const commitDraft = (move: [number, number] | undefined, keepOpen: boolean) => {
    const e = editRef.current;
    if (!e) return;
    const row = rows[e.row];
    const col = columns[e.col];
    if (!row || !col) return finish();
    const p = parseGridCell(col, e.draft, row, t);
    if (!p.ok) {
      if (keepOpen) {
        setEdit({ ...e, error: p.message });
        announce(p.message);
        return;
      }
      setCellErrors([{ r: e.row, c: e.col, e: { text: e.draft, message: p.message } }]);
      return finish(move);
    }
    commitValue(e.row, e.col, p.value);
    finish(move);
  };
  const cancel = () => finish();
  const textEditing = !!edit && (typeOf(edit.col) === 'text' || typeOf(edit.col) === 'number');
  // 대화상자 안에 있어도 Esc 한 번은 편집만 취소한다
  useEscapeLayer(textEditing, box, cancel);

  /** 붙인 자리(area)의 예전 오류를 지우고 새 오류를 적은 뒤 바뀐 칸을 알린다 */
  const applyPlan = (plan: GridPastePlan, area: GridRange) => {
    const list: { r: number; c: number; e?: { text: string; message: string } }[] = [];
    for (let r = area.top; r <= area.bottom; r++) for (let c = area.left; c <= area.right; c++) if (rows[r] && columns[c]) list.push({ r, c });
    for (const x of plan.errors) list.push({ r: x.row, c: x.col, e: { text: x.text, message: x.message } });
    setCellErrors(list);
    if (plan.patches.length) onChange(plan.patches);
  };
  const clearRange = () => {
    const plan = planGridPaste([['']], range, columns, rows, rowId, getValue, t);
    applyPlan(plan, range);
    if (plan.done) announce(fill(t.gridCleared, { n: plan.done }));
  };

  const onPaste = (e: ClipboardEvent<HTMLTableSectionElement>) => {
    if (edit || !(e.target as HTMLElement).closest('td[data-cell]')) return;
    const text = e.clipboardData.getData('text/plain');
    if (!text) return;
    e.preventDefault();
    const matrix = parseTsv(text);
    const plan = planGridPaste(matrix, range, columns, rows, rowId, getValue, t);
    const single = matrix.length === 1 && matrix[0]!.length === 1;
    // 여러 칸을 붙이면 붙은 자리를 선택으로 보여 준다
    const area: GridRange = single
      ? range
      : { top: range.top, left: range.left, bottom: Math.min(rowCount - 1, range.top + matrix.length - 1), right: Math.min(colCount - 1, range.left + Math.max(...matrix.map((l) => l.length)) - 1) };
    applyPlan(plan, area);
    if (!single) setCursor({ row: area.top, col: area.left, endRow: area.bottom, endCol: area.right });
    const said = [fill(t.gridPasted, { n: plan.done })];
    if (plan.errors.length) said.push(fill(t.gridPasteErrors, { n: plan.errors.length }));
    if (plan.skipped) said.push(fill(t.gridPasteSkipped, { n: plan.skipped }));
    announce(said.join(' '));
  };

  const onCopy = (e: ClipboardEvent<HTMLTableSectionElement>) => {
    if (edit || !(e.target as HTMLElement).closest('td[data-cell]')) return;
    const cells: string[][] = [];
    for (let r = range.top; r <= range.bottom; r++) {
      const row = rows[r]!;
      const line: string[] = [];
      for (let c = range.left; c <= range.right; c++) {
        const col = columns[c]!;
        line.push(errorAt(r, c)?.text ?? formatGridCell(col, getValue(row, col.key), row));
      }
      cells.push(line);
    }
    e.preventDefault();
    e.clipboardData.setData('text/plain', toTsv(cells));
    announce(fill(t.gridCopied, { n: cells.length * (range.right - range.left + 1) }));
  };

  const onKey = (e: KeyboardEvent<HTMLTableSectionElement>) => {
    if (edit) return;
    const el = e.target as HTMLElement;
    if (el.tagName !== 'TD' || !el.dataset.cell) return;
    const ctrl = e.ctrlKey || e.metaKey;
    if (e.key === 'Enter' || e.key === 'F2') {
      e.preventDefault();
      startEdit(cur.row, cur.col);
      return;
    }
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      clearRange();
      return;
    }
    // 글자를 치면 그 글자로 바로 고치기 시작 (엑셀)
    // hako-debt: 입력기(한글 · 가나) 조합 첫 글자는 놓친다 — 숨은 입력칸에 늘 포커스를 두는 방식(구글 시트)으로 바꾸면 받는다
    if (!ctrl && !e.altKey && e.key.length === 1 && !isComposingKey(e)) {
      const type = typeOf(cur.col);
      if (type === 'text' || type === 'number') {
        e.preventDefault();
        startEdit(cur.row, cur.col, e.key);
      }
      return;
    }
    const next = gridKey(cur, e.key, { shift: e.shiftKey, ctrl }, { rows: rowCount, cols: colCount });
    if (!next) return;
    e.preventDefault();
    setCursor(next);
    // 넓히는 중에도 끝 칸이 보이게 — 포커스는 지금 칸에 둔다
    if (e.shiftKey) body.current?.querySelector<HTMLElement>(`td[data-cell="${next.endRow}:${next.endCol}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    else focusCell();
  };

  // 입력칸 · 목록 편집기의 키 — Enter 저장 후 아래(Shift 위), Tab 저장 후 오른쪽(Shift 왼쪽). 달력은 Tab 을 제 안에서 쓴다
  const onEditorKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const cur = editRef.current;
    if (!cur || isComposingKey(e)) return;
    const type = typeOf(cur.col);
    if (type === 'date') return;
    if (e.key === 'Tab') {
      e.preventDefault();
      if (type === 'select') return finish([0, e.shiftKey ? -1 : 1]);
      return commitDraft([0, e.shiftKey ? -1 : 1], true);
    }
    if (e.key === 'Enter' && type !== 'select') {
      e.preventDefault();
      commitDraft([e.shiftKey ? -1 : 1, 0], true);
    }
  };

  const activeError = errorAt(cur.row, cur.col);
  const footId = `${auto}-foot`;

  return (
    <div ref={box} className={cn('relative w-full min-w-0 overflow-hidden rounded-md bg-surface text-body', className)}>
      {/* 바깥 테두리 — 붙어 있는 머리 칸의 바탕이 안쪽 그림자를 덮으므로 맨 위에 따로 그린다 */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-3 rounded-md shadow-[inset_0_0_0_1px_var(--color-border)]" />
      <div className="overflow-auto" style={maxHeight ? { maxHeight } : undefined}>
        <table role="grid" aria-label={label} aria-multiselectable="true" aria-describedby={footId} className="w-full table-fixed border-separate border-spacing-0" style={minWidth ? { minWidth } : undefined}>
          <colgroup>
            <col className="w-12" />
            {columns.map((c) => (
              <col key={c.key} style={c.width ? { width: c.width } : undefined} />
            ))}
          </colgroup>
          <thead>
            <tr>
              <th scope="col" className={cn(HEAD, 'sticky top-0 left-0 z-2 bg-surface', line)}>
                <span className="sr-only">{t.gridRowHeader}</span>
              </th>
              {columns.map((c, ci) => (
                <th
                  key={c.key}
                  scope="col"
                  className={cn(
                    HEAD,
                    'sticky top-0 z-1 bg-surface px-3 text-caption font-semibold whitespace-nowrap',
                    line,
                    ci >= range.left && ci <= range.right ? 'text-text' : 'text-text-subtle',
                    (c.align ?? (c.type === 'number' ? 'end' : 'start')) === 'end' ? 'text-right' : 'text-left',
                  )}
                >
                  <span className="block truncate">{c.header}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody
            ref={body}
            onKeyDown={onKey}
            onPaste={onPaste}
            onCopy={onCopy}
            onPointerUp={() => {
              dragging.current = false;
            }}
          >
            {rows.map((row, ri) => {
              const head = rowHeader ? rowHeader(row, ri) : String(ri + 1);
              return (
                <tr key={rowId(row)}>
                  <th scope="row" className={cn(ROW, 'sticky left-0 z-1 bg-surface px-2 text-center text-caption tabular-nums', line, ri >= range.top && ri <= range.bottom ? 'text-text' : 'text-text-subtle')}>
                    <span className="block truncate">{head}</span>
                  </th>
                  {columns.map((col, ci) => {
                    const active = ri === cur.row && ci === cur.col;
                    const inRange = ri >= range.top && ri <= range.bottom && ci >= range.left && ci <= range.right;
                    const err = errorAt(ri, ci);
                    const editing = edit && edit.row === ri && edit.col === ci;
                    const type = col.type ?? 'text';
                    const end = (col.align ?? (type === 'number' ? 'end' : 'start')) === 'end';
                    const name = fill(t.gridCellLabel, { row: head, column: col.header });
                    return (
                      <td
                        key={col.key}
                        role="gridcell"
                        data-cell={`${ri}:${ci}`}
                        tabIndex={active && !edit ? 0 : -1}
                        aria-selected={inRange}
                        aria-readonly={col.readOnly || undefined}
                        aria-invalid={err ? true : undefined}
                        onPointerDown={(e) => {
                          if (editing || e.button !== 0) return;
                          if (edit) commitDraftOrClose();
                          dragging.current = true;
                          if (e.shiftKey) {
                            e.preventDefault();
                            setCursor({ ...cur, endRow: ri, endCol: ci });
                            focusCell();
                          } else setCursor(at(ri, ci));
                        }}
                        onPointerEnter={(e) => {
                          if (dragging.current && e.buttons === 1) setCursor((c) => ({ ...c, endRow: ri, endCol: ci }));
                        }}
                        onDoubleClick={() => startEdit(ri, ci)}
                        onFocus={() => {
                          // 누르는 중(끌어 넓히기 · Shift 누름)에는 pointerdown 이 이미 정했다
                          if (!active && !dragging.current) setCursor(at(ri, ci));
                        }}
                        className={cn(
                          ROW,
                          'relative overflow-hidden px-3 whitespace-nowrap outline-none select-none',
                          line,
                          'focus:outline-solid focus:outline-2 focus:-outline-offset-2 focus:outline-focus',
                          end && 'text-right tabular-nums',
                          col.readOnly && 'text-text-muted',
                          err ? 'bg-danger-soft text-danger shadow-[inset_-1px_-1px_0_var(--color-border),inset_0_0_0_1px_var(--color-danger)]' : inRange && multi && 'bg-accent-soft',
                          editing && 'overflow-visible',
                        )}
                      >
                        <span className={cn('block truncate', editing && 'invisible')}>{err ? err.text : formatGridCell(col, getValue(row, col.key), row)}</span>
                        {err && <span className="sr-only">{err.message}</span>}
                        {editing && (
                          <div ref={editor} onKeyDown={onEditorKey} onBlur={onEditorBlur} className="absolute inset-x-0 top-1/2 z-2 -translate-y-1/2 text-left">
                            {type === 'select' ? (
                              <Select
                                label={name}
                                hideLabel
                                reserveHelp={false}
                                options={col.options ?? []}
                                value={String(getValue(row, col.key) ?? '')}
                                open
                                onOpenChange={(o) => {
                                  if (!o && editRef.current) cancel();
                                }}
                                onValueChange={(v) => {
                                  commitValue(ri, ci, v);
                                  finish();
                                }}
                              />
                            ) : type === 'date' ? (
                              <DatePicker
                                label={name}
                                hideLabel
                                reserveHelp={false}
                                value={String(getValue(row, col.key) ?? '')}
                                open
                                onOpenChange={(o) => {
                                  if (!o && editRef.current) cancel();
                                }}
                                onValueChange={(v) => {
                                  commitValue(ri, ci, v);
                                  finish();
                                }}
                              />
                            ) : (
                              <TextField
                                ref={input}
                                label={name}
                                hideLabel
                                reserveHelp={false}
                                value={edit.draft}
                                onValueChange={(v) => setEdit((s) => (s ? { ...s, draft: v, error: undefined } : s))}
                                status={edit.error ? 'error' : 'default'}
                                inputMode={type === 'number' ? 'decimal' : undefined}
                              />
                            )}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={colCount + 1} className="h-32 p-6 text-center align-middle text-body whitespace-normal text-text-muted">
                  {t.noRows}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {/* 지금 칸의 오류 · 없으면 쓰는 법 한 줄. 자리를 늘 잡아 두어 오류가 생겨도 아래가 밀리지 않는다 */}
      <p id={footId} className={cn('flex min-h-9 items-center px-3 text-caption shadow-[inset_0_1px_0_var(--color-border)]', edit?.error || activeError ? 'text-danger' : 'text-text-subtle')}>
        <span className="truncate">{edit?.error ?? (activeError ? fill(t.gridCellError, { message: activeError.message, text: activeError.text }) : t.gridHint)}</span>
      </p>
    </div>
  );

  // 칸 밖을 누르면 저장한다 — 맞지 않는 글자는 오류 칸으로 남긴다
  function commitDraftOrClose() {
    const e = editRef.current;
    if (!e) return;
    const type = typeOf(e.col);
    if (type === 'text' || type === 'number') commitDraft(undefined, false);
    else cancel();
  }
  function onEditorBlur(e: FocusEvent<HTMLDivElement>) {
    const to = e.relatedTarget as Node | null;
    if (!editRef.current || (to && e.currentTarget.contains(to))) return;
    const type = typeOf(editRef.current.col);
    // 목록 · 달력은 떠 있는 판으로 포커스가 옮겨 가므로 그쪽의 닫힘(onOpenChange)이 끝을 맡는다
    if (type === 'text' || type === 'number') commitDraft(undefined, false);
  }
}
