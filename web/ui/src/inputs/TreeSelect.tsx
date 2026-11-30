'use client';
import { ChevronDown } from 'lucide-react';
import { useEffect, useId, useMemo, useState, type ReactNode } from 'react';
import { Button } from '../actions/Button.tsx';
import { Tree, toggleChecked, type TreeNode } from '../data-display/Tree.tsx';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { matchesQuery } from '../lib/normalize.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { anchoredPanelClass, useControllable, useFieldPopover } from './hooks.ts';
import { FieldFrame, FieldTrigger, TextField, type FieldStatus } from './TextField.tsx';

export type { TreeNode };

const kids = (n: TreeNode) => n.children ?? [];
const hasKids = (n: TreeNode) => kids(n).length > 0;

/** id 로 마디 찾기 (깊이 우선) */
export function findTreeNode(nodes: readonly TreeNode[], id: string): TreeNode | undefined {
  for (const n of nodes) {
    if (n.id === id) return n;
    const hit = findTreeNode(kids(n), id);
    if (hit) return hit;
  }
  return undefined;
}

/** 찾는 말로 좁힌 나무 — 이름이 맞는 마디는 아래를 통째로 남기고, 맞는 자손이 있는 마디는 그 길만 남긴다. 빈 말이면 그대로 */
export function filterTree(nodes: readonly TreeNode[], query: string): TreeNode[] {
  if (!query.trim()) return nodes as TreeNode[];
  const out: TreeNode[] = [];
  for (const n of nodes) {
    if (matchesQuery(query, [n.label])) out.push(n);
    else {
      const sub = filterTree(kids(n), query);
      if (sub.length) out.push({ ...n, children: sub });
    }
  }
  return out;
}

/** 자식이 있는 마디 id 전부 — 찾는 중에는 좁힌 나무를 다 펼쳐 보여 준다 */
export function branchIds(nodes: readonly TreeNode[]): string[] {
  return nodes.flatMap((n) => (hasKids(n) ? [n.id, ...branchIds(kids(n))] : []));
}

/** 여럿 고르기에서 마디 하나를 켜고 끈 값. 찾는 중이면 좁힌 나무(shown)에서 찾아 보이는 잎만 바꾼다 — 체크 상자 · Space 와 같게. 못 고르면 null */
export function toggleTreeSelect(shown: readonly TreeNode[], nodeId: string | null, checked: readonly string[]): string[] | null {
  const node = nodeId ? findTreeNode(shown, nodeId) : undefined;
  return node && !node.disabled ? toggleChecked(node, checked) : null;
}

/** 여럿 고른 칸에 보일 글자 — 하나면 그 이름, 여럿이면 「첫 이름 외 n개」 */
export function treeSelectSummary(labels: readonly string[], template: string): string {
  if (labels.length <= 1) return labels[0] ?? '';
  return fill(template, { first: labels[0]!, n: labels.length - 1 });
}

interface TreeSelectBase {
  label: string;
  /** 칸(버튼)의 id — 바깥 <label for> · 오류 요약 링크가 가리킨다 */
  id?: string;
  nodes: TreeNode[];
  placeholder?: string;
  help?: ReactNode;
  reserveHelp?: boolean;
  status?: FieldStatus;
  hideLabel?: boolean;
  disabled?: boolean;
  /** 겹침 위에 찾기 칸을 둔다 — 이름으로 좁히고 맞는 길을 펼친다 */
  searchable?: boolean;
  /** 처음 펼쳐 둘 마디 */
  defaultExpanded?: string[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 맞는 것이 없을 때 */
  emptyText?: string;
  /** 폼으로 보낼 이름 — 여럿이면 같은 이름으로 id 마다 하나씩 */
  name?: string;
  labelHelp?: ReactNode;
  focusVisual?: boolean;
  className?: string;
}

export interface TreeSelectSingleProps extends TreeSelectBase {
  multiple?: false;
  /** 고른 마디 id ('' 은 안 고름) */
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** 자식이 있는 마디도 고를 수 있다 (기본 false — 누르면 펼치기만) */
  selectableParents?: boolean;
}

export interface TreeSelectMultipleProps extends TreeSelectBase {
  multiple: true;
  /** 체크한 잎 id — 부모는 잎에서 계산한다 (Tree checkable 과 같다) */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (ids: string[]) => void;
  selectableParents?: never;
}

export type TreeSelectProps = TreeSelectSingleProps | TreeSelectMultipleProps;

/**
 * 나무 고르기 — 입력칸 모양 버튼을 누르면 칸 아래에 Tree 가 열린다 (급 → 단원 → 장면, 부서 → 팀).
 * 하나 고르기는 잎을 누르면 닫히고, 여럿 고르기는 체크 상자(Tree checkable)로 잎을 켜고 끈다. 키보드는 Tree 그대로(↑↓ · ←→ 펼치기 · Enter · Space).
 * Cascader 는 단계별 열을 옆으로 넘기고, 이것은 한 목록에서 펼친다 — 깊이가 들쭉날쭉하거나 여러 개를 고를 때.
 */
export function TreeSelect(props: TreeSelectProps) {
  const {
    label,
    id,
    nodes,
    placeholder: placeholderProp,
    help,
    reserveHelp,
    status = 'default',
    hideLabel,
    disabled,
    searchable,
    defaultExpanded = [],
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    emptyText,
    name,
    labelHelp,
    focusVisual,
    className,
  } = props;
  const t = useUiText();
  const auto = useId();
  const labelId = `${auto}-label`;
  const helpId = `${auto}-help`;
  const valueId = `${auto}-value`;
  const panelId = `${auto}-panel`;
  const multiple = props.multiple === true;
  // 하나 · 여럿을 한 상태로 다룬다 — 하나 고르기는 [id] 또는 []
  const [single, setSingle] = useControllable(multiple ? undefined : props.value, multiple ? '' : (props.defaultValue ?? ''), multiple ? undefined : props.onValueChange);
  const [many, setMany] = useControllable(multiple ? props.value : undefined, multiple ? (props.defaultValue ?? []) : [], multiple ? props.onValueChange : undefined);
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<string[]>(defaultExpanded);
  const { mounted, trigger, panel, placement, close, panelProps } = useFieldPopover(open, setOpen, 360);

  const shown = useMemo(() => filterTree(nodes, query), [nodes, query]);
  const chosen = multiple ? many : single ? [single] : [];
  const labels = chosen.map((c) => findTreeNode(nodes, c)?.label).filter((l): l is string => !!l);
  const text = multiple ? treeSelectSummary(labels, t.treeSelectSummary) : (labels[0] ?? '');

  // 하나 고르기: 고른 마디까지 펼쳐 두어 열면 바로 보이게. 지난번에 찾았으면 찾느라 펼친 마디는 처음 펼침으로 되돌린다
  useEffect(() => {
    if (!open) return;
    const searched = query.trim() !== '';
    setQuery('');
    const path = (list: readonly TreeNode[], target: string, trail: string[]): string[] | null => {
      for (const n of list) {
        if (n.id === target) return trail;
        const hit = path(kids(n), target, [...trail, n.id]);
        if (hit) return hit;
      }
      return null;
    };
    const opened = chosen.flatMap((c) => path(nodes, c, []) ?? []);
    if (opened.length || searched) setExpanded((e) => [...new Set([...(searched ? defaultExpanded : e), ...opened])]);
    // 열 때 포커스는 찾기 칸, 없으면 나무의 Tab 자리로
    requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>(searchable ? 'input' : '[role=treeitem][tabindex="0"]')?.focus({ preventScroll: true }));
    // 열릴 때만
  }, [open]);

  const pickSingle = (nodeId: string | null) => {
    if (!nodeId) return;
    const node = findTreeNode(nodes, nodeId);
    if (!node || node.disabled) return;
    if (hasKids(node) && !props.selectableParents) {
      setExpanded((e) => (e.includes(node.id) ? e.filter((x) => x !== node.id) : [...e, node.id]));
      return;
    }
    if (node.id !== single) haptic('selection');
    setSingle(node.id);
    close();
  };
  const toggleMany = (nodeId: string | null) => {
    const next = toggleTreeSelect(shown, nodeId, many);
    if (!next) return;
    haptic('selection');
    setMany(next);
  };

  return (
    <FieldFrame label={label} hideLabel={hideLabel} labelId={labelId} helpId={helpId} help={help} reserveHelp={reserveHelp} status={status} disabled={disabled} labelHelp={labelHelp} className={className}>
      <FieldTrigger
        ref={trigger}
        id={id}
        open={open}
        panelId={panelId}
        labelId={labelId}
        valueId={valueId}
        helpId={helpId}
        status={status}
        disabled={disabled}
        focusVisual={focusVisual}
        empty={!text}
        icon={ChevronDown}
        flipIcon
        onClick={() => (open ? close() : setOpen(true))}
        onOpen={() => setOpen(true)}
      >
        {text || placeholderProp || t.select}
      </FieldTrigger>
      {name && chosen.map((c) => <input key={c} type="hidden" name={name} value={c} />)}
      {mounted && (
        <div
          {...panelProps}
          id={panelId}
          role="dialog"
          aria-labelledby={labelId}
          className={cn(anchoredPanelClass(open, placement), 'flex flex-col overflow-hidden rounded-lg')}
          onKeyDown={(e) => {
            // 찾기 칸에서 ↓ 는 나무로 · 나무에서 Esc 는 useDismiss 가 닫는다
            if (e.key === 'ArrowDown' && (e.target as HTMLElement).tagName === 'INPUT') {
              e.preventDefault();
              panel.current?.querySelector<HTMLElement>('[role=treeitem][tabindex="0"]')?.focus();
            }
          }}
        >
          {searchable && (
            <div className="shrink-0 px-3 pt-3">
              <TextField
                variant="search"
                label={fill(t.treeSelectSearch, { label })}
                value={query}
                reserveHelp={false}
                onValueChange={(q) => {
                  setQuery(q);
                  if (q.trim()) setExpanded(branchIds(filterTree(nodes, q)));
                }}
              />
            </div>
          )}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
            {shown.length ? (
              <Tree
                nodes={shown}
                label={label}
                expanded={expanded}
                onExpandedChange={setExpanded}
                selected={multiple ? null : single || null}
                onSelectedChange={multiple ? toggleMany : pickSingle}
                checkable={multiple}
                checked={multiple ? many : undefined}
                onCheckedChange={multiple ? setMany : undefined}
              />
            ) : (
              <p className="flex h-(--size-touch) items-center px-3 text-label font-normal text-text-muted">{emptyText ?? t.noMatch}</p>
            )}
          </div>
          {multiple && (
            <div className="flex shrink-0 items-center justify-between gap-2 border-t border-border px-3 py-2">
              <Button variant="ghost" size="sm" disabled={!many.length} onClick={() => setMany([])}>
                {t.treeSelectClear}
              </Button>
              <Button size="sm" onClick={() => close()}>
                {t.close}
              </Button>
            </div>
          )}
        </div>
      )}
    </FieldFrame>
  );
}
