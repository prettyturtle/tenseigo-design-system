'use client';
import { Search } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { highlightSegments } from '../data-display/Highlight.tsx';
import { Kbd } from '../data-display/Kbd.tsx';
import { Icon, type LucideIcon } from '../icons/Icon.tsx';
import { isComposingKey } from '../inputs/hooks.ts';
import { cn } from '../lib/cn.ts';
import { rovingAction, rovingIndex } from '../lib/roving.ts';
import { scrollIntoList } from '../lib/scroll.ts';
import { fill } from '../lib/uiText.ts';
import { useHydrated } from '../lib/useHydrated.ts';
import { modalHandlers, useModalDialog } from '../overlays/modal.ts';
import { fuzzyMatch } from './fuzzy.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface Command {
  id: string;
  label: string;
  /** 묶음 이름 (예: 이동 · 장면 · 음성). 검색어가 없을 때 이 순서로 묶어 보인다 */
  group?: string;
  /** 이름에 없지만 찾을 때 맞출 말 (예: 'publish', '배포') */
  keywords?: string[];
  /** 오른쪽 보조 글 */
  hint?: string;
  icon?: LucideIcon;
  /** 단축키 표시 (예: ['⌘', 'N']) — 표시만 한다 */
  shortcut?: string[];
  onSelect: () => void;
}

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  commands: Command[];
  placeholder?: string;
  /** ⌘K · Ctrl+K 로 열고 닫는다. 한 화면에 팔레트 하나만 켠다 */
  hotkey?: boolean;
  label?: string;
  /** 검색어가 바뀔 때마다(열 때는 빈 글로) 알린다 — 서버에서 결과를 찾아 commands 에 더할 때. 받은 결과도 흐린 검색을 한 번 더 거치므로 맞은 칸을 label 이나 keywords 에 넣는다 */
  onQueryChange?: (query: string) => void;
  /** 결과를 찾는 중 — 맞는 결과가 없을 때 「결과 없음」 대신 「불러오는 중」을 보인다 */
  busy?: boolean;
}

/** ⌘K 인지 Ctrl+K 인지 — 맥이면 ⌘. 눌렀을 때처럼 이벤트 안에서 쓴다. 화면에 그릴 때는 useModKey */
export const modKey = () => (typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl');

/**
 * 팔레트를 여닫는 키인가 — 맥은 ⌘K(맥의 Ctrl+K 는 입력칸의 「줄 끝까지 지우기」라 가로채지 않는다), 그 밖은 Ctrl+K.
 * 일본어 입력기 변환 중에는 보지 않는다
 */
export function isPaletteHotkey(e: { key: string; metaKey: boolean; ctrlKey: boolean; altKey: boolean; isComposing?: boolean }, mac: boolean): boolean {
  if (e.isComposing || e.altKey || e.key.toLowerCase() !== 'k') return false;
  return mac ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey;
}

/** 화면에 그리는 ⌘ / Ctrl — 서버와 첫 그림은 Ctrl, 하이드레이션 뒤 맥이면 ⌘ (첫 그림이 서버와 같게) */
export function useModKey(): '⌘' | 'Ctrl' {
  return useHydrated() ? modKey() : 'Ctrl';
}

interface Ranked {
  cmd: Command;
  score: number;
  indices: number[];
}

function rank(commands: Command[], query: string): Ranked[] {
  if (!query.trim()) return commands.map((cmd) => ({ cmd, score: 0, indices: [] }));
  const out: Ranked[] = [];
  for (const cmd of commands) {
    const byLabel = fuzzyMatch(query, cmd.label);
    const byKeyword = Math.max(-1, ...(cmd.keywords ?? []).map((k) => fuzzyMatch(query, k)?.score ?? -1));
    if (byLabel) out.push({ cmd, score: Math.max(byLabel.score, byKeyword - 1), indices: byLabel.indices });
    else if (byKeyword >= 0) out.push({ cmd, score: byKeyword - 1, indices: [] });
  }
  return out.sort((a, b) => b.score - a.score);
}

const MARK = 'bg-transparent font-bold text-accent-strong';

/** 흐린 검색이 맞힌 글자를 굵은 강조색으로 — 자르기는 data-display Highlight 와 같은 규칙(highlightSegments), 모양만 팔레트 것 */
function MatchLabel({ text, indices }: { text: string; indices: number[] }) {
  if (!indices.length) return text;
  return highlightSegments(text, { ranges: indices.map((i) => ({ start: i, end: i + 1 })) }).map((s, i) =>
    s.match ? (
      <mark key={i} className={MARK}>
        {s.text}
      </mark>
    ) : (
      s.text
    ),
  );
}

/**
 * 명령 팔레트 — ⌘K(Ctrl+K)로 열어 흐린 검색으로 이동·작업을 고른다. 가운데 위쪽 모달(네이티브 dialog), Esc·바깥 누름으로 닫히고 포커스는 연 자리로 돌아간다.
 * ↑↓ 로 고르고 Enter 로 실행하며, 일본어 입력기 변환 중 Enter 는 실행하지 않는다. 결과 칸은 높이가 고정이라 검색어를 바꿔도 창이 들썩이지 않는다.
 */
export function CommandPalette({ open, onOpenChange, hotkey = true, ...props }: CommandPaletteProps) {
  useEffect(() => {
    if (!hotkey) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (!isPaletteHotkey(e, modKey() === '⌘')) return;
      // 다른 대화상자가 떠 있으면 그 위에 열지 않는다(열려 있는 팔레트를 닫는 것은 된다)
      if (!open && document.querySelector('dialog[open]')) return;
      e.preventDefault();
      onOpenChange(!open);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [hotkey, open, onOpenChange]);
  // 닫혀 있을 때는 dialog 를 그리지 않는다 — 열 때마다 새로 붙으므로 검색어·고른 줄도 늘 비어서 시작한다
  if (!open) return null;
  return <PaletteSurface {...props} onOpenChange={onOpenChange} />;
}

function PaletteSurface({
  onOpenChange,
  commands,
  placeholder,
  label,
  onQueryChange,
  busy = false,
}: Omit<CommandPaletteProps, 'open' | 'hotkey'>) {
  const t = useUiText();
  label ??= t.palette;
  placeholder ??= t.palettePlaceholder;
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const id = useId();
  const ranked = useMemo(() => rank(commands, query), [commands, query]);
  const grouped = !query.trim();
  const groups = useMemo(() => {
    const m = new Map<string, Ranked[]>();
    for (const r of ranked) m.set(r.cmd.group ?? '', [...(m.get(r.cmd.group ?? '') ?? []), r]);
    return [...m];
  }, [ranked]);
  const order = grouped ? groups.flatMap(([, rs]) => rs) : ranked;

  // 띄우고 검색칸으로 포커스, 닫히면 연 자리(Safari 에서도 누른 버튼)로 돌려준다. 열려 있는 동안 맨 위 모달 — 토스트가 이 안으로 옮겨 와 눌린다
  useModalDialog(dialog, true, { initialFocus: () => input.current! });
  // 열 때 한 번 빈 검색어를 알린다 — 부모가 매번 새 함수를 넘겨도 다시 부르지 않게 의존에 넣지 않는다
  useEffect(() => {
    onQueryChange?.('');
  }, []);

  useEffect(() => {
    const ul = list.current;
    const li = ul?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    if (ul && li) scrollIntoList(ul, li, { margin: 6 });
  }, [active]);

  const run = (cmd: Command | undefined) => {
    if (!cmd) return;
    onOpenChange(false);
    // 닫히고 포커스가 돌아간 뒤에 실행한다 — 명령이 다른 곳으로 포커스를 옮겨도 덮이지 않게
    requestAnimationFrame(() => cmd.onSelect());
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (isComposingKey(e)) return;
    // 결과가 없을 때 화살표 · Home · End 는 0 에 머문다
    const to = rovingIndex(e.key, active, order.length, { orientation: 'vertical' }) ?? (rovingAction(e.key, { orientation: 'vertical' }) ? 0 : null);
    if (to !== null) setActive(to);
    else if (e.key === 'Enter') run(order[active]?.cmd);
    else return;
    e.preventDefault();
  };

  const option = (r: Ranked, i: number) => (
    <li
      key={r.cmd.id}
      id={`${id}-o${i}`}
      role="option"
      aria-selected={i === active}
      data-index={i}
      onPointerMove={() => i !== active && setActive(i)}
      onClick={() => run(r.cmd)}
      className={cn('flex h-10 cursor-pointer items-center gap-2.5 rounded-sm px-2.5 text-body select-none', i === active ? 'bg-accent-soft text-text' : 'text-text')}
    >
      {r.cmd.icon && <Icon icon={r.cmd.icon} size="sm" className={cn('shrink-0', i === active ? 'text-accent-strong' : 'text-text-muted')} />}
      <span className="min-w-0 flex-1 truncate">
        <MatchLabel text={r.cmd.label} indices={r.indices} />
      </span>
      {(r.cmd.hint || (!grouped && r.cmd.group)) && <span className="shrink-0 truncate text-caption text-text-subtle">{r.cmd.hint ?? r.cmd.group}</span>}
      {r.cmd.shortcut && <Kbd keys={r.cmd.shortcut} size="sm" className="shrink-0" />}
    </li>
  );

  let n = -1;
  return (
    <dialog
      ref={dialog}
      aria-label={label}
      // 창 자신이 카드다 — 막(::backdrop)을 눌러야 바깥. 이 창 안으로 옮겨 온 토스트의 Esc·누름, 안쪽에서 이미 쓴 키는 닫기 요청이 아니다
      {...modalHandlers({ open: true, onEscape: () => onOpenChange(false), onOutside: () => onOpenChange(false), panelRef: dialog })}
      className="m-auto mt-24 w-[calc(100vw-2rem)] max-w-xl overflow-hidden rounded-lg bg-surface-raised p-0 text-text shadow-3 ring-1 ring-border backdrop:bg-scrim"
    >
      <div className="flex h-12 items-center gap-2.5 px-3.5 shadow-[inset_0_-1px_0_var(--color-border)]">
        <Icon icon={Search} size="sm" className="shrink-0 text-text-muted" />
        <input
          ref={input}
          role="combobox"
          aria-expanded
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={order.length ? `${id}-o${active}` : undefined}
          aria-label={label}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            onQueryChange?.(e.target.value);
          }}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          className="h-full min-w-0 flex-1 bg-transparent text-body outline-none placeholder:text-text-subtle"
        />
        <Kbd keys="Esc" size="sm" />
      </div>
      <ul ref={list} id={`${id}-list`} role="listbox" aria-label={t.paletteResults} aria-busy={busy || undefined} className="relative h-80 overflow-y-auto overscroll-contain p-1.5">
        {order.length === 0 ? (
          <li role="presentation" className="grid h-full place-items-center text-body text-text-muted">
            {busy ? t.loading : fill(t.paletteEmpty, { q: query })}
          </li>
        ) : grouped ? (
          groups.map(([g, rs]) => (
            <li key={g} role="presentation">
              {g && <p className="px-2.5 pt-2 pb-1 text-caption font-semibold text-text-subtle">{g}</p>}
              <ul role="group" aria-label={g || undefined}>
                {rs.map((r) => option(r, ++n))}
              </ul>
            </li>
          ))
        ) : (
          ranked.map((r, i) => option(r, i))
        )}
      </ul>
      <div className="flex h-9 items-center gap-3 px-3.5 text-caption text-text-subtle shadow-[inset_0_1px_0_var(--color-border)]">
        <span className="inline-flex items-center gap-1">
          <Kbd keys="↑" size="sm" />
          <Kbd keys="↓" size="sm" /> {t.paletteMove}
        </span>
        <span className="inline-flex items-center gap-1">
          <Kbd keys="Enter" size="sm" />
          {t.paletteRun}
        </span>
        <span className="ml-auto tabular-nums">{fill(t.paletteCount, { n: order.length })}</span>
      </div>
    </dialog>
  );
}
