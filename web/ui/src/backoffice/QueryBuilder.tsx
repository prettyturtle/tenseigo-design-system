'use client';
import { Plus, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { Button } from '../actions/Button.tsx';
import { IconButton } from '../actions/IconButton.tsx';
import { DatePicker } from '../inputs/DatePicker.tsx';
import { useControllable } from '../inputs/hooks.ts';
import { SegmentedControl } from '../inputs/SegmentedControl.tsx';
import { Select, type SelectOption } from '../inputs/Select.tsx';
import { TextField } from '../inputs/TextField.tsx';
import { cn } from '../lib/cn.ts';
import { formatNumber } from '../lib/format.ts';
import { fillJosa } from '../lib/josa.ts';
import { fill, type UiText } from '../lib/uiText.ts';
import { useUiLocaleTag, useUiText } from '../theme/UiTextProvider.tsx';

export type QueryFieldType = 'text' | 'number' | 'date' | 'enum' | 'boolean';

export type QueryOperator = 'equals' | 'notEquals' | 'contains' | 'notContains' | 'startsWith' | 'gt' | 'gte' | 'lt' | 'lte' | 'onOrAfter' | 'onOrBefore' | 'isEmpty' | 'isNotEmpty';

export interface QueryField {
  key: string;
  /** 항목 이름 — 목록과 요약 문장에 쓴다 (「상태」 「만든 날」) */
  label: string;
  type: QueryFieldType;
  /** enum 의 고를 값 */
  options?: SelectOption[];
  /** boolean 의 두 값 이름 (기본 「예」 · 「아니요」) — 「공개」 · 「비공개」처럼 */
  booleanLabels?: [string, string];
}

/** 조건 한 줄 — value 는 text · enum: 글자, number: 수, date: YYYY-MM-DD, boolean: true · false. 비어 있음 · 비어 있지 않음은 값이 없다 */
export interface QueryRule {
  kind: 'rule';
  id: string;
  field: string;
  op: QueryOperator;
  value?: string | number | boolean;
}

export interface QueryGroup {
  kind: 'group';
  id: string;
  combinator: 'and' | 'or';
  children: QueryNode[];
}

export type QueryNode = QueryRule | QueryGroup;

const OPS: Record<QueryFieldType, QueryOperator[]> = {
  text: ['contains', 'notContains', 'equals', 'notEquals', 'startsWith', 'isEmpty', 'isNotEmpty'],
  number: ['equals', 'notEquals', 'gt', 'gte', 'lt', 'lte', 'isEmpty', 'isNotEmpty'],
  date: ['equals', 'onOrAfter', 'onOrBefore', 'isEmpty', 'isNotEmpty'],
  enum: ['equals', 'notEquals', 'isEmpty', 'isNotEmpty'],
  boolean: ['equals'],
};

/** 그 종류의 항목에 쓸 수 있는 비교 방법 (첫 것이 기본) */
export const queryOperators = (type: QueryFieldType): readonly QueryOperator[] => OPS[type];

const VALUELESS = new Set<QueryOperator>(['isEmpty', 'isNotEmpty']);
export const needsValue = (op: QueryOperator) => !VALUELESS.has(op);

/** 요약 문장에서 조건 끝말의 꼴 — 사전 qbEnds 의 묶음 이름. 한국어는 뒤 조건과 이을 때 끝말이 바뀐다(이고 · 아니고 · 있고) */
export type QueryEnd = 'noun' | 'not' | 'exist' | 'none' | 'do' | 'neg';
const END: Record<QueryOperator, QueryEnd> = {
  equals: 'noun',
  notEquals: 'not',
  contains: 'exist',
  notContains: 'none',
  startsWith: 'do',
  gt: 'noun',
  gte: 'noun',
  lt: 'noun',
  lte: 'noun',
  onOrAfter: 'noun',
  onOrBefore: 'noun',
  isEmpty: 'exist',
  isNotEmpty: 'neg',
};

/* ── 나무 다루기 (순수 함수 — 서버 · 테스트에서도 같다) ── */

export const emptyQuery = (id = 'q0'): QueryGroup => ({ kind: 'group', id, combinator: 'and', children: [] });

function* walk(node: QueryNode): Generator<QueryNode> {
  yield node;
  if (node.kind === 'group') for (const c of node.children) yield* walk(c);
}

/** 나무 안에서 쓰지 않은 다음 id — q 뒤 가장 큰 수 + 1. 난수 · 시각을 쓰지 않아 서버와 브라우저가 같은 id 를 만든다 */
export function nextQueryId(tree: QueryGroup): string {
  let max = -1;
  for (const n of walk(tree)) {
    const m = /^q(\d+)$/.exec(n.id);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `q${max + 1}`;
}

/** 묶음의 깊이 — 맨 위 묶음이 1. 없으면 0 */
export function queryDepth(tree: QueryGroup, id: string, depth = 1): number {
  if (tree.id === id) return depth;
  for (const c of tree.children) if (c.kind === 'group') {
    const d = queryDepth(c, id, depth + 1);
    if (d) return d;
  }
  return 0;
}

const mapGroup = (g: QueryGroup, id: string, fn: (g: QueryGroup) => QueryGroup): QueryGroup =>
  g.id === id ? fn(g) : { ...g, children: g.children.map((c) => (c.kind === 'group' ? mapGroup(c, id, fn) : c)) };

function newRule(id: string, fields: readonly QueryField[]): QueryRule {
  const f = fields[0];
  const type = f?.type ?? 'text';
  return { kind: 'rule', id, field: f?.key ?? '', op: OPS[type][0]!, ...(type === 'boolean' ? { value: true } : {}) };
}

/** groupId 묶음 끝에 조건 한 줄 (첫 항목 · 그 항목의 첫 비교 방법) */
export function addQueryRule(tree: QueryGroup, groupId: string, fields: readonly QueryField[]): QueryGroup {
  const rule = newRule(nextQueryId(tree), fields);
  return mapGroup(tree, groupId, (g) => ({ ...g, children: [...g.children, rule] }));
}

/** groupId 묶음 끝에 조건 한 줄이 든 하위 묶음. 깊이가 maxDepth 를 넘으면 그대로 돌려준다 */
export function addQueryGroup(tree: QueryGroup, groupId: string, fields: readonly QueryField[], maxDepth = 2): QueryGroup {
  const depth = queryDepth(tree, groupId);
  if (!depth || depth >= maxDepth) return tree;
  const id = nextQueryId(tree);
  const group: QueryGroup = { kind: 'group', id, combinator: 'and', children: [newRule(`q${Number(id.slice(1)) + 1}`, fields)] };
  return mapGroup(tree, groupId, (g) => ({ ...g, children: [...g.children, group] }));
}

/** 조건 · 묶음을 뺀다. 그 때문에 빈 하위 묶음이 남으면 그 묶음도 뺀다 (맨 위 묶음은 남긴다) */
export function removeQueryNode(tree: QueryGroup, id: string): QueryGroup {
  const prune = (g: QueryGroup): QueryGroup => ({
    ...g,
    children: g.children.flatMap((c): QueryNode[] => {
      if (c.id === id) return [];
      if (c.kind === 'rule') return [c];
      const next = prune(c);
      return next.children.length || !c.children.length ? [next] : [];
    }),
  });
  return prune(tree);
}

export function setQueryCombinator(tree: QueryGroup, groupId: string, combinator: QueryGroup['combinator']): QueryGroup {
  return mapGroup(tree, groupId, (g) => ({ ...g, combinator }));
}

/**
 * 조건 한 줄 고치기. 항목을 바꾸면 종류가 달라질 수 있으니 비교 방법은 그 종류의 첫 것으로, 값은 비운다(boolean 은 true).
 * 비교 방법만 바꾸면 값은 두되, 값이 없는 비교 방법(비어 있음)이면 값을 지운다.
 */
export function updateQueryRule(tree: QueryGroup, id: string, patch: Partial<Pick<QueryRule, 'field' | 'op' | 'value'>>, fields: readonly QueryField[]): QueryGroup {
  const fix = (r: QueryRule): QueryRule => {
    let next: QueryRule = { ...r, ...patch };
    if (patch.field !== undefined && patch.field !== r.field) {
      const type = fields.find((f) => f.key === patch.field)?.type ?? 'text';
      next = { kind: 'rule', id: r.id, field: patch.field, op: OPS[type][0]!, ...(type === 'boolean' ? { value: true } : {}) };
    }
    if (!needsValue(next.op)) {
      const { value: _drop, ...rest } = next;
      next = rest;
    }
    return next;
  };
  const visit = (g: QueryGroup): QueryGroup => ({ ...g, children: g.children.map((c) => (c.kind === 'group' ? visit(c) : c.id === id ? fix(c) : c)) });
  return visit(tree);
}

/** 값까지 다 채운 조건인가 — 요약 · 서버로 보낼 때 덜 채운 줄을 거른다 */
export function isQueryRuleComplete(rule: QueryRule, fields: readonly QueryField[]): boolean {
  const f = fields.find((x) => x.key === rule.field);
  if (!f || !OPS[f.type].includes(rule.op)) return false;
  if (!needsValue(rule.op)) return true;
  const v = rule.value;
  if (f.type === 'number') return typeof v === 'number' && Number.isFinite(v);
  if (f.type === 'boolean') return typeof v === 'boolean';
  return typeof v === 'string' && v.trim() !== '';
}

/* ── 요약 문장 ── */

function valueText(rule: QueryRule, field: QueryField, t: UiText, locale: string): string {
  const v = rule.value;
  switch (field.type) {
    case 'number':
      return formatNumber(v as number, { locale });
    case 'date': {
      const [y, m, d] = String(v).split('-').map(Number);
      return fill(t.dateYmd, { y: y!, m: m!, d: d! });
    }
    case 'enum':
      return field.options?.find((o) => o.value === v)?.label ?? String(v);
    case 'boolean':
      return (v ? field.booleanLabels?.[0] : field.booleanLabels?.[1]) ?? (v ? t.qbTrue : t.qbFalse);
    default:
      return fill(t.qbQuote, { v: String(v) });
  }
}

/**
 * 조건 나무를 한 문장으로 — 「상태가 배포됨이고 만든 날이 2026년 11월 1일 이후」. 덜 채운 조건은 빼고, 하위 묶음은 괄호로 감싼다.
 * 남는 조건이 없으면 빈 글자 — 부르는 쪽이 「조건이 없어요」를 보인다. 언어 · 숫자 꼴은 locale 로 정한다(서버와 같은 글자).
 */
export function summarizeQuery(tree: QueryGroup, fields: readonly QueryField[], t: UiText, locale: string): string {
  const clause = (node: QueryNode): { text: string; end: QueryEnd } | null => {
    if (node.kind === 'group') {
      const inner = join(node);
      return inner ? { text: `${fill(t.qbGroupWrap, { inner })}\u0000`, end: 'noun' } : null;
    }
    const f = fields.find((x) => x.key === node.field);
    if (!f || !isQueryRuleComplete(node, fields)) return null;
    return { text: fillJosa(t.qbSay[node.op], { f: f.label, v: needsValue(node.op) ? valueText(node, f, t, locale) : '', end: '\u0000' }), end: END[node.op] };
  };
  const join = (g: QueryGroup): string => {
    const parts = g.children.map(clause).filter((x): x is { text: string; end: QueryEnd } => !!x);
    // 끝말 자리({end})는 뒤에 이을 조건이 있으면 이음꼴, 마지막이면 끝꼴
    return parts.map((p, i) => p.text.replace('\u0000', t.qbEnds[p.end][i === parts.length - 1 ? 2 : g.combinator === 'and' ? 0 : 1])).join('');
  };
  return join(tree);
}

/* ── 화면 ── */

export interface QueryBuilderProps {
  /** 조건 묶음 전체의 읽어 주는 이름 (「장면 필터」) */
  label: string;
  fields: QueryField[];
  /** 조건 나무 — 주면 제어 */
  value?: QueryGroup;
  defaultValue?: QueryGroup;
  onChange?: (tree: QueryGroup) => void;
  /** 묶음을 몇 겹까지 (맨 위 묶음이 1, 기본 2) */
  maxDepth?: number;
  /** 아래에 요약 문장 미리보기 (기본 true). 끄더라도 읽어 주는 설명으로는 남는다 */
  preview?: boolean;
  className?: string;
}

/** 수 값 칸의 글자 → 수. 전각 숫자 · 쉼표 · 빈칸은 걸러 읽고, 수가 아니면 undefined */
export function parseQueryNumber(text: string): number | undefined {
  const s = text.normalize('NFKC').replace(/[,\s]/g, '');
  // 10진수 모양만 — Number() 는 0x10 · 0b11 · 0o7 · Infinity 도 읽는다
  return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s) && Number.isFinite(Number(s)) ? Number(s) : undefined;
}

/** 수 값 칸에 보일 글자 — 치는 중 글자(「1.」 「-」)가 지금 값과 맞으면 그대로, 밖에서 값이 바뀌었으면(불러오기 · 초기화) 그 값 */
export function queryNumberText(draft: string, value: unknown): string {
  if (parseQueryNumber(draft) === value) return draft;
  return typeof value === 'number' ? String(value) : '';
}

/** 수 값 칸을 오류로 보일까 — 치는 중(typing, 칸에 포커스)에는 부호 · 소수점만(「-」 「+」 「.」 「-.」)도 아직 오류가 아니다 */
export function queryNumberInvalid(text: string, typing = false): boolean {
  const s = text.normalize('NFKC').replace(/[,\s]/g, '');
  return s !== '' && !(typing && /^[-+]?\.?$/.test(s)) && parseQueryNumber(s) === undefined;
}

function QueryNumberField({ label, value, onValue }: { label: string; value: unknown; onValue: (v: number | undefined) => void }) {
  const [draft, setDraft] = useState(() => queryNumberText('', value));
  const [typing, setTyping] = useState(false);
  const text = queryNumberText(draft, value);
  // 수로 읽히지 않는 글자는 조건에서 빠진다 — 말없이 빠지지 않게 칸을 오류로
  const invalid = queryNumberInvalid(text, typing);
  return (
    // 칸을 떠났는지만 듣는다 — contents 라 배치는 그대로
    <div className="contents" onFocus={() => setTyping(true)} onBlur={() => setTyping(false)}>
    <TextField
      label={label}
      hideLabel
      reserveHelp={false}
      inputMode="decimal"
      status={invalid ? 'error' : 'default'}
      value={text}
      onValueChange={(v) => {
        setDraft(v);
        onValue(parseQueryNumber(v));
      }}
    />
    </div>
  );
}

/**
 * 조건 만들기 — 항목 · 비교 방법 · 값 한 줄씩, 「모두 만족」 · 「하나라도 만족」으로 묶고, 묶음 안에 묶음을 (maxDepth 까지) 둔다.
 * 결과는 JSON 나무(onChange)이고, 아래 미리보기는 같은 나무를 한 문장으로 읽는다. 키보드는 각 입력 부품 그대로 Tab 으로 옮긴다.
 */
export function QueryBuilder({ label, fields, value: valueProp, defaultValue, onChange, maxDepth = 2, preview = true, className }: QueryBuilderProps) {
  const t = useUiText();
  const locale = useUiLocaleTag();
  const auto = useId();
  const [tree, setTree] = useControllable(valueProp, defaultValue ?? emptyQuery(), onChange);
  const root = useRef<HTMLDivElement>(null);
  // 더하거나 뺀 뒤 포커스를 둘 곳 — 새 줄의 항목 칸, 뺀 뒤에는 그 묶음의 「조건 추가」
  const focusNext = useRef<string | null>(null);
  useEffect(() => {
    const sel = focusNext.current;
    if (!sel) return;
    focusNext.current = null;
    root.current?.querySelector<HTMLElement>(sel)?.focus();
  });

  const summary = summarizeQuery(tree, fields, t, locale);
  const summaryId = `${auto}-summary`;

  const addRule = (groupId: string) => {
    focusNext.current = `[data-node="${nextQueryId(tree)}"] button`;
    setTree(addQueryRule(tree, groupId, fields));
  };
  const addGroup = (groupId: string) => {
    const id = nextQueryId(tree);
    focusNext.current = `[data-node="q${Number(id.slice(1)) + 1}"] button`;
    setTree(addQueryGroup(tree, groupId, fields, maxDepth));
  };
  const remove = (id: string, parentId: string) => {
    const next = removeQueryNode(tree, id);
    // 빈 하위 묶음까지 사라졌으면 맨 위 묶음의 「조건 추가」로
    const alive = queryDepth(next, parentId) ? parentId : next.id;
    focusNext.current = `[data-add="${alive}"]`;
    setTree(next);
  };

  const renderRule = (r: QueryRule, n: number, parentId: string) => {
    const f = fields.find((x) => x.key === r.field);
    const type = f?.type ?? 'text';
    const update = (patch: Partial<Pick<QueryRule, 'field' | 'op' | 'value'>>) => setTree(updateQueryRule(tree, r.id, patch, fields));
    const valueEditor = !needsValue(r.op) ? (
      <span aria-hidden />
    ) : type === 'enum' ? (
      <Select label={t.qbValue} hideLabel reserveHelp={false} options={f?.options ?? []} value={typeof r.value === 'string' ? r.value : ''} onValueChange={(v) => update({ value: v })} />
    ) : type === 'date' ? (
      <DatePicker label={t.qbValue} hideLabel reserveHelp={false} value={typeof r.value === 'string' ? r.value : ''} onValueChange={(v) => update({ value: v })} />
    ) : type === 'boolean' ? (
      <SegmentedControl
        label={t.qbValue}
        block
        options={[
          { value: 'true', label: f?.booleanLabels?.[0] ?? t.qbTrue },
          { value: 'false', label: f?.booleanLabels?.[1] ?? t.qbFalse },
        ]}
        value={r.value === false ? 'false' : 'true'}
        onValueChange={(v) => update({ value: v === 'true' })}
      />
    ) : type === 'number' ? (
      <QueryNumberField label={t.qbValue} value={r.value} onValue={(v) => update({ value: v })} />
    ) : (
      <TextField label={t.qbValue} hideLabel reserveHelp={false} value={typeof r.value === 'string' ? r.value : ''} onValueChange={(v) => update({ value: v })} />
    );
    const name = fill(t.qbRuleOf, { n });
    return (
      <div key={r.id} role="group" aria-label={name} data-node={r.id} className="grid items-center gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.5fr)_auto]">
        <Select label={t.qbField} hideLabel reserveHelp={false} options={fields.map((x) => ({ value: x.key, label: x.label }))} value={r.field} onValueChange={(v) => update({ field: v })} />
        <Select
          label={t.qbOperator}
          hideLabel
          reserveHelp={false}
          options={OPS[type].map((op) => ({ value: op, label: t.qbOps[op] }))}
          value={r.op}
          onValueChange={(v) => update({ op: v as QueryOperator })}
        />
        {valueEditor}
        <IconButton label={fill(t.qbRemoveRule, { n })} icon={X} variant="ghost" onClick={() => remove(r.id, parentId)} />
      </div>
    );
  };

  const renderGroup = (g: QueryGroup, depth: number, n: number, parentId: string | null) => {
    const nested = depth > 1;
    return (
      <div
        key={g.id}
        role="group"
        aria-label={nested ? fill(t.qbGroupOf, { n }) : label}
        aria-describedby={nested ? undefined : summaryId}
        data-node={g.id}
        className={cn('flex flex-col gap-3', nested && 'rounded-md bg-bg p-3 shadow-[inset_0_0_0_1px_var(--color-border)]')}
      >
        <div className="flex items-center justify-between gap-2">
          <SegmentedControl
            label={t.qbCombinator}
            options={[
              { value: 'and', label: t.qbAll },
              { value: 'or', label: t.qbAny },
            ]}
            value={g.combinator}
            onValueChange={(v) => setTree(setQueryCombinator(tree, g.id, v as QueryGroup['combinator']))}
          />
          {nested && parentId && <IconButton label={fill(t.qbRemoveGroup, { n })} icon={X} variant="ghost" onClick={() => remove(g.id, parentId)} />}
        </div>
        {g.children.map((c, i) => (c.kind === 'group' ? renderGroup(c, depth + 1, i + 1, g.id) : renderRule(c, i + 1, g.id)))}
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="ghost" leadingIcon={Plus} data-add={g.id} onClick={() => addRule(g.id)}>
            {t.qbAddRule}
          </Button>
          {depth < maxDepth && (
            <Button size="sm" variant="ghost" leadingIcon={Plus} onClick={() => addGroup(g.id)}>
              {t.qbAddGroup}
            </Button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div ref={root} className={cn('flex w-full min-w-0 flex-col gap-4 rounded-md bg-surface p-4 shadow-[inset_0_0_0_1px_var(--color-border)]', className)}>
      {renderGroup(tree, 1, 1, null)}
      <div className={cn('flex flex-col gap-1 pt-3 shadow-[inset_0_1px_0_var(--color-border)]', !preview && 'sr-only')}>
        <span className="text-caption font-semibold text-text-subtle">{t.qbPreview}</span>
        <p id={summaryId} className={cn('text-body', summary ? 'text-text' : 'text-text-muted')}>
          {summary || t.qbEmpty}
        </p>
      </div>
    </div>
  );
}
