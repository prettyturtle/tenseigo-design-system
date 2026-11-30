'use client';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { IconButton } from '../actions/IconButton.tsx';
import { Checkbox } from '../inputs/Checkbox.tsx';
import { useControllable } from '../inputs/hooks.ts';
import { TextField } from '../inputs/TextField.tsx';
import { cn } from '../lib/cn.ts';
import { matchesQuery } from '../lib/normalize.ts';
import { rovingIndex } from '../lib/roving.ts';
import { scrollIntoList } from '../lib/scroll.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface TransferOption {
  value: string;
  label: string;
  /** 고를 수도 옮길 수도 없다 (포커스는 간다) */
  disabled?: boolean;
  /** 글자 언어 (일본어 장면 제목이면 'ja') */
  lang?: string;
}

export interface TransferListProps {
  /** 모든 항목 — 두 목록 모두 이 순서를 따른다 */
  options: TransferOption[];
  /** 오른쪽(추가한 항목)에 있는 값 — 주면 제어 */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** 왼쪽 목록 이름 (기본 '추가할 수 있는 항목') */
  availableLabel?: string;
  /** 오른쪽 목록 이름 (기본 '추가한 항목') */
  chosenLabel?: string;
  /** 목록마다 검색칸 */
  searchable?: boolean;
  /** 목록 높이 (px) — 항목 수가 바뀌어도 높이가 그대로다 */
  height?: number;
  className?: string;
}

/** 글자 일부로 거른다 (대소문자 · 전각반각 무시 — 다른 찾기 칸과 같다). 빈 검색어면 받은 배열 그대로 */
export function transferFilter(options: TransferOption[], query: string): TransferOption[] {
  return query.trim() ? options.filter((o) => matchesQuery(query, [o.label])) : options;
}

/** ids 를 오른쪽(chosen)으로 넣거나 왼쪽(available)으로 뺀 새 value — 보기 순서대로, 비활성 항목은 그대로 둔다 */
export function transferMove(options: TransferOption[], value: readonly string[], ids: readonly string[], to: 'chosen' | 'available'): string[] {
  const set = new Set(value);
  const off = new Set(options.filter((o) => o.disabled).map((o) => o.value));
  for (const id of ids) {
    if (off.has(id)) continue;
    if (to === 'chosen') set.add(id);
    else set.delete(id);
  }
  const known = new Set(options.map((o) => o.value));
  return [...options.filter((o) => set.has(o.value)).map((o) => o.value), ...value.filter((v) => !known.has(v) && set.has(v))];
}

/**
 * 두 목록 사이에서 항목을 옮긴다 (장면에 어휘 붙이기, 역할에 권한 주기). 목록은 여러 개 고르는 listbox 이고,
 * 가운데 단추로 고른 항목 · 보이는 항목 전부를 옮긴다. 목록 높이는 고정이라 옮겨도 화면이 들썩이지 않는다.
 * 키보드: ↑↓ 이동 · Space 고르기 · Shift+↑↓ 고르며 이동 · Ctrl+A 전부 고르기 · Enter 로 고른 항목을 건너편으로.
 */
export function TransferList({ options, value: valueProp, defaultValue = [], onValueChange, availableLabel, chosenLabel, searchable = true, height = 280, className }: TransferListProps) {
  const t = useUiText();
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const [pickedL, setPickedL] = useState<string[]>([]);
  const [pickedR, setPickedR] = useState<string[]>([]);
  const [queryL, setQueryL] = useState('');
  const [queryR, setQueryR] = useState('');

  const chosen = new Set(value);
  const left = options.filter((o) => !chosen.has(o.value));
  const right = options.filter((o) => chosen.has(o.value));
  const shownL = transferFilter(left, queryL);
  const shownR = transferFilter(right, queryR);
  const enabled = (list: TransferOption[]) => list.filter((o) => !o.disabled).map((o) => o.value);
  // 고른 항목은 보이는 것만 옮긴다 — 검색으로 가린 항목이 몰래 옮겨지지 않게
  const movableL = pickedL.filter((v) => shownL.some((o) => o.value === v && !o.disabled));
  const movableR = pickedR.filter((v) => shownR.some((o) => o.value === v && !o.disabled));

  const move = (ids: string[], to: 'chosen' | 'available') => {
    if (ids.length === 0) return;
    setValue(transferMove(options, value, ids, to));
    if (to === 'chosen') setPickedL((p) => p.filter((v) => !ids.includes(v)));
    else setPickedR((p) => p.filter((v) => !ids.includes(v)));
  };

  return (
    <div className={cn('grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-stretch gap-3', className)}>
      <TransferPanel
        title={availableLabel ?? t.transferAvailable}
        items={shownL}
        total={left.length}
        picked={pickedL}
        onPickedChange={setPickedL}
        query={queryL}
        onQueryChange={setQueryL}
        searchable={searchable}
        height={height}
        onMove={(ids) => move(ids, 'chosen')}
      />
      <div className="flex flex-col items-center justify-center gap-2">
        <IconButton variant="outline" size="sm" icon={ChevronRight} label={t.transferAdd} disabled={movableL.length === 0} onClick={() => move(movableL, 'chosen')} />
        <IconButton variant="outline" size="sm" icon={ChevronsRight} label={t.transferAddAll} disabled={enabled(shownL).length === 0} onClick={() => move(enabled(shownL), 'chosen')} />
        <IconButton variant="outline" size="sm" icon={ChevronLeft} label={t.transferRemove} disabled={movableR.length === 0} onClick={() => move(movableR, 'available')} />
        <IconButton variant="outline" size="sm" icon={ChevronsLeft} label={t.transferRemoveAll} disabled={enabled(shownR).length === 0} onClick={() => move(enabled(shownR), 'available')} />
      </div>
      <TransferPanel
        title={chosenLabel ?? t.transferChosen}
        items={shownR}
        total={right.length}
        picked={pickedR}
        onPickedChange={setPickedR}
        query={queryR}
        onQueryChange={setQueryR}
        searchable={searchable}
        height={height}
        onMove={(ids) => move(ids, 'available')}
      />
    </div>
  );
}

interface PanelProps {
  title: string;
  items: TransferOption[];
  total: number;
  picked: string[];
  onPickedChange: (ids: string[]) => void;
  query: string;
  onQueryChange: (q: string) => void;
  searchable: boolean;
  height: number;
  /** Enter · 두 번 누르기 — 건너편으로 */
  onMove: (ids: string[]) => void;
}

function TransferPanel({ title, items, total, picked, onPickedChange, query, onQueryChange, searchable, height, onMove }: PanelProps) {
  const t = useUiText();
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const at = Math.min(active, Math.max(0, items.length - 1));
  const pickedSet = new Set(picked);

  // 목록 "안"만 굴린다 — scrollIntoView 는 처음 그릴 때부터 문서를 목록 쪽으로 끌고 갔다
  useEffect(() => {
    const box = list.current;
    const item = box?.querySelector<HTMLElement>(`[data-index="${at}"]`);
    if (box && item) scrollIntoList(box, item);
  }, [at]);

  const toggle = (o: TransferOption) => {
    if (o.disabled) return;
    onPickedChange(pickedSet.has(o.value) ? picked.filter((v) => v !== o.value) : [...picked, o.value]);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (items.length === 0) return;
    const go = (next: number) => {
      setActive(next);
      if (e.shiftKey && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) toggle(items[next]!);
    };
    const to = rovingIndex(e.key, at, items.length, { orientation: 'vertical', wrap: false });
    if (to !== null) go(to);
    else if (e.key === ' ') toggle(items[at]!);
    else if (e.key === 'Enter') onMove(picked.filter((v) => items.some((o) => o.value === v && !o.disabled)));
    else if (e.key.toLowerCase() === 'a' && (e.ctrlKey || e.metaKey)) {
      const all = items.filter((o) => !o.disabled).map((o) => o.value);
      const every = all.every((v) => pickedSet.has(v));
      onPickedChange(every ? picked.filter((v) => !all.includes(v)) : [...new Set([...picked, ...all])]);
    } else return;
    e.preventDefault();
  };

  return (
    <div className="flex min-w-0 flex-col rounded-md bg-surface shadow-[inset_0_0_0_1px_var(--color-border)]">
      <div className="flex min-h-12 items-center justify-between gap-2 px-3 py-2 shadow-[inset_0_-1px_0_var(--color-border)]">
        <span id={`${id}-t`} className="min-w-0 truncate text-label">
          {title}
        </span>
        <span className="shrink-0 text-caption text-text-subtle tabular-nums">{picked.length > 0 ? fill(t.transferCount, { n: total, picked: picked.length }) : fill(t.count, { n: total })}</span>
      </div>
      {searchable && (
        <div className="px-3 pt-3">
          <TextField variant="search" label={fill(t.transferSearch, { label: title })} hideLabel reserveHelp={false} value={query} onValueChange={onQueryChange} placeholder={t.search} />
        </div>
      )}
      <div
        ref={list}
        role="listbox"
        aria-multiselectable
        aria-labelledby={`${id}-t`}
        aria-activedescendant={items.length ? `${id}-${at}` : undefined}
        tabIndex={0}
        onKeyDown={onKey}
        // relative — 항목의 offsetTop 을 목록 기준으로 재려고 (scrollIntoList)
        className="group relative m-1 overflow-auto rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-focus"
        style={{ height }}
      >
        {items.map((o, i) => {
          const on = pickedSet.has(o.value);
          return (
            <div
              key={o.value}
              id={`${id}-${i}`}
              data-index={i}
              role="option"
              aria-selected={on}
              aria-disabled={o.disabled || undefined}
              data-active={i === at || undefined}
              onClick={() => {
                setActive(i);
                toggle(o);
              }}
              onDoubleClick={() => !o.disabled && onMove([o.value])}
              className={cn(
                'flex h-10 items-center gap-2 rounded-sm px-2 select-none',
                'transition-colors duration-instant ease-standard group-focus-visible:data-active:shadow-[inset_0_0_0_2px_var(--color-focus)]',
                o.disabled ? 'cursor-not-allowed opacity-(--state-disabled)' : cn('cursor-pointer', on ? 'bg-accent-soft' : 'hover:bg-bg'),
              )}
            >
              {/* 체크 상자 모양은 Checkbox 그대로 — inert 라 Tab 자리 · 읽기에서 빠지고 상태는 option 의 aria-selected */}
              <span inert className="shrink-0">
                <Checkbox label={null} checked={on} disabled={o.disabled} />
              </span>
              <span lang={o.lang} className={cn('min-w-0 flex-1 truncate text-body', on ? 'text-accent-strong' : 'text-text')}>
                {o.label}
              </span>
            </div>
          );
        })}
        {items.length === 0 && <div className="grid h-full place-items-center p-6 text-center text-body text-text-muted">{query.trim() ? t.noMatch : t.transferEmpty}</div>}
      </div>
    </div>
  );
}
