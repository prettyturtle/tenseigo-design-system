'use client';
import { ChevronRight } from 'lucide-react';
import { useId, useMemo, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { Icon } from '../icons/Icon.tsx';
import { Checkbox } from '../inputs/Checkbox.tsx';
import { cn } from '../lib/cn.ts';
import { typeaheadBuffer, typeaheadIndex } from '../lib/typeahead.ts';
import { haptic } from '../lib/haptics.ts';
import { useControllable } from '../lib/useControllable.ts';
import { usePress } from '../lib/usePress.ts';

export interface TreeNode {
  id: string;
  /** 줄 글자 — 글자로 찾기(type-ahead)에도 쓴다 */
  label: string;
  /** 없거나 빈 배열이면 잎 */
  children?: TreeNode[];
  /** 포커스는 가지만 고르거나 체크할 수 없다 */
  disabled?: boolean;
  /** 줄 끝 칸 (장면 수 · 상태 배지). 누를 것을 두지 않는다 — 줄 하나가 Tab 한 자리다 */
  trailing?: ReactNode;
  /** 글자 언어 (일본어 장면 제목이면 'ja') */
  lang?: string;
}

export interface VisibleTreeItem {
  node: TreeNode;
  level: number;
  posinset: number;
  setsize: number;
  parentId: string | null;
}

export type CheckState = 'checked' | 'unchecked' | 'mixed';
export type TreeKeyAction = { focus: string } | { expand: string } | { collapse: string } | null;

const hasChildren = (n: TreeNode) => (n.children?.length ?? 0) > 0;

/** 펼친 것만 위에서 아래 차례로 — 키보드 이동과 글자로 찾기가 이 차례를 쓴다 */
export function visibleTreeItems(nodes: readonly TreeNode[], expanded: Iterable<string>): VisibleTreeItem[] {
  const open = expanded instanceof Set ? (expanded as ReadonlySet<string>) : new Set(expanded);
  const out: VisibleTreeItem[] = [];
  const walk = (list: readonly TreeNode[], level: number, parentId: string | null) =>
    list.forEach((node, i) => {
      out.push({ node, level, posinset: i + 1, setsize: list.length, parentId });
      if (hasChildren(node) && open.has(node.id)) walk(node.children!, level + 1, node.id);
    });
  walk(nodes, 1, null);
  return out;
}

/** WAI-ARIA APG tree 의 화살표 · Home · End. 지금 줄(id)에서 무엇을 할지 돌려준다 */
export function treeKeyTarget(items: readonly VisibleTreeItem[], id: string, key: string, expanded: ReadonlySet<string>): TreeKeyAction {
  const i = items.findIndex((v) => v.node.id === id);
  if (i < 0) return null;
  const cur = items[i]!;
  const open = hasChildren(cur.node) && expanded.has(id);
  switch (key) {
    case 'ArrowDown':
      return i + 1 < items.length ? { focus: items[i + 1]!.node.id } : null;
    case 'ArrowUp':
      return i > 0 ? { focus: items[i - 1]!.node.id } : null;
    case 'ArrowRight':
      if (!hasChildren(cur.node)) return null;
      return open ? { focus: items[i + 1]!.node.id } : { expand: id };
    case 'ArrowLeft':
      if (open) return { collapse: id };
      return cur.parentId ? { focus: cur.parentId } : null;
    case 'Home':
      return i > 0 ? { focus: items[0]!.node.id } : null;
    case 'End':
      return i < items.length - 1 ? { focus: items.at(-1)!.node.id } : null;
    default:
      return null;
  }
}

// 글자로 찾기 — JsonViewer · Cascader 가 여기서 가져간다
export { typeaheadIndex };

const leaves = (n: TreeNode): TreeNode[] => (hasChildren(n) ? n.children!.flatMap(leaves) : [n]);
// 부모 상태는 고를 수 있는 잎으로만 센다 (비활성 잎이 부모를 영영 「일부」로 붙잡지 않게). 다 비활성이면 전부로
const countedLeaves = (n: TreeNode) => {
  const all = leaves(n);
  const enabled = all.filter((l) => !l.disabled);
  return enabled.length ? enabled : all;
};

/** 체크 상태 — 체크는 잎 id 만 들고, 부모는 잎에서 계산한다 */
export function checkStateOf(node: TreeNode, checked: ReadonlySet<string>): CheckState {
  if (!hasChildren(node)) return checked.has(node.id) ? 'checked' : 'unchecked';
  const ls = countedLeaves(node);
  const on = ls.filter((l) => checked.has(l.id)).length;
  return on === 0 ? 'unchecked' : on === ls.length ? 'checked' : 'mixed';
}

/** 줄 하나를 눌렀을 때의 새 체크(잎 id) — 부모는 다 켜져 있으면 끄고, 아니면 다 켠다. 비활성 잎은 그대로 */
export function toggleChecked(node: TreeNode, checked: readonly string[]): string[] {
  const set = new Set(checked);
  const ls = leaves(node).filter((l) => !l.disabled);
  const allOn = ls.length > 0 && ls.every((l) => set.has(l.id));
  for (const l of ls) {
    if (allOn) set.delete(l.id);
    else set.add(l.id);
  }
  return [...set];
}

export interface TreeProps extends Omit<HTMLAttributes<HTMLUListElement>, 'onSelect' | 'defaultChecked' | 'children'> {
  nodes: TreeNode[];
  /** 읽어 주는 이름 (「교육 과정」) */
  label: string;
  /** 펼친 줄 id — 주면 제어 */
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  /** 고른 줄 id (하나) — 주면 제어 */
  selected?: string | null;
  defaultSelected?: string | null;
  onSelectedChange?: (id: string | null) => void;
  /** 줄마다 체크 상자 (세 갈래: 켜짐 · 꺼짐 · 일부). 체크는 잎 id 로 주고받는다 */
  checkable?: boolean;
  checked?: string[];
  defaultChecked?: string[];
  onCheckedChange?: (leafIds: string[]) => void;
}

interface Ctx {
  expanded: ReadonlySet<string>;
  selected: string | null;
  checked: ReadonlySet<string>;
  checkable: boolean;
  tabId: string | undefined;
  els: Map<string, HTMLLIElement>;
  toggleExpand: (id: string) => void;
  select: (n: TreeNode) => void;
  toggleCheck: (n: TreeNode) => void;
  focus: (id: string) => void;
}

function TreeRow({ node, level, posinset, setsize, ctx }: { node: TreeNode; level: number; posinset: number; setsize: number; ctx: Ctx }) {
  const labelId = useId();
  const kids = hasChildren(node);
  const open = kids && ctx.expanded.has(node.id);
  const isSelected = ctx.selected === node.id;
  const state = ctx.checkable ? checkStateOf(node, ctx.checked) : undefined;
  const { pressProps } = usePress<HTMLDivElement>({ disabled: node.disabled });
  return (
    <li
      ref={(el) => {
        if (el) ctx.els.set(node.id, el);
        else ctx.els.delete(node.id);
      }}
      role="treeitem"
      data-id={node.id}
      aria-labelledby={labelId}
      aria-level={level}
      aria-setsize={setsize}
      aria-posinset={posinset}
      aria-expanded={kids ? open : undefined}
      aria-selected={isSelected}
      aria-checked={state === undefined ? undefined : state === 'mixed' ? 'mixed' : state === 'checked'}
      aria-disabled={node.disabled || undefined}
      tabIndex={ctx.tabId === node.id ? 0 : -1}
      className="min-w-0 outline-none"
    >
      <div
        {...pressProps}
        onClick={() => {
          ctx.focus(node.id);
          if (!node.disabled) ctx.select(node);
        }}
        style={{ paddingInlineStart: `calc(var(--space-6) * ${level - 1})` }}
        className={cn(
          'flex min-h-(--size-touch) min-w-0 items-start rounded-md pr-3 select-none',
          'transition-colors duration-instant ease-standard',
          '[:focus-visible>&]:outline-2 [:focus-visible>&]:-outline-offset-2 [:focus-visible>&]:outline-focus',
          node.disabled
            ? 'cursor-not-allowed opacity-(--state-disabled)'
            : cn('cursor-pointer data-[pressed]:bg-surface-2', !isSelected && 'hover:bg-[color-mix(in_srgb,var(--color-surface-2)_50%,transparent)]'),
          isSelected && 'bg-accent-soft',
        )}
      >
        {/* 펼침 화살표 — 따로 Tab 자리를 갖지 않는다 (APG). 누르는 곳은 44 */}
        <span
          aria-hidden
          onClick={
            kids
              ? (e) => {
                  e.stopPropagation();
                  ctx.focus(node.id);
                  ctx.toggleExpand(node.id);
                }
              : undefined
          }
          className="grid size-(--size-touch) shrink-0 place-items-center text-text-subtle"
        >
          {kids && <Icon icon={ChevronRight} size={20} className={cn('transition-[rotate] spring-snappy', open && 'rotate-90')} />}
        </span>
        {state !== undefined && (
          // 체크 상자 모양은 Checkbox 그대로 — 안쪽은 inert 라 Tab 자리·읽기에서 빠지고, 누름은 이 칸이 받는다 (상태는 줄의 aria-checked)
          <span
            className="shrink-0"
            onClick={(e) => {
              e.stopPropagation();
              ctx.focus(node.id);
              if (!node.disabled) ctx.toggleCheck(node);
            }}
          >
            <span inert>
              <Checkbox label={null} checked={state === 'checked'} indeterminate={state === 'mixed'} />
            </span>
          </span>
        )}
        <span id={labelId} lang={node.lang} className={cn('min-w-0 flex-1 self-center py-2 text-body text-text', isSelected && 'font-semibold')}>
          {node.label}
        </span>
        {node.trailing && <span className="ml-3 flex shrink-0 items-center self-center text-caption text-text-muted">{node.trailing}</span>}
      </div>
      {kids && (
        // 높이는 grid 0fr → 1fr 로 열린다 (Accordion 과 같은 방식). 닫히면 inert — 포커스·읽기에서 빠진다
        <div inert={!open} className={cn('grid transition-[grid-template-rows] spring-gentle', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
          <ul role="group" className="min-h-0 overflow-hidden">
            {node.children!.map((c, i) => (
              <TreeRow key={c.id} node={c} level={level + 1} posinset={i + 1} setsize={node.children!.length} ctx={ctx} />
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}

/**
 * 펼쳐 보는 계층 (급 → 단원 → 장면). WAI-ARIA APG tree — Tab 자리는 하나이고 화살표로 움직인다:
 * ↑↓ 줄 이동 · → 펼치기/첫 자식 · ← 접기/부모 · Home/End · 글자를 치면 그 글자로 시작하는 줄. Enter 로 고르고, checkable 이면 Space 로 체크.
 * 펼칠 때 gentle 스프링으로 높이가 자라고 화살표가 snappy 로 돈다.
 */
export function Tree({
  nodes,
  label,
  expanded: expandedProp,
  defaultExpanded = [],
  onExpandedChange,
  selected: selectedProp,
  defaultSelected = null,
  onSelectedChange,
  checkable = false,
  checked: checkedProp,
  defaultChecked = [],
  onCheckedChange,
  className,
  onKeyDown,
  ...rest
}: TreeProps) {
  // hako-debt: 자식을 처음부터 다 받는다 — 급·단원·장면 수백 줄까지는 괜찮음. 수천 줄이거나 서버에서 나눠 받아야 하면 loadChildren + aria-busy 를 더한다
  const [expandedList, setExpanded] = useControllable(expandedProp, defaultExpanded, onExpandedChange);
  const [selected, setSelected] = useControllable<string | null>(selectedProp, defaultSelected, onSelectedChange);
  const [checkedList, setChecked] = useControllable(checkedProp, defaultChecked, onCheckedChange);
  const [focusId, setFocusId] = useState<string | null>(null);
  const els = useRef(new Map<string, HTMLLIElement>()).current;
  const typed = useRef({ text: '', at: 0 });

  const expanded = useMemo(() => new Set(expandedList), [expandedList]);
  const checked = useMemo(() => new Set(checkedList), [checkedList]);
  const visible = useMemo(() => visibleTreeItems(nodes, expanded), [nodes, expanded]);
  const isVisible = (id: string | null) => id !== null && visible.some((v) => v.node.id === id);
  // Tab 으로 들어오는 줄 — 마지막에 포커스한 줄, 없으면 고른 줄, 없으면 첫 줄
  const tabId = isVisible(focusId) ? focusId! : isVisible(selected) ? selected! : visible[0]?.node.id;

  const focus = (id: string) => {
    setFocusId(id);
    els.get(id)?.focus();
  };
  const ctx: Ctx = {
    expanded,
    selected,
    checked,
    checkable,
    tabId,
    els,
    focus,
    toggleExpand: (id) => setExpanded(expanded.has(id) ? expandedList.filter((x) => x !== id) : [...expandedList, id]),
    select: (n) => setSelected(n.id),
    toggleCheck: (n) => {
      haptic('selection');
      setChecked(toggleChecked(n, checkedList));
    },
  };

  const handleKey = (e: KeyboardEvent<HTMLUListElement>) => {
    onKeyDown?.(e);
    const item = e.target as HTMLElement;
    if (e.defaultPrevented || item.getAttribute('role') !== 'treeitem') return;
    const id = item.dataset.id!;
    const node = visible.find((v) => v.node.id === id)?.node;
    if (!node) return;
    const action = treeKeyTarget(visible, id, e.key, expanded);
    if (action) {
      e.preventDefault();
      if ('focus' in action) focus(action.focus);
      else if ('expand' in action) setExpanded([...expandedList, action.expand]);
      else setExpanded(expandedList.filter((x) => x !== action.collapse));
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (node.disabled) return;
      if (e.key === ' ' && checkable) ctx.toggleCheck(node);
      else ctx.select(node);
      return;
    }
    if ([...e.key].length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.nativeEvent.isComposing) {
      typed.current = typeaheadBuffer(typed.current, e.key, e.timeStamp);
      const j = typeaheadIndex(
        visible.map((v) => v.node.label),
        visible.findIndex((v) => v.node.id === id),
        typed.current.text,
      );
      if (j >= 0) {
        e.preventDefault();
        focus(visible[j]!.node.id);
      }
    }
  };

  return (
    <ul role="tree" aria-label={label} onKeyDown={handleKey} className={cn('min-w-0', className)} {...rest}>
      {nodes.map((n, i) => (
        <TreeRow key={n.id} node={n} level={1} posinset={i + 1} setsize={nodes.length} ctx={ctx} />
      ))}
    </ul>
  );
}
