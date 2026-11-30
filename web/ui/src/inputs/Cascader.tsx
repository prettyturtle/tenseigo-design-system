'use client';
import { Check, ChevronDown, ChevronRight } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Highlight } from '../data-display/Highlight.tsx';
import { Icon, type LucideIcon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { matchesQuery } from '../lib/normalize.ts';
import { rovingIndex, stepIndex } from '../lib/roving.ts';
import { scrollIntoList } from '../lib/scroll.ts';
import { typeaheadBuffer, typeaheadIndex } from '../lib/typeahead.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { anchoredPanelClass, isComposingKey, useControllable, useFieldPopover } from './hooks.ts';
import { FieldFrame, FieldTrigger, TextField, type FieldStatus } from './TextField.tsx';

export interface CascaderOption {
  value: string;
  label: string;
  /** 없거나 빈 배열이면 끝 칸(고를 수 있는 칸) */
  children?: CascaderOption[];
  disabled?: boolean;
  /** 검색어로도 찾게 할 낱말 */
  keywords?: string[];
  /** 글자 언어 (일본어 장면 제목이면 'ja') */
  lang?: string;
}

export interface CascaderProps {
  label: string;
  options: CascaderOption[];
  /** 고른 경로 — 맨 위 칸부터 끝 칸까지의 value (예: ['n5', 'n5-1', 's1']) */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (path: string[]) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 목록마다 읽어 주는 이름 (예: ['급', '단원', '장면']). 없으면 「1번째 목록」 */
  levels?: string[];
  /** 모든 단계를 한 번에 찾는 검색칸 */
  searchable?: boolean;
  searchPlaceholder?: string;
  /** 끝 칸이 아니어도 고를 수 있다 (Enter 는 고르기, → 는 펼치기) */
  changeOnSelect?: boolean;
  /** 칸에 보일 경로 사이 글자 (기본 「 / 」) */
  separator?: string;
  placeholder?: string;
  help?: ReactNode;
  reserveHelp?: boolean;
  status?: FieldStatus;
  leadingIcon?: LucideIcon;
  hideLabel?: boolean;
  disabled?: boolean;
  focusVisual?: boolean;
  /** 폼으로 보낼 이름 — 경로의 칸마다 같은 이름의 숨은 입력을 하나씩 둔다(FormData.getAll) */
  name?: string;
  className?: string;
  labelHelp?: ReactNode;
}

const hasKids = (o: CascaderOption | undefined) => (o?.children?.length ?? 0) > 0;

/** 경로 value 를 칸으로 — 맞는 칸이 없으면 거기서 멈춘다 */
export function pathOptions(options: readonly CascaderOption[], path: readonly string[]): CascaderOption[] {
  const out: CascaderOption[] = [];
  let level: readonly CascaderOption[] | undefined = options;
  for (const v of path) {
    const o: CascaderOption | undefined = level?.find((x) => x.value === v);
    if (!o) break;
    out.push(o);
    level = o.children;
  }
  return out;
}

/** 경로의 칸 번호 (목록마다 몇 번째인지) */
export function pathIndexes(options: readonly CascaderOption[], path: readonly string[]): number[] {
  const out: number[] = [];
  let level: readonly CascaderOption[] | undefined = options;
  for (const v of path) {
    const i: number = level?.findIndex((x) => x.value === v) ?? -1;
    if (i < 0 || !level) break;
    out.push(i);
    level = level[i]!.children;
  }
  return out;
}

/** 보일 목록들 — 맨 위 목록, 그리고 짚은 칸마다 자식이 있으면 그 자식 목록 */
export function cascaderColumns(options: readonly CascaderOption[], active: readonly number[]): CascaderOption[][] {
  const cols: CascaderOption[][] = [[...options]];
  for (let c = 0; c < active.length; c++) {
    const o = cols[c]?.[active[c]!];
    if (!hasKids(o)) break;
    cols.push([...o!.children!]);
  }
  return cols;
}

/** 다음으로 짚을 수 있는 칸 (비활성은 건너뛰고 끝에서 멈춘다). 없으면 from */
export function stepEnabled(list: readonly CascaderOption[], from: number, dir: 1 | -1): number {
  return stepIndex(from, dir, list, false) ?? from;
}

const firstEnabled = (list: readonly CascaderOption[]) => stepEnabled(list, -1, 1);

export interface CascaderNav {
  /** 목록마다 짚은 칸 */
  active: number[];
  /** 포커스가 있는 목록 */
  col: number;
}

export type CascaderKeyResult = { nav: CascaderNav } | { choose: number[] } | null;

/**
 * 목록 안 키보드 — ↑↓ Home End 는 그 목록 안(APG listbox), → · Enter 는 자식 목록으로, ← 는 부모 목록으로(APG menu 의 하위 메뉴처럼).
 * 끝 칸에서 Enter · Space 는 고르기. changeOnSelect 면 자식이 있어도 Enter 로 고른다
 */
export function cascaderKey(options: readonly CascaderOption[], nav: CascaderNav, key: string, changeOnSelect = false): CascaderKeyResult {
  const cols = cascaderColumns(options, nav.active);
  const c = Math.min(nav.col, cols.length - 1);
  const list = cols[c]!;
  const cur = nav.active[c] ?? -1;
  const move = (i: number): CascaderKeyResult => (i === cur || i < 0 ? null : { nav: { active: [...nav.active.slice(0, c), i], col: c } });
  const o = list[cur];
  switch (key) {
    case 'ArrowDown':
    case 'ArrowUp':
    case 'Home':
    case 'End':
      return move(rovingIndex(key, cur, list, { orientation: 'vertical', wrap: false }) ?? cur);
    case 'ArrowLeft':
      return c > 0 ? { nav: { active: nav.active.slice(0, c), col: c - 1 } } : null;
    case 'ArrowRight':
    case 'Enter':
    case ' ': {
      if (!o || o.disabled) return null;
      const open = hasKids(o) && !(changeOnSelect && key === 'Enter') && !(key === ' ' && changeOnSelect);
      if (open) {
        const kids = o.children!;
        const keep = nav.active[c + 1];
        const next = keep !== undefined && !kids[keep]?.disabled ? keep : firstEnabled(kids);
        return { nav: { active: [...nav.active.slice(0, c + 1), ...(next >= 0 ? [next] : [])], col: c + 1 } };
      }
      if (key === 'ArrowRight') return null;
      return { choose: nav.active.slice(0, c + 1) };
    }
    default:
      return null;
  }
}

export interface CascaderMatch {
  /** 맨 위부터 그 칸까지 */
  path: CascaderOption[];
  indexes: number[];
}

/** 모든 단계를 찾는다 — 경로 어느 칸의 이름·검색 낱말에 검색어가 들어 있으면 그 끝 칸 경로를 남긴다(changeOnSelect 면 중간 칸도). 비활성 칸 아래는 뺀다 */
export function searchCascader(options: readonly CascaderOption[], query: string, changeOnSelect = false, limit = 50): CascaderMatch[] {
  if (!query.trim()) return [];
  const out: CascaderMatch[] = [];
  const hit = (o: CascaderOption) => matchesQuery(query, [o.label, ...(o.keywords ?? [])]);
  const walk = (list: readonly CascaderOption[], path: CascaderOption[], idx: number[], matched: boolean) => {
    list.forEach((o, i) => {
      if (out.length >= limit || o.disabled) return;
      const p = [...path, o];
      const ix = [...idx, i];
      const m = matched || hit(o);
      if (hasKids(o)) {
        if (changeOnSelect && hit(o)) out.push({ path: p, indexes: ix });
        walk(o.children!, p, ix, m);
      } else if (m) out.push({ path: p, indexes: ix });
    });
  };
  walk(options, [], [], false);
  return out;
}

/** 칸 번호 경로를 value 경로로 */
export function pathOptionsAt(options: readonly CascaderOption[], indexes: readonly number[]): string[] {
  const out: string[] = [];
  let list: readonly CascaderOption[] | undefined = options;
  for (const i of indexes) {
    const o: CascaderOption | undefined = list?.[i];
    if (!o) break;
    out.push(o.value);
    list = o.children;
  }
  return out;
}

const pathLabel = (path: readonly CascaderOption[], sep: string) => path.map((o) => o.label).join(sep);

/**
 * 계층 고르기 (급 → 단원 → 장면) — Select 와 같은 칸을 누르면 칸에 붙어 목록이 단계마다 옆으로 열린다. 값은 경로(value 배열).
 * 열린 창은 모달이 아닌 대화상자(DatePicker 와 같은 겹침)이고, 안의 목록 하나하나가 listbox 다.
 */
export function Cascader({
  label,
  options,
  value: valueProp,
  defaultValue = [],
  onValueChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  levels,
  searchable,
  searchPlaceholder,
  changeOnSelect = false,
  separator,
  placeholder: placeholderProp,
  help,
  reserveHelp,
  status = 'default',
  leadingIcon,
  hideLabel,
  disabled,
  focusVisual,
  name,
  className,
  labelHelp,
}: CascaderProps) {
  const t = useUiText();
  const sep = separator ?? t.cascaderSeparator;
  const placeholder = placeholderProp ?? t.select;
  const auto = useId();
  const labelId = `${auto}-label`;
  const helpId = `${auto}-help`;
  const valueId = `${auto}-value`;
  const panelId = `${auto}-panel`;
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
  const [nav, setNav] = useState<CascaderNav>({ active: [], col: 0 });
  const [query, setQuery] = useState('');
  const [hit, setHit] = useState(0);
  const { mounted, trigger, panel, placement, close, panelProps } = useFieldPopover(open, setOpen, 320);
  const row = useRef<HTMLDivElement>(null);
  const results = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: '', at: 0 });

  const current = pathOptions(options, value);
  const complete = current.length === value.length && current.length > 0;
  const cols = useMemo(() => cascaderColumns(options, nav.active), [options, nav.active]);
  const matches = useMemo(() => (searchable ? searchCascader(options, query, changeOnSelect) : []), [searchable, options, query, changeOnSelect]);
  const searching = searchable && query.trim() !== '';

  const focusCol = (c: number) => row.current?.querySelector<HTMLElement>(`[data-col="${c}"]`)?.focus({ preventScroll: true });

  // 열릴 때 고른 경로에서 시작해 그 경로의 마지막 목록에 포커스
  useEffect(() => {
    if (!open) return;
    const idx = pathIndexes(options, value);
    const active = idx.length ? idx : [firstEnabled(options)].filter((i) => i >= 0);
    setNav({ active, col: Math.max(0, active.length - 1) });
    setQuery('');
    // 열릴 때만 맞춘다
  }, [open]);
  useEffect(() => {
    if (!open || searching) return;
    const r = row.current;
    const ul = r?.querySelector<HTMLElement>(`[data-col="${nav.col}"]`);
    if (!r || !ul) return;
    if (!panel.current?.contains(document.activeElement) || document.activeElement?.getAttribute('data-col') !== null) ul.focus({ preventScroll: true });
    // 포커스한 목록이 보이도록 목록 줄 "안"만 옆으로 굴린다 (scrollIntoView 는 문서까지 끈다)
    scrollIntoList(r, ul, { axis: 'x' });
    const li = ul.querySelector<HTMLElement>('[data-active]');
    if (li) scrollIntoList(ul, li);
  }, [open, nav, searching]);

  const choose = (indexes: readonly number[]) => {
    const path = pathOptionsAt(options, indexes);
    if (path.length !== indexes.length || pathOptions(options, path).some((o) => o.disabled)) return;
    if (path.join('\u0001') !== value.join('\u0001')) haptic('selection');
    setValue(path);
    close();
  };

  const onColKey = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key.length === 1 && e.key !== ' ' && /\S/.test(e.key) && !e.altKey && !e.ctrlKey && !e.metaKey) {
      // 글자로 찾기 — 0.5초 안에 이어 치면 한 낱말 (Tree 와 같다)
      typed.current = typeaheadBuffer(typed.current, e.key, e.timeStamp);
      const list = cols[nav.col] ?? [];
      const j = typeaheadIndex(
        list.map((o) => o.label),
        nav.active[nav.col] ?? -1,
        typed.current.text,
      );
      if (j >= 0) setNav({ active: [...nav.active.slice(0, nav.col), j], col: nav.col });
      return;
    }
    const r = cascaderKey(options, nav, e.key, changeOnSelect);
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'Home' || e.key === 'End' || e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') e.preventDefault();
    if (!r) return;
    if ('choose' in r) choose(r.choose);
    else setNav(r.nav);
  };

  const onSearchKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (isComposingKey(e)) return;
    if (e.key === 'ArrowDown' && matches.length) {
      e.preventDefault();
      setHit(0);
      results.current?.focus({ preventScroll: true });
    } else if (e.key === 'Enter' && matches.length) {
      e.preventDefault();
      choose(matches[0]!.indexes);
    }
  };
  const onResultKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const n = matches.length;
    const k = e.key;
    if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Home' || k === 'End' || k === 'Enter' || k === ' ') e.preventDefault();
    if (k === 'ArrowDown') setHit((h) => Math.min(n - 1, h + 1));
    else if (k === 'ArrowUp') {
      if (hit === 0) panel.current?.querySelector<HTMLInputElement>('input')?.focus({ preventScroll: true });
      else setHit(hit - 1);
    } else if (k === 'Home') setHit(0);
    else if (k === 'End') setHit(n - 1);
    else if ((k === 'Enter' || k === ' ') && matches[hit]) choose(matches[hit].indexes);
  };
  useEffect(() => setHit(0), [query]);

  const committed = pathIndexes(options, value);
  const colName = (c: number) => levels?.[c] ?? fill(t.cascaderColumn, { n: c + 1 });
  const optionRow = 'flex h-(--size-touch) cursor-pointer items-center gap-2 rounded-sm px-3 text-label font-normal whitespace-nowrap select-none';

  return (
    <FieldFrame labelHelp={labelHelp} label={label} hideLabel={hideLabel} labelId={labelId} helpId={helpId} help={help} reserveHelp={reserveHelp} status={status} disabled={disabled} className={className}>
      <FieldTrigger
        ref={trigger}
        open={open}
        panelId={panelId}
        labelId={labelId}
        valueId={valueId}
        helpId={helpId}
        status={status}
        disabled={disabled}
        focusVisual={focusVisual}
        empty={!complete}
        leadingIcon={leadingIcon}
        icon={ChevronDown}
        flipIcon
        openKeys={['ArrowDown', 'ArrowUp']}
        onClick={() => {
          if (open) close();
          else {
            setOpen(true);
            trigger.current?.focus({ preventScroll: true });
          }
        }}
        onOpen={() => setOpen(true)}
      >
        {complete ? pathLabel(current, sep) : placeholder}
      </FieldTrigger>
      {name && value.map((v, i) => <input key={i} type="hidden" name={name} value={v} />)}
      {/* hako-debt: 휴대폰 폭에서도 칸에 붙은 창이고 목록 줄이 옆으로 굴러간다, 학습 앱에서 쓰게 되면 좁은 폭은 Sheet 에서 한 단계씩 넘기기로 */}
      {mounted && (
        <div {...panelProps} id={panelId} role="dialog" aria-label={fill(t.cascaderPanel, { label })} className={cn(anchoredPanelClass(open, placement), 'flex flex-col overflow-hidden rounded-lg p-2')}>
          {searchable && (
            <div className="shrink-0 px-1 pt-1 pb-2" onKeyDown={onSearchKey}>
              <TextField label={t.search} variant="search" value={query} onValueChange={setQuery} placeholder={searchPlaceholder} reserveHelp={false} clearable />
            </div>
          )}
          {searching ? (
            <ul
              ref={results}
              role="listbox"
              tabIndex={matches.length ? 0 : -1}
              aria-label={t.cascaderResults}
              aria-activedescendant={matches[hit] ? `${panelId}-r${hit}` : undefined}
              onKeyDown={onResultKey}
              className="group/col min-h-0 overflow-y-auto overscroll-contain outline-none"
            >
              {matches.length === 0 && <li className="flex h-(--size-touch) items-center px-3 text-label font-normal text-text-muted">{t.noMatch}</li>}
              {matches.map((m, i) => (
                <li
                  key={m.indexes.join('-')}
                  id={`${panelId}-r${i}`}
                  role="option"
                  aria-selected={i === hit}
                  onPointerMove={() => i !== hit && setHit(i)}
                  onClick={() => choose(m.indexes)}
                  className={cn(optionRow, i === hit && 'bg-surface-2 group-focus-visible/col:outline-2 group-focus-visible/col:-outline-offset-2 group-focus-visible/col:outline-focus')}
                >
                  <span className="min-w-0 flex-1 truncate">
                    {m.path.map((o, k) => (
                      <span key={k} lang={o.lang} className={k < m.path.length - 1 ? 'text-text-muted' : undefined}>
                        {k > 0 && <span className="text-text-subtle">{sep}</span>}
                        <Highlight text={o.label} query={query.trim()} />
                      </span>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div ref={row} className="flex min-h-0 overflow-x-auto overscroll-contain">
              {cols.map((list, c) => {
                return (
                  <ul
                    key={c}
                    data-col={c}
                    role="listbox"
                    tabIndex={c === nav.col ? 0 : -1}
                    aria-label={colName(c)}
                    aria-activedescendant={nav.active[c] !== undefined ? `${panelId}-c${c}-${nav.active[c]}` : undefined}
                    onKeyDown={onColKey}
                    onFocus={() => c !== nav.col && setNav({ active: nav.active, col: c })}
                    className={cn('group/col max-w-(--popover-max-width) min-w-0 shrink-0 overflow-y-auto overscroll-contain outline-none', c > 0 && 'ml-1 border-l border-border pl-1')}
                  >
                    {list.map((o, i) => {
                      const on = nav.active[c] === i;
                      const picked = committed[c] === i && committed.slice(0, c).every((x, k) => x === nav.active[k]);
                      return (
                        <li
                          key={o.value}
                          id={`${panelId}-c${c}-${i}`}
                          role="option"
                          aria-selected={on}
                          aria-disabled={o.disabled || undefined}
                          data-active={on || undefined}
                          lang={o.lang}
                          onClick={() => {
                            if (o.disabled) return;
                            const at = [...nav.active.slice(0, c), i];
                            if (!hasKids(o)) return choose(at);
                            // 자식이 있는 칸은 펼친다. changeOnSelect 면 그 칸까지를 값으로 두고 창은 열어 둔다
                            if (changeOnSelect) setValue(pathOptionsAt(options, at));
                            setNav({ active: [...at, ...[firstEnabled(o.children!)].filter((x) => x >= 0)], col: c });
                            focusCol(c);
                          }}
                          className={cn(
                            optionRow,
                            on && 'bg-surface-2',
                            on && c === nav.col && 'group-focus-visible/col:outline-2 group-focus-visible/col:-outline-offset-2 group-focus-visible/col:outline-focus',
                            picked ? 'text-accent-strong' : 'text-text',
                            o.disabled && 'cursor-not-allowed opacity-(--state-disabled)',
                          )}
                        >
                          <span className="min-w-0 flex-1 truncate">{o.label}</span>
                          {hasKids(o) ? (
                            <Icon icon={ChevronRight} size={16} className="ml-3 shrink-0 text-text-muted" />
                          ) : (
                            <Icon icon={Check} size={16} className={cn('ml-3 shrink-0 transition-opacity duration-fast ease-standard', picked ? 'opacity-100' : 'opacity-0')} />
                          )}
                        </li>
                      );
                    })}
                  </ul>
                );
              })}
            </div>
          )}
        </div>
      )}
    </FieldFrame>
  );
}
