'use client';
import { ChevronRight } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { CopyButton } from '../actions/CopyButton.tsx';
import { Icon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { typeaheadBuffer } from '../lib/typeahead.ts';
import { fill } from '../lib/uiText.ts';
import { usePress } from '../lib/usePress.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { treeKeyTarget, typeaheadIndex, type TreeNode, type VisibleTreeItem } from './Tree.tsx';

export type JsonSegment = string | number;
export type JsonKind = 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null' | 'other';

export interface JsonRow {
  /** 경로 글자 ($.scenes[0].title) — 줄의 id 이기도 하다 */
  id: string;
  segments: JsonSegment[];
  /** 부모 안에서의 이름 · 자리 (맨 위 줄은 없음) */
  name?: JsonSegment;
  value: unknown;
  kind: JsonKind;
  /** 묶음(객체 · 배열)의 칸 수 */
  size: number;
  level: number;
  posinset: number;
  setsize: number;
  parentId: string | null;
  /** 「더 보기」 줄이면 아직 안 보인 칸 수 · 누른 뒤 포커스를 옮길 첫 칸의 id */
  more?: number;
  next?: string;
}

const IDENT = /^[A-Za-z_$][\w$]*$/;

/** 경로 글자 — 이름이 식별자면 .name, 아니면 ["이름"], 배열 자리는 [0] */
export function jsonPath(segments: readonly JsonSegment[]): string {
  return segments.reduce<string>((p, s) => (typeof s === 'number' ? `${p}[${s}]` : IDENT.test(s) ? `${p}.${s}` : `${p}[${JSON.stringify(s)}]`), '$');
}

export function jsonKind(v: unknown): JsonKind {
  if (v === null) return 'null';
  if (Array.isArray(v)) return 'array';
  const t = typeof v;
  if (t === 'object') return 'object';
  if (t === 'string' || t === 'number' || t === 'boolean') return t;
  return 'other';
}

const entriesOf = (v: unknown): [JsonSegment, unknown][] => (Array.isArray(v) ? v.map((x, i) => [i, x]) : Object.entries(v as Record<string, unknown>));
const sizeOf = (v: unknown, kind: JsonKind) => (kind === 'array' ? (v as unknown[]).length : kind === 'object' ? Object.keys(v as object).length : 0);
const isBranch = (r: JsonRow) => (r.kind === 'object' || r.kind === 'array') && r.size > 0 && r.more === undefined;

/**
 * 펼친 것만 위에서 아래 차례로 — 화면에 그릴 줄. 묶음마다 처음 pageSize 칸(「더 보기」를 누르면 shown 만큼)만 그리고
 * 나머지는 「더 보기」 줄 하나로 둔다. 큰 배열을 다 그리지 않는다
 */
export function jsonRows(value: unknown, expanded: ReadonlySet<string>, shown: ReadonlyMap<string, number> = new Map(), pageSize = 100): JsonRow[] {
  const out: JsonRow[] = [];
  const walk = (v: unknown, segments: JsonSegment[], level: number, posinset: number, setsize: number, parentId: string | null) => {
    const kind = jsonKind(v);
    const id = jsonPath(segments);
    const size = sizeOf(v, kind);
    out.push({ id, segments, name: segments.at(-1), value: v, kind, size, level, posinset, setsize, parentId });
    if (size === 0 || !expanded.has(id)) return;
    const all = entriesOf(v);
    const limit = Math.min(all.length, shown.get(id) ?? pageSize);
    const set = limit < all.length ? limit + 1 : all.length;
    all.slice(0, limit).forEach(([k, x], i) => walk(x, [...segments, k], level + 1, i + 1, set, id));
    if (limit < all.length) out.push({ id: `${id}#more`, segments, value: undefined, kind: 'other', size: 0, level: level + 1, posinset: set, setsize: set, parentId: id, more: all.length - limit, next: jsonPath([...segments, all[limit]![0]]) });
  };
  walk(value, [], 1, 1, 1, null);
  return out;
}

/** 처음 펼칠 묶음 — 깊이 depth 보다 얕은 묶음 (0 이면 모두 닫음). 묶음마다 처음 pageSize 칸만 본다 */
export function expandedToDepth(value: unknown, depth: number, pageSize = 100): Set<string> {
  const out = new Set<string>();
  const walk = (v: unknown, segments: JsonSegment[], level: number) => {
    const kind = jsonKind(v);
    if ((kind !== 'object' && kind !== 'array') || level > depth) return;
    out.add(jsonPath(segments));
    entriesOf(v)
      .slice(0, pageSize)
      .forEach(([k, x]) => walk(x, [...segments, k], level + 1));
  };
  walk(value, [], 1);
  return out;
}

/** 복사할 글 — 글자는 따옴표 없이 그대로, 묶음은 들여 쓴 JSON */
export function jsonCopyText(v: unknown): string {
  const kind = jsonKind(v);
  if (kind === 'string') return v as string;
  if (kind === 'object' || kind === 'array') {
    try {
      return JSON.stringify(v, null, 2);
    } catch {
      return String(v);
    }
  }
  return String(v);
}

const valueTone: Record<JsonKind, string> = {
  string: 'text-success',
  number: 'text-accent-strong',
  boolean: 'text-warning',
  null: 'text-text-subtle',
  object: 'text-text-muted',
  array: 'text-text-muted',
  other: 'text-text-subtle',
};

export interface JsonViewerProps {
  /** JSON 으로 나타낼 수 있는 값 (JSON.parse 결과 등) */
  value: unknown;
  /** 읽어 주는 이름 (「장면 원본」) */
  label: string;
  /** 처음 펼칠 깊이 (기본 1 = 맨 위 묶음만 펼침, 0 = 모두 닫음) */
  expandDepth?: number;
  /** 묶음마다 처음 보일 칸 수 — 넘으면 「N개 더 보기」 (기본 100) */
  pageSize?: number;
  /** 위 줄에 지금 줄의 경로와 경로 복사 · 값 복사 버튼 (기본 true) */
  copyable?: boolean;
  className?: string;
}

/**
 * 접고 펼치는 JSON 나무 — 값의 종류마다 색이 다르고, 모든 글은 글자로만 그린다(HTML 로 해석하지 않음).
 * 키보드는 WAI-ARIA tree(Tree 와 같은 이동). 복사 버튼은 줄 안이 아니라 위 줄에 하나씩 — 줄 하나가 Tab 한 자리다
 */
export function JsonViewer({ value, label, expandDepth = 1, pageSize = 100, copyable = true, className }: JsonViewerProps) {
  const t = useUiText();
  const [expanded, setExpanded] = useState(() => expandedToDepth(value, expandDepth, pageSize));
  const [shown, setShown] = useState<Map<string, number>>(() => new Map());
  const [focusId, setFocusId] = useState<string>('$');
  const els = useRef(new Map<string, HTMLDivElement>());
  const typed = useRef({ text: '', at: 0 });
  const rows = useMemo(() => jsonRows(value, expanded, shown, pageSize), [value, expanded, shown, pageSize]);
  const tabId = rows.some((r) => r.id === focusId) ? focusId : (rows[0]?.id ?? '$');
  const current = rows.find((r) => r.id === tabId);

  // Tree 의 키보드 규칙을 그대로 쓴다 — 묶음 줄만 자식이 있는 것으로 보이게 옮겨 담는다
  const items: VisibleTreeItem[] = rows.map((r) => ({
    node: { id: r.id, label: r.name === undefined ? '' : String(r.name), children: isBranch(r) ? PLACEHOLDER : undefined },
    level: r.level,
    posinset: r.posinset,
    setsize: r.setsize,
    parentId: r.parentId,
  }));

  const focus = (id: string) => {
    setFocusId(id);
    els.current.get(id)?.focus({ preventScroll: false });
  };
  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  // 「더 보기」 줄은 눌린 뒤 사라지므로 포커스를 새로 보인 첫 칸으로 옮긴다
  const pending = useRef<string | null>(null);
  useEffect(() => {
    if (pending.current && els.current.has(pending.current)) {
      focus(pending.current);
      pending.current = null;
    }
  }, [rows]);
  const showMore = (r: JsonRow) => {
    const parent = r.parentId!;
    if (r.next) {
      pending.current = r.next;
      setFocusId(r.next);
    }
    setShown((prev) => new Map(prev).set(parent, (prev.get(parent) ?? pageSize) + pageSize));
  };
  const activate = (r: JsonRow) => {
    if (r.more !== undefined) showMore(r);
    else if (isBranch(r)) toggle(r.id);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const r = current;
    if (!r) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      activate(r);
      return;
    }
    if (e.key.length === 1 && /\S/.test(e.key) && !e.altKey && !e.ctrlKey && !e.metaKey) {
      typed.current = typeaheadBuffer(typed.current, e.key, e.timeStamp);
      const j = typeaheadIndex(
        items.map((v) => v.node.label),
        rows.indexOf(r),
        typed.current.text,
      );
      if (j >= 0) focus(rows[j]!.id);
      return;
    }
    const action = treeKeyTarget(items, r.id, e.key, expanded);
    if (!action && !['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    if (!action) return;
    if ('focus' in action) focus(action.focus);
    else toggle('expand' in action ? action.expand : action.collapse);
  };

  return (
    <div className={cn('min-w-0 rounded-md bg-surface ring-1 ring-border', className)}>
      {copyable && current && (
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 border-b border-border py-1 pr-1 pl-3">
          <code className="min-w-0 flex-1 truncate font-mono text-caption text-text-muted">{current.more === undefined ? current.id : jsonPath(current.segments)}</code>
          <span className="flex shrink-0 gap-1">
            <CopyButton appearance="button" variant="ghost" size="sm" label={t.jsonCopyPath} text={() => (current.more === undefined ? current.id : jsonPath(current.segments))} />
            <CopyButton appearance="button" variant="ghost" size="sm" label={t.jsonCopyValue} text={() => jsonCopyText(current.value)} disabled={current.more !== undefined} />
          </span>
        </div>
      )}
      <div role="tree" aria-label={label} onKeyDown={onKey} className="min-w-0 overflow-x-auto p-1 font-mono text-label">
        {rows.map((r) => (
          <JsonLine
            key={r.id}
            row={r}
            open={expanded.has(r.id)}
            tabbable={r.id === tabId}
            refCb={(el) => {
              if (el) els.current.set(r.id, el);
              else els.current.delete(r.id);
            }}
            onPress={() => {
              setFocusId(r.id);
              activate(r);
            }}
            countText={fill(t.jsonCount, { n: r.size })}
            moreText={r.more !== undefined ? fill(t.jsonMore, { n: Math.min(r.more, pageSize) }) : ''}
          />
        ))}
      </div>
    </div>
  );
}

const PLACEHOLDER: TreeNode[] = [{ id: '', label: '' }];

function JsonLine({ row: r, open, tabbable, refCb, onPress, countText, moreText }: { row: JsonRow; open: boolean; tabbable: boolean; refCb: (el: HTMLDivElement | null) => void; onPress: () => void; countText: string; moreText: string }) {
  const { pressProps } = usePress<HTMLDivElement>();
  const branch = isBranch(r);
  const pressable = branch || r.more !== undefined;
  return (
    <div
      ref={refCb}
      role="treeitem"
      aria-level={r.level}
      aria-setsize={r.setsize}
      aria-posinset={r.posinset}
      aria-expanded={branch ? open : undefined}
      tabIndex={tabbable ? 0 : -1}
      {...pressProps}
      onClick={onPress}
      style={{ paddingInlineStart: `calc(var(--space-5) * ${r.level - 1})` }}
      className={cn(
        'flex min-h-(--size-touch) min-w-max items-center rounded-sm pr-3 whitespace-pre select-text',
        'transition-colors duration-instant ease-standard focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
        pressable && 'cursor-pointer data-[pressed]:bg-surface-2',
      )}
    >
      <span aria-hidden className="grid size-(--size-touch) shrink-0 place-items-center text-text-subtle">
        {branch && <Icon icon={ChevronRight} size={16} className={cn('transition-[rotate] spring-snappy', open && 'rotate-90')} />}
      </span>
      {r.more !== undefined ? (
        <span className="font-sans text-caption font-semibold text-accent-strong">{moreText}</span>
      ) : (
        <>
          {r.name !== undefined && (
            <>
              <span className={typeof r.name === 'number' ? 'text-text-subtle' : 'text-text'}>{typeof r.name === 'number' ? r.name : JSON.stringify(r.name)}</span>
              <span className="text-text-muted">: </span>
            </>
          )}
          <JsonValueText row={r} countText={countText} />
        </>
      )}
    </div>
  );
}

function JsonValueText({ row: r, countText }: { row: JsonRow; countText: string }) {
  if (r.kind === 'object' || r.kind === 'array') {
    return (
      <span className="text-text-muted">
        {r.kind === 'array' ? '[ ]' : '{ }'}
        <span className="ml-2 font-sans text-caption text-text-subtle">{countText}</span>
      </span>
    );
  }
  const text = r.kind === 'string' ? JSON.stringify(r.value) : String(r.value);
  // 글은 React 의 글자로만 넣는다 — 값 안의 HTML · 스크립트는 그대로 글자로 보인다
  return <span className={valueTone[r.kind]}>{text}</span>;
}
