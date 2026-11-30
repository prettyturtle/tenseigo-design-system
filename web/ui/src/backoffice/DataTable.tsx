'use client';
import { ArrowDown, Columns3, Rows4 } from 'lucide-react';
import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState, type FocusEvent, type HTMLAttributes, type KeyboardEvent, type ReactNode, type RefObject } from 'react';
import { IconButton } from '../actions/IconButton.tsx';
import { Icon } from '../icons/Icon.tsx';
import { CheckboxGroup } from '../inputs/CheckboxGroup.tsx';
import { cn } from '../lib/cn.ts';
import { Pagination } from '../navigation/Pagination.tsx';
import { Popover } from '../overlays/Popover.tsx';
import { Tooltip } from '../overlays/Tooltip.tsx';
import { BulkActionBar } from './BulkActionBar.tsx';
import { cardRoles, columnWidths, fitSample, flexMinWidth, pageCount, sortRows, tableParts, useControllable, type CardRole, type SortState } from './table.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { fill } from '../lib/uiText.ts';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  /** 고정 폭 (px). 폭이 없는 열이 남은 자리를 나눠 가진다 — 필터·정렬·쪽 이동에도 열 폭이 그대로다. 머리 글자보다 좁아지지는 않는다. fit 이면 최소 폭 */
  width?: number;
  /** 내용에 맞춘 폭 — fitRows(없으면 rows) 전체에서 가장 넓은 칸에 맞춘다. 행 집합이 바뀔 때만 다시 재므로 정렬·쪽 이동에는 그대로다 */
  fit?: boolean;
  /** fit 과 함께: 폭을 정하지 않고 남은 자리를 나눠 갖되, 가장 넓은 칸보다 좁아질 자리면 표 안에서 가로로 스크롤한다 */
  grow?: boolean;
  /** fit 의 상한 (px). 넘는 칸은 말줄임표로 자르고, 마우스·키보드 포커스에 전체 글을 툴팁으로 보인다 */
  maxWidth?: number;
  align?: 'start' | 'end';
  sortable?: boolean;
  /** 정렬에 쓸 값. 없으면 row[key] */
  sortValue?: (row: T) => unknown;
  /** 칸 내용. 없으면 row[key]. 칸은 한 줄로 자르므로 내용 길이가 행 높이를 바꾸지 않는다 */
  cell?: (row: T) => ReactNode;
  /** 카드(좁은 화면)에서 맡는 자리 — 제목 · 「머리 글자 · 값」 줄 · 아래 동작 · 숨김. 기본: 보이는 첫 열은 제목, 머리 글자가 빈 열은 동작, 나머지는 줄 */
  card?: CardRole;
}

/** 행 높이 — comfortable 40 · compact 32 · relaxed 56(제목 아래 한 줄을 더 붙이는 두 줄 칸 목록) */
export type DataTableDensity = 'comfortable' | 'compact' | 'relaxed';

export interface DataTableProps<T> {
  /** 표의 읽어 주는 이름 (예: 장면 목록) */
  label: string;
  columns: DataTableColumn<T>[];
  /** 필터를 거친 행. 정렬·쪽 나누기는 표가 한다 (total 이 있으면 지금 쪽의 행) */
  rows: T[];
  /**
   * 서버 쪽 나누기 — 거른 행 전체 수. 주면 표는 rows 를 자르거나 정렬하지 않고(서버가 정렬·쪽 나누기를 한 지금 쪽),
   * 쪽 수와 「1–20 / 340개」를 이 수로 센다. page·sort 를 onPageChange·onSortChange 로 받아 서버에 넘긴다
   */
  total?: number;
  rowId: (row: T) => string;
  sort?: SortState | null;
  defaultSort?: SortState | null;
  onSortChange?: (sort: SortState | null) => void;
  /** 지금 쪽 (1부터) */
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** 한 쪽 행 수. 행이 모자라도 이만큼 높이를 지켜 아래 내용이 들썩이지 않는다 */
  pageSize?: number;
  selectable?: boolean;
  selected?: string[];
  defaultSelected?: string[];
  onSelectedChange?: (ids: string[]) => void;
  /** 고른 행이 있을 때 위 막대에 겹쳐 뜨는 일괄 작업 버튼들 */
  bulkActions?: (ids: string[], clear: () => void) => ReactNode;
  /** 위 막대 내용 (보통 FilterBar) */
  toolbar?: ReactNode;
  loading?: boolean;
  /** 행이 없을 때 보일 내용 */
  empty?: ReactNode;
  /** 지금 편집 중인 행 — 표는 왼쪽 띠, 카드는 강조 글자 제목(aria-current) */
  activeRowId?: string;
  /** 행을 누르거나 행에서 Enter */
  onRowActivate?: (row: T) => void;
  /**
   * 주면 쪽 나누기 대신 한 표에 모든 행을 둔다(머리 줄은 붙어 있다). `'auto'` 는 행만큼 늘다가 maxHeight 를 넘으면 안에서 스크롤 —
   * 짧은 표는 이것을 쓴다. 숫자는 그 높이로 고정(높이가 꼭 정해져야 하는 화면만). 어느 쪽이든 빈 표는 빈 안내가 다 보이는 높이를 갖는다
   */
  height?: number | 'auto';
  /** height='auto' 의 최대 높이 (px). 기본: 머리 + 12행 (창 높이의 70% 를 넘지 않음). 'none' 이면 모든 행을 펼친다(페이지가 길어짐) */
  maxHeight?: number | 'none';
  /** 이보다 좁으면 표 안에서 가로로 스크롤한다 (px). 기본: 고정 폭 합 + 240. 고정 폭 합 + 폭 없는 열의 머리 글자보다는 넓다 */
  minWidth?: number;
  /** fit 열의 폭을 잴 행. 필터 전 전체 행을 주면 거를 때도 열 폭이 그대로다. 기본: rows */
  fitRows?: T[];
  /** 위 막대 오른쪽에 「표시할 열 선택」 단추 — 머리 글자가 있는 열을 켜고 끈다. 적어도 한 열은 남는다 */
  columnsMenu?: boolean;
  /** 숨긴 열 key — 주면 제어. 다음 방문에도 유지하려면 onHiddenColumnsChange 로 받아 저장하고 다시 넘긴다 */
  hiddenColumns?: string[];
  defaultHiddenColumns?: string[];
  onHiddenColumnsChange?: (keys: string[]) => void;
  /** 행 높이. 주면 제어 */
  density?: DataTableDensity;
  defaultDensity?: DataTableDensity;
  onDensityChange?: (density: DataTableDensity) => void;
  /** 위 막대 오른쪽에 「좁게 보기」 토글 */
  densityToggle?: boolean;
  /**
   * 화면에 보이는 행(과 위아래 몇 행)만 그린다 — 수천 행을 한 표에 둘 때. height 를 숫자로 줄 때만 켜진다(높이가 정해져야 보이는 범위를 안다).
   * 행 높이가 고정이라 겉모양 · 키보드(↑↓ · Home · End)는 그대로이고, 읽기 프로그램에는 전체 행 수와 몇 번째 행인지 알린다
   */
  virtualize?: boolean;
  /**
   * 'auto' 는 휴대폰 폭(640 미만)에서 행 하나를 카드 하나로, 그 이상에서 표로 보인다.
   * 'cards' 는 늘 카드(좁은 옆 패널 · 미리 보기), 'table' 은 늘 표. virtualize 표(숫자 height)는 'cards' 여도 표다
   */
  layout?: 'auto' | 'table' | 'cards';
  className?: string;
}

const HEAD = 'h-9';
/** 머리 줄 높이(px) — HEAD(h-9)와 같은 값 */
const HEAD_PX = 36;
/** 빈 표 안내 줄의 보통 높이(px) — h-32 */
const EMPTY_PX = 128;
/** 행 높이 — 한 표 안의 행은 모두 같은 높이다(보이는 행만 그리기 · 키보드 이동이 이 높이로 센다) */
const ROW_CLASS: Record<DataTableDensity, string> = { compact: 'h-8', comfortable: 'h-10', relaxed: 'h-14' };
const ROW_PX: Record<DataTableDensity, number> = { compact: 32, comfortable: 40, relaxed: 56 };
/** fit 열마다 잴 후보 수 — 글자 폭 어림으로 넓은 것부터 */
const FIT_SAMPLE = 24;
/** virtualize — 보이는 범위 위아래로 더 그려 둘 행 수 (빨리 굴려도 빈칸이 보이지 않게) */
const OVERSCAN = 6;
/** layout='cards' + virtualize 를 알렸는가 — 개발 중 한 번만 */
let warnedCardsVirtual = false;

/** 그릴 행 범위 [start, end) — 굴린 거리 · 보이는 높이 · 행 높이로 셈하고, 위아래로 overscan 행을 더한다 */
export function windowRange(scrollTop: number, viewport: number, rowHeight: number, count: number, overscan = OVERSCAN): { start: number; end: number } {
  if (count <= 0 || rowHeight <= 0) return { start: 0, end: 0 };
  const start = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  const end = Math.min(count, Math.ceil((scrollTop + Math.max(0, viewport)) / rowHeight) + overscan);
  return { start: Math.min(start, end), end };
}

const plain = (v: unknown) => (v == null ? '' : Array.isArray(v) ? v.join(', ') : String(v));
// 둘 다 넘쳐야 잘린 것 — scrollWidth 는 버튼의 넓힌 누름 자리(hit-area)를, 글 범위는 숨긴 이름표(sr-only)를 잘못 센다.
// 버튼·링크가 든 칸은 그 부품이 자기 툴팁을 맡으므로 표가 겹쳐 띄우지 않는다
const clipped = (el: HTMLElement) => {
  if (el.querySelector('button, a, input, select, textarea')) return false;
  const r = document.createRange();
  r.selectNodeContents(el);
  return el.scrollWidth > el.clientWidth + 1 && r.getBoundingClientRect().width > el.clientWidth + 1;
};

/** 숨긴 열을 뺀 열. 모르는 key 는 무시하고, 다 숨기게 되면 첫 열은 남긴다. 숨긴 것이 없으면 받은 배열 그대로 */
export function shownColumns<C extends { key: string }>(columns: C[], hidden: readonly string[]): C[] {
  if (hidden.length === 0) return columns;
  const shown = columns.filter((c) => !hidden.includes(c.key));
  return shown.length || columns.length === 0 ? shown : [columns[0]!];
}

/** 머리 글자 + 정렬 표시. 실제 머리와 폭 재는 칸이 같이 쓴다 */
function HeadLabel({ text, sortable, className }: { text: string; sortable?: boolean; className?: string }) {
  return (
    <>
      <span className="truncate">{text}</span>
      {sortable && <Icon icon={ArrowDown} size="sm" className={cn('shrink-0', className)} />}
    </>
  );
}

/** 칸 내용. 잘린 칸만 마우스를 올리면 전체 글을 툴팁으로 보인다 — 키보드는 행 포커스에서 표가 tip 을 준다 */
function CellBox({ tip, onTip, align, children }: { tip: string | null; onTip: (text: string | null) => void; align?: 'start' | 'end'; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  return (
    <Tooltip
      content={tip ?? ''}
      open={tip !== null}
      onOpenChange={(open) => {
        const el = box.current;
        onTip(open && el && clipped(el) ? el.innerText : null);
      }}
      align={align === 'end' ? 'end' : 'start'}
      trigger={({ ref, onFocus: _f, onBlur: _b, 'aria-describedby': _d, ...pointer }) => (
        // 툴팁은 버튼용 속성을 주지만 칸은 포커스를 받지 않으므로 마우스·터치 속성만 div 에 잇는다
        <div
          data-cell
          ref={(el) => {
            box.current = el;
            (ref as RefObject<HTMLElement | null>).current = el;
          }}
          {...(pointer as unknown as HTMLAttributes<HTMLDivElement>)}
          // 잘리면 툴팁으로 전체 글을 보이는 칸 — 잘림 검사가 건너뛴다
          data-truncate=""
          className="truncate"
        >
          {children}
        </div>
      )}
    />
  );
}

/** 「표시할 열 선택」 — 머리 글자가 있는 열만 고를 수 있고(동작 열처럼 머리가 빈 열은 늘 보인다), 남은 한 열은 끌 수 없다 */
function ColumnsMenu({ columns, hidden, onHiddenChange }: { columns: { key: string; header: string }[]; hidden: string[]; onHiddenChange: (keys: string[]) => void }) {
  const t = useUiText();
  const listable = columns.filter((c) => c.header);
  const shown = shownColumns(columns, hidden);
  const last = shown.length === 1 ? shown[0]!.key : null;
  return (
    <Popover placement="bottom" align="end" title={t.tableColumnsTitle} trigger={(p) => <IconButton {...p} size="sm" label={t.tableColumns} icon={Columns3} />}>
      <CheckboxGroup
        label={t.tableColumnsTitle}
        hideLabel
        options={listable.map((c) => ({ value: c.key, label: c.header, disabled: c.key === last }))}
        value={listable.filter((c) => shown.includes(c)).map((c) => c.key)}
        onValueChange={(on) => {
          const keep = hidden.filter((k) => !listable.some((c) => c.key === k));
          const next = [...keep, ...listable.filter((c) => !on.includes(c.key)).map((c) => c.key)];
          if (columns.some((c) => !next.includes(c.key))) onHiddenChange(next);
        }}
      />
    </Popover>
  );
}

/**
 * 관리 표. 열 폭이 고정(table-layout: fixed)이고 행 높이도 고정이라 정렬·필터·쪽 이동·선택이 표 모양을 바꾸지 않는다.
 * 행이 모자란 쪽은 빈 행으로 높이를 채우고, 일괄 작업 바는 위 막대 위에 겹쳐 뜬다.
 * 키보드: Tab 으로 표에 들어와 ↑↓ 로 행 이동, Enter 열기, Space 고르기.
 */
export function DataTable<T>({
  label,
  columns: allColumns,
  rows,
  total,
  rowId,
  sort: sortProp,
  defaultSort = null,
  onSortChange,
  page: pageProp,
  defaultPage = 1,
  onPageChange,
  pageSize = 8,
  selectable = false,
  selected: selectedProp,
  defaultSelected = [],
  onSelectedChange,
  bulkActions,
  toolbar,
  loading = false,
  empty: emptyProp,
  activeRowId,
  onRowActivate,
  height,
  maxHeight,
  minWidth,
  fitRows,
  columnsMenu = false,
  hiddenColumns,
  defaultHiddenColumns = [],
  onHiddenColumnsChange,
  density: densityProp,
  defaultDensity = 'comfortable',
  onDensityChange,
  densityToggle = false,
  virtualize = false,
  layout = 'auto',
  className,
}: DataTableProps<T>) {
  const t = useUiText();
  const [hidden, setHidden] = useControllable(hiddenColumns, defaultHiddenColumns, onHiddenColumnsChange);
  const [density, setDensity] = useControllable(densityProp, defaultDensity, onDensityChange);
  const columns = shownColumns(allColumns, hidden);
  const rowClass = ROW_CLASS[density];
  // 「좁게 보기」 를 끄면 좁히기 전 높이로 돌아간다 (넉넉한 표는 넉넉하게)
  const roomy = useRef<DataTableDensity>(density === 'compact' ? 'comfortable' : density);
  useEffect(() => {
    if (density !== 'compact') roomy.current = density;
  }, [density]);
  const empty = emptyProp ?? t.noRows;
  const [sort, setSort] = useControllable(sortProp, defaultSort, onSortChange);
  const [pageRaw, setPage] = useControllable(pageProp, defaultPage, onPageChange);
  const [selected, setSelected] = useControllable(selectedProp, defaultSelected, onSelectedChange);
  const [focusIdx, setFocusIdx] = useState(0);
  const bodyRef = useRef<HTMLTableSectionElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<{ cell: string; text: string } | null>(null);
  const [fontGen, setFontGen] = useState(0);
  const [measured, setMeasured] = useState<{ sig: string; widths: Record<string, number> } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const pendingFocus = useRef<number | null>(null);
  const cardsRef = useRef<HTMLUListElement>(null);
  const uid = useId();
  // 휴대폰 폭인가 — 화면이 뜬 뒤에만 안다. 첫 그림(null)은 서버와 같게 표와 카드를 둘 다 그린다
  const [phone, setPhone] = useState<boolean | null>(null);

  const paged = height === undefined;
  // 숫자 높이가 머리 + 빈 안내 줄보다 낮은 표 — 빈 안내 줄을 줄인다
  const low = typeof height === 'number' && height - HEAD_PX < EMPTY_PX;
  const interactive = selectable || !!onRowActivate;
  const value = (row: T, key: string) => {
    // 숨긴 열로도 정렬은 그대로 한다
    const col = allColumns.find((c) => c.key === key);
    return col?.sortValue ? col.sortValue(row) : (row as Record<string, unknown>)[key];
  };
  const server = total !== undefined;
  const sorted = server ? rows : sortRows(rows, sort, value);
  const count = server ? total : sorted.length;
  const pages = pageCount(count, pageSize);
  const page = Math.min(Math.max(1, pageRaw), pages);
  // 서버 쪽 전체 개수가 줄어 현재 쪽이 범위를 벗어나면 화면만 맞추지 말고 부모에게도 알린다 (불러오는 중엔 개수를 믿지 않는다)
  useEffect(() => {
    if (server && !loading && pages >= 1 && pageRaw > pages) setPage(pages);
  }, [server, loading, pages, pageRaw, setPage]);
  const visible = paged && !server ? sorted.slice((page - 1) * pageSize, page * pageSize) : sorted;
  const fillers = paged && !loading ? Math.max(0, pageSize - visible.length) : 0;
  const virtualFixed = virtualize && typeof height === 'number';
  const virtual = virtualFixed && !loading;
  const parts = tableParts(layout, virtualFixed, phone);
  const rowPx = ROW_PX[density];
  const win = virtual ? windowRange(scrollTop, height - HEAD_PX, rowPx, visible.length) : { start: 0, end: visible.length };
  const shown = loading ? Array.from({ length: paged ? pageSize : 8 }, () => undefined) : virtual ? visible.slice(win.start, win.end) : visible;

  const selectedSet = new Set(selected);
  const visibleIds = visible.map(rowId);
  const pickedOnPage = visibleIds.filter((id) => selectedSet.has(id)).length;
  const allOnPage = visibleIds.length > 0 && pickedOnPage === visibleIds.length;
  // 표 머리 · 카드 위 두 「전체 선택」 에 — 화면 폭이 바뀌어 새로 그려진 체크박스도 그릴 때마다 맞춘다
  const partial = (el: HTMLInputElement | null) => {
    if (el) el.indeterminate = pickedOnPage > 0 && !allOnPage;
  };

  const toggle = (id: string) => setSelected(selectedSet.has(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  const togglePage = () => setSelected(allOnPage ? selected.filter((x) => !visibleIds.includes(x)) : [...new Set([...selected, ...visibleIds])]);
  const clear = () => setSelected([]);
  const cycleSort = (key: string) => setSort(sort?.key !== key ? { key, dir: 'asc' } : sort.dir === 'asc' ? { key, dir: 'desc' } : null);

  const focusRow = (i: number) => {
    const max = visible.length - 1;
    const next = Math.min(max, Math.max(0, i));
    setFocusIdx(next);
    const box = scrollRef.current;
    if (virtual && box) {
      // 그리지 않은 행이면 보이게 굴린 뒤 그려진 다음 포커스한다
      const top = next * rowPx;
      const view = box.clientHeight - HEAD_PX;
      if (top < box.scrollTop) box.scrollTop = top;
      else if (top + rowPx > box.scrollTop + view) box.scrollTop = top + rowPx - view;
      setScrollTop(box.scrollTop);
      pendingFocus.current = next;
      bodyRef.current?.querySelector<HTMLElement>(`tr[data-row-index="${next}"]`)?.focus();
      return;
    }
    bodyRef.current?.querySelectorAll<HTMLElement>('tr[data-row]')[next]?.focus();
  };
  useLayoutEffect(() => {
    const i = pendingFocus.current;
    if (i === null) return;
    const row = bodyRef.current?.querySelector<HTMLElement>(`tr[data-row-index="${i}"]`);
    if (!row) return;
    pendingFocus.current = null;
    if (document.activeElement !== row) row.focus();
  });
  const focusCard = (i: number) => {
    const next = Math.min(visible.length - 1, Math.max(0, i));
    setFocusIdx(next);
    cardsRef.current?.querySelectorAll<HTMLElement>('li[data-card]')[next]?.focus();
  };
  const onRowKey = (e: KeyboardEvent<HTMLElement>, row: T, i: number, go: (i: number) => void = focusRow) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'ArrowDown') go(i + 1);
    else if (e.key === 'ArrowUp') go(i - 1);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(visible.length - 1);
    else if (e.key === 'Enter' && onRowActivate) onRowActivate(row);
    else if (e.key === ' ' && selectable) toggle(rowId(row));
    else return;
    e.preventDefault();
  };

  // 열 폭은 머리 글자와 후보 칸(fit 열의 글자, cell 로 그리는 열의 단추·링크)만 보고 정한다 — 보이는 쪽·정렬 순서는 들어가지 않는다
  const fitText = (row: T, c: DataTableColumn<T>) => {
    const raw = (row as Record<string, unknown>)[c.key];
    return plain(raw === undefined && c.sortValue ? c.sortValue(row) : raw);
  };
  const samples = columns.map((c) => (c.fit || c.cell ? fitSample(fitRows ?? rows, (r) => fitText(r, c), FIT_SAMPLE) : []));
  const sig = [fontGen, ...columns.map((c, ci) => `${c.key}\u0001${c.header}\u0001${c.sortable ? 1 : 0}\u0001${c.align ?? ''}\u0001${samples[ci]!.map((r) => fitText(r, c)).join('\u0002')}`)].join('\u0003');
  const stale = measured?.sig !== sig;
  useLayoutEffect(() => {
    const layer = measureRef.current;
    if (!stale || !layer) return;
    const widths: Record<string, number> = {};
    for (const el of layer.querySelectorAll<HTMLElement>('[data-measure]')) {
      const k = el.dataset.measure!;
      const w = Math.ceil(el.getBoundingClientRect().width);
      widths[k] = Math.max(widths[k] ?? 0, w);
      // 잘리면 안 되는 단추·링크가 든 칸 — 안에 말줄임(truncate)을 둔 단추(목소리 ID 같은 기계 값)는 좁으면 잘려도 된다
      if (k.startsWith('c:') && [...el.querySelectorAll('button, a, input, select, textarea')].some((x) => !x.classList.contains('truncate') && !x.querySelector('.truncate'))) {
        const b = `b:${k.slice(2)}`;
        widths[b] = Math.max(widths[b] ?? 0, w);
      }
    }
    setMeasured({ sig, widths });
    // 표가 없던 동안(휴대폰 폭 카드) 바뀐 행은 표가 돌아올 때 잰다
  }, [stale, sig, parts.table]);
  // 글꼴이 늦게 오면(일본어 글꼴은 쓰는 글자 묶음마다 받는다) 다시 잰다
  useEffect(() => {
    const fonts = typeof document === 'undefined' ? undefined : document.fonts;
    if (!fonts) return;
    const again = () => setFontGen((g) => g + 1);
    fonts.addEventListener('loadingdone', again);
    return () => fonts.removeEventListener('loadingdone', again);
  }, []);
  const widths = columnWidths(columns, measured?.widths ?? null);

  const tipFor = (cell: string) => (tip?.cell === cell ? tip.text : null);
  const setTipFor = (cell: string) => (text: string | null) => setTip((cur) => (text !== null ? { cell, text } : cur?.cell === cell ? null : cur));
  // 키보드로 행에 오면 잘린 칸의 전체 글을 첫 잘린 칸 위에 하나로 모아 보인다 (여럿이면 「머리: 글」)
  const onRowFocus = (e: FocusEvent<HTMLTableRowElement>, id: string) => {
    if (!e.currentTarget.matches(':focus-visible')) return;
    const cut = [...e.currentTarget.querySelectorAll<HTMLElement>('[data-cell]')].filter(clipped);
    if (!cut.length) return;
    const head = (el: HTMLElement) => columns.find((c) => c.key === el.closest<HTMLElement>('td')?.dataset.col)?.header;
    const text = cut.length === 1 ? cut[0]!.innerText : cut.map((el) => `${head(el)}: ${el.innerText}`).join(' · ');
    setTip({ cell: `${id}\u0001${cut[0]!.closest<HTMLElement>('td')?.dataset.col}`, text });
  };

  const fixedSum = widths.reduce<number>((a, w) => a + (w ?? 0), 0) + (selectable ? 44 : 0);
  // grow 열이 있으면 그 열의 내용 폭이 기본 여유(240)를 대신한다
  const tableMin = Math.max(minWidth ?? (columns.some((c) => c.fit && c.grow) ? 0 : fixedSum + 240), fixedSum + flexMinWidth(columns, measured?.widths ?? null));
  const first = (page - 1) * pageSize + 1;
  const rangeText = count === 0 ? fill(t.count, { n: 0 }) : paged ? fill(t.rangeOf, { from: first, to: first + visible.length - 1, n: count }) : fill(t.count, { n: count });
  const sep = 'shadow-[inset_0_-1px_0_var(--color-border)]';

  // hako-debt: 카드 모드에 정렬 고르기 없음, 휴대폰에서 정렬이 필요해지면 정렬 Select 추가
  // 둘 다 그린 첫 그림 — 카드 칸이 CSS 로 화면 폭에 따라 자기나 바로 뒤 표 칸을 숨긴다
  const both = parts.cards && parts.table;
  const roles = parts.cards ? cardRoles(columns) : [];
  const titles = columns.filter((_, ci) => roles[ci] === 'title');
  const fields = columns.filter((_, ci) => roles[ci] === 'field');
  const actions = columns.filter((_, ci) => roles[ci] === 'actions');
  const cellOf = (c: DataTableColumn<T>, row: T) => (c.cell ? c.cell(row) : String((row as Record<string, unknown>)[c.key] ?? ''));
  const cardMax = height === 'auto' ? (maxHeight === 'none' ? undefined : (maxHeight ?? `min(70vh, ${HEAD_PX + 12 * rowPx}px)`)) : height;
  const tabAt = Math.min(focusIdx, visible.length - 1);
  if (layout === 'cards' && virtualFixed && !warnedCardsVirtual && (typeof process === 'undefined' || process.env.NODE_ENV !== 'production')) {
    warnedCardsVirtual = true;
    console.warn('DataTable: layout="cards" 와 virtualize(숫자 height)를 함께 주면 카드 대신 표로 그립니다 — 보이는 행만 그리기는 고정 행 높이가 있어야 합니다');
  }
  // auto 는 화면 폭을 모르는 첫 그림에 표와 카드를 둘 다 그리고 CSS 로 하나만 보인다(서버와 같다). 마운트 뒤 폭을 알면 안 보이는 쪽을 빼서
  // cell() 이 행마다 두 번 마운트되지 않는다. 화면(뷰포트) 폭으로 가른다 — 컨테이너 폭이면 넓은 화면의 좁은 옆 패널 안 표까지 카드로 바뀐다
  useEffect(() => {
    // matchMedia 가 없는 환경(jsdom 테스트 등)은 둘 다 그린 채 CSS 로 가린다
    if (layout !== 'auto' || virtualFixed || typeof window.matchMedia !== 'function') return;
    // breakpoint.sm 토큰 — Tailwind sm: 와 같은 값
    const sm = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--breakpoint-sm')) || 640;
    const mq = window.matchMedia(`(width < ${sm}px)`);
    const on = () => setPhone(mq.matches);
    on();
    // Safari 14 미만은 addEventListener 가 없다
    if (mq.addEventListener) mq.addEventListener('change', on);
    else mq.addListener(on);
    return () => (mq.removeEventListener ? mq.removeEventListener('change', on) : mq.removeListener(on));
  }, [layout, virtualFixed]);
  const cardBox = parts.cards && (
    // 바로 뒤의 표 칸(div)을 휴대폰 폭에서 숨기므로 카드 칸은 표 칸 바로 앞에 둔다
    <div
      className={cn(both && 'sm:hidden max-sm:[&+div]:hidden', cardMax !== undefined && 'overflow-auto') || undefined}
      data-scroll-region={cardMax !== undefined ? 'y' : undefined}
      style={cardMax !== undefined ? { maxHeight: cardMax } : undefined}
    >
      {!loading && visible.length === 0 ? (
        <div className="grid min-h-32 place-items-center p-6 text-center text-body text-text-muted">{empty}</div>
      ) : (
        <>
          {selectable && (
            // 표 머리의 「전체 선택」 — 체크박스는 카드의 체크박스와 같은 세로줄에 놓인다
            <label className={cn('flex h-10 cursor-pointer items-center gap-3 bg-surface px-3 text-caption text-text-subtle', sep, cardMax !== undefined && 'sticky top-0 z-1')}>
              <input
                ref={partial}
                type="checkbox"
                checked={allOnPage}
                disabled={loading || visible.length === 0}
                onChange={togglePage}
                className="size-4 cursor-pointer accent-accent disabled:cursor-not-allowed"
              />
              {t.selectPage}
            </label>
          )}
          <ul ref={cardsRef} aria-label={label} aria-busy={loading || undefined}>
            {loading
              ? Array.from({ length: 3 }, (_, k) => (
                  <li key={k} aria-hidden className={cn('flex flex-col gap-2 p-3 last:shadow-none', sep)}>
                    <div className="h-4 w-3/4 animate-pulse rounded-sm bg-surface-2 reduced:animate-none" />
                    <div className="h-3 w-1/2 animate-pulse rounded-sm bg-surface-2 reduced:animate-none" />
                  </li>
                ))
              : visible.map((row, i) => {
                  const id = rowId(row);
                  const picked = selectedSet.has(id);
                  const active = id === activeRowId;
                  // 포커스 가는 카드만 제목 칸 이름으로 읽힌다
                  const titleId = (ci: number) => (interactive ? `${uid}-${i}-${ci}` : undefined);
                  return (
                    <li
                      key={id}
                      data-card={id}
                      aria-current={active ? 'true' : undefined}
                      aria-labelledby={interactive && titles.length ? titles.map((_, ci) => titleId(ci)).join(' ') : undefined}
                      tabIndex={!interactive ? undefined : i === tabAt ? 0 : -1}
                      onFocus={(e) => e.target === e.currentTarget && setFocusIdx(i)}
                      onKeyDown={interactive ? (e) => onRowKey(e, row, i, focusCard) : undefined}
                      onClick={(e) => {
                        if (onRowActivate && !(e.target as HTMLElement).closest('input, button, a, label')) onRowActivate(row);
                      }}
                      className={cn(
                        'flex gap-3 p-3 outline-none transition-colors duration-instant ease-standard last:shadow-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-focus',
                        sep,
                        onRowActivate && 'cursor-pointer',
                        picked || active ? 'bg-accent-soft' : 'hover:bg-bg',
                      )}
                    >
                      {selectable && (
                        <label className="-m-2 grid size-8 shrink-0 cursor-pointer place-items-center">
                          <input type="checkbox" aria-label={fill(t.selectRow, { id })} checked={picked} onChange={() => toggle(id)} className="size-4 cursor-pointer accent-accent" />
                        </label>
                      )}
                      <div className="flex min-w-0 flex-1 flex-col gap-2">
                        {/* 편집 중 카드는 제목을 강조 글자로 — 고른 카드와 바탕은 같다 */}
                        {titles.map((c, ci) => (
                          <div key={c.key} id={titleId(ci)} className={cn('min-w-0', active && 'text-accent-strong')}>
                            {c.cell ? c.cell(row) : <span className="block truncate text-label font-medium">{cellOf(c, row)}</span>}
                          </div>
                        ))}
                        {fields.length > 0 && (
                          <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-3 gap-y-1">
                            {fields.map((c) => (
                              <div key={c.key} className="contents">
                                <dt className="text-caption text-text-subtle">{c.header}</dt>
                                <dd className={cn('min-w-0 break-words', c.align === 'end' && 'tabular-nums')}>{cellOf(c, row)}</dd>
                              </div>
                            ))}
                          </dl>
                        )}
                        {actions.length > 0 && (
                          // 동작 칸 안의 단추 줄도 좁으면 줄을 바꾼다
                          <div className="flex flex-wrap justify-end gap-1 *:flex-wrap *:justify-end">
                            {actions.map((c) => (
                              <Fragment key={c.key}>{cellOf(c, row)}</Fragment>
                            ))}
                          </div>
                        )}
                      </div>
                    </li>
                  );
                })}
          </ul>
        </>
      )}
    </div>
  );

  return (
    <div className={cn('@container w-full min-w-0 overflow-hidden rounded-md bg-surface text-body shadow-[inset_0_0_0_1px_var(--color-border)]', className)}>
      <div className={cn('relative flex min-h-12 items-center gap-2 px-3 py-2', sep)}>
        {toolbar ?? (
          <span className="text-label">
            {label} <span className="font-normal text-text-subtle tabular-nums">{fill(t.count, { n: count })}</span>
          </span>
        )}
        {(columnsMenu || densityToggle) && (
          <div className="ml-auto flex shrink-0 items-center gap-1">
            {densityToggle && <IconButton size="sm" label={t.tableCompact} icon={Rows4} pressed={density === 'compact'} onPressedChange={(on) => setDensity(on ? 'compact' : roomy.current)} />}
            {columnsMenu && <ColumnsMenu columns={allColumns} hidden={hidden} onHiddenChange={setHidden} />}
          </div>
        )}
        {selectable && bulkActions && (
          <BulkActionBar count={selected.length} onClear={clear} className="absolute inset-0 rounded-t-md max-sm:bottom-auto max-sm:min-h-full">
            {bulkActions(selected, clear)}
          </BulkActionBar>
        )}
      </div>

      {cardBox}
      {/* 높이를 정한 표만 세로 스크롤 영역이다(잘림 검사가 세로는 건너뛴다 — 가로 스크롤은 넓은 창에서 생기면 안 된다). 빈 표는 안내가 다 보이게 표 안의 한 줄로 그린다 */}
      {parts.table && (
        <div
          ref={scrollRef}
          onScroll={virtual ? (e) => setScrollTop(e.currentTarget.scrollTop) : undefined}
          className="relative overflow-auto"
          data-scroll-region={paged ? undefined : 'y'}
          style={height === 'auto' ? (maxHeight === 'none' ? undefined : { maxHeight: maxHeight ?? `min(70vh, ${HEAD_PX + 12 * rowPx}px)` }) : typeof height === 'number' ? { height } : undefined}
        >
          <table
            aria-label={label}
            aria-busy={loading || undefined}
            aria-rowcount={virtual ? visible.length + 1 : undefined}
            className="w-full table-fixed border-separate border-spacing-0"
            style={{ minWidth: tableMin }}
          >
            <colgroup>
              {selectable && <col style={{ width: 44 }} />}
              {columns.map((c, ci) => (
                <col key={c.key} style={widths[ci] ? { width: widths[ci] } : undefined} />
              ))}
            </colgroup>
            <thead>
              <tr>
                {selectable && (
                  <th scope="col" className={cn(HEAD, 'sticky top-0 z-1 bg-surface p-0', sep)}>
                    <label className="grid h-full w-full cursor-pointer place-items-center">
                      <input
                        ref={partial}
                        type="checkbox"
                        aria-label={t.selectPage}
                        checked={allOnPage}
                        disabled={loading || visible.length === 0}
                        onChange={togglePage}
                        className="size-4 cursor-pointer accent-accent disabled:cursor-not-allowed"
                      />
                    </label>
                  </th>
                )}
                {columns.map((c) => {
                  const dir = sort?.key === c.key ? sort.dir : undefined;
                  return (
                    <th
                      key={c.key}
                      scope="col"
                      aria-sort={dir === 'asc' ? 'ascending' : dir === 'desc' ? 'descending' : undefined}
                      className={cn(HEAD, 'sticky top-0 z-1 bg-surface px-3 text-caption font-semibold whitespace-nowrap text-text-subtle', sep, c.align === 'end' ? 'text-right' : 'text-left')}
                    >
                      {c.sortable ? (
                        <button
                          type="button"
                          onClick={() => cycleSort(c.key)}
                          className={cn(
                            'pressable inline-flex max-w-full cursor-pointer items-center gap-1 rounded-sm font-semibold outline-offset-2 hover:text-text focus-visible:outline-2 focus-visible:outline-focus',
                            c.align === 'end' && 'flex-row-reverse',
                            dir && 'text-text',
                          )}
                        >
                          <HeadLabel
                            text={c.header}
                            sortable
                            className={cn('transition-[rotate,opacity] duration-fast ease-standard', dir ? 'text-accent-strong opacity-100' : 'opacity-35', dir === 'asc' && 'rotate-180')}
                          />
                        </button>
                      ) : (
                        <span className="block truncate">{c.header}</span>
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody ref={bodyRef}>
              {virtual && win.start > 0 && (
                <tr aria-hidden data-spacer>
                  <td colSpan={columns.length + (selectable ? 1 : 0)} className="p-0" style={{ height: win.start * rowPx }} />
                </tr>
              )}
              {shown.map((row, k) => {
                const i = virtual ? win.start + k : k;
                if (row === undefined)
                  return (
                    <tr key={i} aria-hidden>
                      {selectable && <td className={cn(rowClass, sep)} />}
                      {columns.map((c, ci) => (
                        <td key={c.key} className={cn(rowClass, 'px-3', sep)}>
                          <div className={cn('h-3 animate-pulse rounded-sm bg-surface-2 reduced:animate-none', c.align === 'end' ? 'ml-auto w-8' : ci % 2 ? 'w-1/2' : 'w-3/4')} />
                        </td>
                      ))}
                    </tr>
                  );
                const id = rowId(row);
                const picked = selectedSet.has(id);
                const active = id === activeRowId;
                const tabAt = Math.min(focusIdx, visible.length - 1);
                // 포커스 행이 그리지 않은 범위면 그린 첫 행이 Tab 멈춤을 맡는다
                const tabRow = virtual && (tabAt < win.start || tabAt >= win.end) ? win.start : tabAt;
                return (
                  <tr
                    key={i}
                    data-row
                    {...(virtual ? { 'data-row-index': i, 'aria-rowindex': i + 2 } : {})}
                    aria-selected={selectable ? picked : undefined}
                    tabIndex={!interactive ? undefined : i === tabRow ? 0 : -1}
                    onFocus={(e) => {
                      if (e.target !== e.currentTarget) return;
                      setFocusIdx(i);
                      onRowFocus(e, id);
                    }}
                    onBlur={(e) => e.target === e.currentTarget && setTip(null)}
                    onKeyDown={interactive ? (e) => onRowKey(e, row, i) : undefined}
                    onClick={(e) => {
                      if (onRowActivate && !(e.target as HTMLElement).closest('input, button, a, label')) onRowActivate(row);
                    }}
                    className={cn(
                      'outline-none transition-colors duration-instant ease-standard focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-focus',
                      onRowActivate && 'cursor-pointer',
                      picked ? 'bg-accent-soft' : 'hover:bg-bg',
                    )}
                  >
                    {selectable && (
                      <td className={cn(rowClass, 'p-0', sep, active && 'shadow-[inset_2px_0_0_var(--color-accent),inset_0_-1px_0_var(--color-border)]')}>
                        <label className="grid h-full w-full cursor-pointer place-items-center">
                          <input type="checkbox" aria-label={fill(t.selectRow, { id })} checked={picked} onChange={() => toggle(id)} className="size-4 cursor-pointer accent-accent" />
                        </label>
                      </td>
                    )}
                    {columns.map((c, ci) => (
                      <td
                        key={c.key}
                        data-col={c.key}
                        className={cn(
                          rowClass,
                          'overflow-hidden px-3 whitespace-nowrap',
                          sep,
                          c.align === 'end' && 'text-right tabular-nums',
                          !selectable && ci === 0 && active && 'shadow-[inset_2px_0_0_var(--color-accent),inset_0_-1px_0_var(--color-border)]',
                        )}
                      >
                        <CellBox tip={tipFor(`${id}\u0001${c.key}`)} onTip={setTipFor(`${id}\u0001${c.key}`)} align={c.align}>
                          {c.cell ? c.cell(row) : String((row as Record<string, unknown>)[c.key] ?? '')}
                        </CellBox>
                      </td>
                    ))}
                  </tr>
                );
              })}
              {!paged && !loading && visible.length === 0 && (
                <tr>
                  {/* 보통 128px(h-32). 숫자 높이가 그보다 낮으면 머리 줄을 뺀 높이까지만 — 빈 표가 스크롤되지 않게 */}
                  <td
                    colSpan={columns.length + (selectable ? 1 : 0)}
                    className={cn(low ? 'p-3' : 'h-32 p-6', 'text-center align-middle text-body whitespace-normal text-text-muted')}
                    style={low ? { height: Math.max(0, height - HEAD_PX) } : undefined}
                  >
                    {empty}
                  </td>
                </tr>
              )}
              {virtual && win.end < visible.length && (
                <tr aria-hidden data-spacer>
                  <td colSpan={columns.length + (selectable ? 1 : 0)} className="p-0" style={{ height: (visible.length - win.end) * rowPx }} />
                </tr>
              )}
              {Array.from({ length: fillers }, (_, k) => (
                <tr key={visible.length + k} aria-hidden>
                  {selectable && <td className={rowClass} />}
                  {columns.map((c) => (
                    <td key={c.key} className={rowClass} />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {paged && !loading && visible.length === 0 && (
            <div className="absolute inset-x-0 top-9 bottom-0 grid place-items-center p-6 text-center text-body text-text-muted">{empty}</div>
          )}
        </div>
      )}

      {stale && parts.table && (
        // 열 폭을 재는 보이지 않는 칸 — 머리와 후보 칸을 실제 글꼴로 그려 재고, 다 재면 치운다
        <div ref={measureRef} aria-hidden className="pointer-events-none invisible absolute size-0 overflow-hidden">
          {columns.map((c, ci) => (
            <div key={c.key}>
              <div data-measure={`h:${c.key}`} className="flex w-max items-center gap-1 px-3 text-caption font-semibold whitespace-nowrap">
                <HeadLabel text={c.header} sortable={c.sortable} />
              </div>
              {samples[ci]!.map((r, k) => (
                <div key={k} data-measure={`c:${c.key}`} className={cn('w-max px-3 whitespace-nowrap', c.align === 'end' && 'tabular-nums')}>
                  {c.cell ? c.cell(r) : String((r as Record<string, unknown>)[c.key] ?? '')}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {paged && (
        <div className="flex min-h-13 flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 py-1.5 shadow-[inset_0_1px_0_var(--color-border)]">
          <span className="w-36 text-caption text-text-muted tabular-nums">{loading ? `${t.loading}…` : rangeText}</span>
          {/* 번호 버튼형은 쪽 수가 바뀌면(필터) 폭이 달라져 이전 버튼이 움직인다 — 폭이 고정인 「3 / 12」 형을 쓴다 */}
          <Pagination page={page} pageCount={pages} onChange={setPage} label={fill(t.pageNavOf, { label })} variant="compact" />
        </div>
      )}
    </div>
  );
}
