'use client';
import { ChevronRight } from 'lucide-react';
import { useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { treeKeyTarget, visibleTreeItems, type VisibleTreeItem } from '../data-display/Tree.tsx';
import { Icon } from '../icons/Icon.tsx';
import { useControllable } from '../inputs/hooks.ts';
import { cn } from '../lib/cn.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface TreeTableNode<T> {
  id: string;
  /** 첫 열의 글자 — 첫 열에 cell 이 없으면 이것을 보인다 */
  label: string;
  row: T;
  /** 없거나 빈 배열이면 잎 */
  children?: TreeTableNode<T>[];
}

export interface TreeTableColumn<T> {
  key: string;
  header: string;
  /** 고정 폭 (px). 폭이 없는 열이 남은 자리를 나눠 가진다 */
  width?: number;
  align?: 'start' | 'end';
  /** 칸 내용. 없으면 row[key] (첫 열은 label). 칸은 한 줄로 자른다 */
  cell?: (row: T, node: TreeTableNode<T>) => ReactNode;
}

export interface TreeTableProps<T> {
  /** 표의 읽어 주는 이름 (예: 교육 과정) */
  label: string;
  /** 첫 열이 펼침 화살표와 들여쓰기를 갖는다 */
  columns: TreeTableColumn<T>[];
  nodes: TreeTableNode<T>[];
  /** 펼친 행 id — 주면 제어 */
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  /** 지금 편집 중인 행 (왼쪽 띠로 표시) */
  activeRowId?: string;
  /** 행을 누르거나 행 · 칸에서 Enter */
  onRowActivate?: (node: TreeTableNode<T>) => void;
  /** 행이 없을 때 보일 내용 */
  empty?: ReactNode;
  /** 이보다 좁으면 표 안에서 가로로 스크롤한다 (px) */
  minWidth?: number;
  className?: string;
}

/** 포커스 자리 — col 이 -1 이면 행 전체, 0 부터는 그 칸 */
export interface TreeGridFocus {
  id: string;
  col: number;
}
export type TreeGridAction = { focus: TreeGridFocus } | { expand: string } | { collapse: string } | null;

const hasKids = (n: { children?: unknown[] }) => (n.children?.length ?? 0) > 0;

/**
 * WAI-ARIA APG treegrid 의 키. 행에 있을 때: ↑↓ 행 이동 · → 닫힌 행 펼치기(펼친 행 · 잎이면 첫 칸으로) · ← 접기(아니면 부모 행) · Home/End 첫 · 끝 행.
 * 칸에 있을 때: ←→ 옆 칸(첫 칸에서 ← 는 행으로) · ↑↓ 같은 열의 위아래 행 · Home/End 그 행의 첫 · 끝 칸 · Ctrl+Home/End 같은 열의 첫 · 끝 행.
 */
export function treeGridKey(items: readonly VisibleTreeItem[], expanded: ReadonlySet<string>, at: TreeGridFocus, key: string, cols: number, ctrl = false): TreeGridAction {
  const i = items.findIndex((v) => v.node.id === at.id);
  if (i < 0) return null;
  const cur = items[i]!;
  const go = (id: string | undefined, col: number): TreeGridAction => (id === undefined ? null : { focus: { id, col } });
  if (at.col < 0) {
    if (key === 'ArrowRight') return hasKids(cur.node) && !expanded.has(at.id) ? { expand: at.id } : go(at.id, 0);
    const a = treeKeyTarget(items, at.id, key, expanded);
    if (!a) return null;
    return 'focus' in a ? go(a.focus, -1) : a;
  }
  switch (key) {
    case 'ArrowRight':
      return at.col + 1 < cols ? go(at.id, at.col + 1) : null;
    case 'ArrowLeft':
      return go(at.id, at.col - 1);
    case 'ArrowDown':
      return go(items[i + 1]?.node.id, at.col);
    case 'ArrowUp':
      return go(items[i - 1]?.node.id, at.col);
    case 'Home':
      return ctrl ? go(items[0]?.node.id, at.col) : go(at.id, 0);
    case 'End':
      return ctrl ? go(items.at(-1)?.node.id, at.col) : go(at.id, cols - 1);
    default:
      return null;
  }
}

const HEAD = 'h-9';
const ROW = 'h-10';
const sep = 'shadow-[inset_0_-1px_0_var(--color-border)]';

/**
 * 펼쳐 보는 표 (급 → 단원 → 장면을 열과 함께). DataTable 과 같은 겉모양 — 열 폭 고정 · 행 높이 고정 · 구분선은 그림자.
 * WAI-ARIA APG treegrid: Tab 자리는 하나이고, 행과 칸 사이를 화살표로 옮긴다 (treeGridKey). 첫 열이 깊이만큼 들여 쓰고 펼침 화살표를 둔다.
 */
export function TreeTable<T>({ label, columns, nodes, expanded: expandedProp, defaultExpanded = [], onExpandedChange, activeRowId, onRowActivate, empty: emptyProp, minWidth, className }: TreeTableProps<T>) {
  const t = useUiText();
  // hako-debt: 자식을 처음부터 다 받는다(Tree 와 같음) — 수천 행이거나 서버에서 나눠 받아야 하면 loadChildren + aria-busy 와 가상 스크롤을 더한다
  const [expandedList, setExpanded] = useControllable(expandedProp, defaultExpanded, onExpandedChange);
  const expanded = useMemo(() => new Set(expandedList), [expandedList]);
  const visible = useMemo(() => visibleTreeItems(nodes, expanded), [nodes, expanded]);
  const [focus, setFocus] = useState<TreeGridFocus | null>(null);
  const body = useRef<HTMLTableSectionElement>(null);

  // Tab 으로 들어오는 자리 — 마지막에 머문 행 · 칸, 그 행이 접혀 숨었으면 첫 행
  const at: TreeGridFocus | null = focus && visible.some((v) => v.node.id === focus.id) ? focus : visible[0] ? { id: visible[0].node.id, col: -1 } : null;

  const moveTo = (f: TreeGridFocus) => {
    setFocus(f);
    const tr = [...(body.current?.querySelectorAll<HTMLElement>('tr[data-id]') ?? [])].find((el) => el.dataset.id === f.id);
    (f.col < 0 ? tr : tr?.querySelectorAll<HTMLElement>('td')[f.col])?.focus();
  };
  const toggle = (id: string) => setExpanded(expanded.has(id) ? expandedList.filter((x) => x !== id) : [...expandedList, id]);

  const onKey = (e: KeyboardEvent<HTMLTableSectionElement>) => {
    const el = e.target as HTMLElement;
    const tr = el.closest<HTMLElement>('tr[data-id]');
    // 칸 안의 단추 · 링크는 제 키를 쓴다
    if (!tr || (el !== tr && el.tagName !== 'TD')) return;
    const id = tr.dataset.id!;
    const col = el === tr ? -1 : [...tr.children].indexOf(el);
    const node = visible.find((v) => v.node.id === id)?.node as TreeTableNode<T> | undefined;
    if (e.key === 'Enter' && node && onRowActivate) {
      e.preventDefault();
      onRowActivate(node);
      return;
    }
    const a = treeGridKey(visible, expanded, { id, col }, e.key, columns.length, e.ctrlKey || e.metaKey);
    if (!a) return;
    e.preventDefault();
    if ('focus' in a) moveTo(a.focus);
    else if ('expand' in a) setExpanded([...expandedList, a.expand]);
    else setExpanded(expandedList.filter((x) => x !== a.collapse));
  };

  return (
    <div className={cn('w-full min-w-0 overflow-hidden rounded-md bg-surface text-body shadow-[inset_0_0_0_1px_var(--color-border)]', className)}>
      <div className="overflow-auto">
        <table role="treegrid" aria-label={label} className="w-full table-fixed border-separate border-spacing-0" style={minWidth ? { minWidth } : undefined}>
          <colgroup>
            {columns.map((c) => (
              <col key={c.key} style={c.width ? { width: c.width } : undefined} />
            ))}
          </colgroup>
          <thead>
            <tr role="row">
              {columns.map((c) => (
                <th key={c.key} scope="col" className={cn(HEAD, 'bg-surface px-3 text-caption font-semibold whitespace-nowrap text-text-subtle', sep, c.align === 'end' ? 'text-right' : 'text-left')}>
                  <span className="block truncate">{c.header}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody ref={body} onKeyDown={onKey}>
            {visible.map((v) => {
              const node = v.node as TreeTableNode<T>;
              const kids = hasKids(node);
              const open = kids && expanded.has(node.id);
              const active = node.id === activeRowId;
              const rowTab = at?.id === node.id && at.col < 0;
              return (
                <tr
                  key={node.id}
                  role="row"
                  data-id={node.id}
                  aria-level={v.level}
                  aria-setsize={v.setsize}
                  aria-posinset={v.posinset}
                  aria-expanded={kids ? open : undefined}
                  tabIndex={rowTab ? 0 : -1}
                  onFocus={(e) => {
                    const td = (e.target as HTMLElement).closest('td');
                    setFocus({ id: node.id, col: td ? [...e.currentTarget.children].indexOf(td) : -1 });
                  }}
                  onClick={(e) => {
                    if (!(e.target as HTMLElement).closest('input, button, a, label')) onRowActivate?.(node);
                  }}
                  className={cn('outline-none transition-colors duration-instant ease-standard hover:bg-bg focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-focus', onRowActivate && 'cursor-pointer')}
                >
                  {columns.map((c, ci) => (
                    <td
                      key={c.key}
                      role="gridcell"
                      tabIndex={at?.id === node.id && at.col === ci ? 0 : -1}
                      className={cn(
                        ROW,
                        'overflow-hidden px-3 whitespace-nowrap outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-focus',
                        sep,
                        c.align === 'end' && 'text-right tabular-nums',
                        ci === 0 && active && 'shadow-[inset_2px_0_0_var(--color-accent),inset_0_-1px_0_var(--color-border)]',
                      )}
                    >
                      {ci === 0 ? (
                        <div className="flex min-w-0 items-center gap-1" style={{ paddingInlineStart: `calc(var(--space-6) * ${v.level - 1})` }}>
                          {/* 펼침 화살표 — 따로 Tab 자리를 갖지 않는다 (APG). 키보드는 행의 ←→ */}
                          <span
                            aria-hidden
                            onClick={
                              kids
                                ? (e) => {
                                    e.stopPropagation();
                                    moveTo({ id: node.id, col: -1 });
                                    toggle(node.id);
                                  }
                                : undefined
                            }
                            className={cn('grid size-6 shrink-0 place-items-center rounded-sm text-text-subtle', kids && 'hit-area cursor-pointer hover:text-text')}
                          >
                            {kids && <Icon icon={ChevronRight} size="sm" className={cn('transition-[rotate] duration-fast ease-standard', open && 'rotate-90')} />}
                          </span>
                          <span className="min-w-0 truncate">{c.cell ? c.cell(node.row, node) : node.label}</span>
                        </div>
                      ) : (
                        <div className="truncate">{c.cell ? c.cell(node.row, node) : String((node.row as Record<string, unknown>)[c.key] ?? '')}</div>
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
            {visible.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="h-32 p-6 text-center align-middle text-body whitespace-normal text-text-muted">
                  {emptyProp ?? t.noRows}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
