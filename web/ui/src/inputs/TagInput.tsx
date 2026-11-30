'use client';
import { useId, useMemo, useRef, useState, type ClipboardEvent, type ReactNode } from 'react';
import { Tag } from '../data-display/Tag.tsx';
import { Icon, type LucideIcon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { normalizeQuery } from '../lib/normalize.ts';
import { rovingIndex } from '../lib/roving.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { filterOptions } from './Combobox.tsx';
import { isComposingKey, useAnchoredPosition, useComposition, useControllable, useDismiss } from './hooks.ts';
import { OptionList, optionId } from './Select.tsx';
import { FieldFrame, fieldBoxClass, type FieldStatus } from './TextField.tsx';

// 반각 쉼표 · 전각 쉼표 · 일본어 읽점 · 줄바꿈 · 탭
const SEPARATOR = /[,，、\n\r\t]/;

/** 붙여넣은 글을 태그 조각으로 나눈다 — 앞뒤 공백과 빈 조각은 버린다 */
export function splitTags(text: string): string[] {
  return text
    .split(SEPARATOR)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** 새 태그를 뒤에 더한다. 이미 있는 것(대소문자 · 전각반각 무시)과 max 를 넘는 것은 버린다 */
export function addTags(current: readonly string[], incoming: readonly string[], max?: number): string[] {
  const out = [...current];
  const seen = new Set(current.map(normalizeQuery));
  for (const t of incoming) {
    if (max !== undefined && out.length >= max) break;
    const k = normalizeQuery(t);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(t);
  }
  return out;
}

export interface TagInputProps {
  label: string;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** 고를 수 있는 추천 — 글자를 치면 좁혀지고 ↑↓ · Enter 로 넣는다 */
  suggestions?: string[];
  /** 태그 최대 개수 — 닿으면 더 넣지 않고 도움말 줄에 알린다 */
  max?: number;
  placeholder?: string;
  help?: ReactNode;
  reserveHelp?: boolean;
  status?: FieldStatus;
  leadingIcon?: LucideIcon;
  hideLabel?: boolean;
  disabled?: boolean;
  /** 갤러리용 — 포커스 모양을 고정으로 보여 준다 */
  focusVisual?: boolean;
  name?: string;
  className?: string;
  labelHelp?: ReactNode;
}

/**
 * 태그 입력 — 글자를 치고 Enter 나 쉼표를 누르면 지울 수 있는 태그가 된다. 빈 칸에서 Backspace 는 마지막 태그를 지운다.
 * 겹치는 태그는 더하지 않고, 쉼표로 이은 글을 붙여넣으면 나눠 넣는다. 입력기(IME) 변환 중 Enter 는 넣기가 아니다.
 */
export function TagInput({
  label,
  value: valueProp,
  defaultValue = [],
  onValueChange,
  suggestions,
  max,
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
}: TagInputProps) {
  // 훅은 늘 같은 순서로 부른다 — 속성 유무에 따라 건너뛰면 그 사이 속성이 바뀔 때 React 가 깨진다
  const ui = useUiText();
  const placeholder = placeholderProp ?? ui.tagInputPlaceholder;
  const auto = useId();
  const labelId = `${auto}-label`;
  const helpId = `${auto}-help`;
  const inputId = `${auto}-input`;
  const listId = `${auto}-list`;
  const [tags, setTags] = useControllable(valueProp, defaultValue, onValueChange);
  const [draft, setDraft] = useState('');
  // 추천을 좁히는 검색어는 입력기 조합이 끝난 뒤에만 바뀐다
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(-1);
  const [listOpen, setListOpen] = useState(false);
  const ime = useComposition();
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const hasList = !!suggestions;
  const atMax = max !== undefined && tags.length >= max;
  const matches = useMemo(() => {
    if (!suggestions) return [];
    const taken = new Set(tags.map(normalizeQuery));
    return filterOptions(
      suggestions.filter((s) => !taken.has(normalizeQuery(s))).map((s) => ({ value: s, label: s })),
      query,
    );
  }, [suggestions, tags, query]);
  const open = hasList && listOpen && !atMax && matches.length > 0;
  const { style, placement } = useAnchoredPosition(box, open, undefined, list);
  useDismiss(open, [box, list], () => setListOpen(false));

  const commit = (incoming: string[]) => {
    const next = addTags(tags, incoming, max);
    if (next.length !== tags.length) {
      haptic('selection');
      setTags(next);
    }
    setDraft('');
    setQuery('');
    setActive(-1);
  };
  const remove = (i: number) => {
    setTags(tags.filter((_, k) => k !== i));
    // 지운 태그의 × 는 사라지므로 포커스를 글자 칸으로 옮긴다
    input.current?.focus();
  };
  const settle = (v: string) => {
    // 쉼표가 들어오면 그 앞까지 넣고 뒤는 계속 친다
    if (SEPARATOR.test(v)) {
      const parts = v.split(SEPARATOR);
      const rest = parts.pop() ?? '';
      commit(splitTags(parts.join(',')));
      setDraft(rest);
      setQuery(rest);
      return;
    }
    setQuery(v);
    setActive(-1);
  };

  return (
    <FieldFrame
      labelHelp={labelHelp}
      label={label}
      hideLabel={hideLabel}
      htmlFor={inputId}
      labelId={labelId}
      helpId={helpId}
      help={help ?? (atMax ? fill(ui.tagInputMax, { n: max }) : undefined)}
      reserveHelp={reserveHelp}
      status={status}
      disabled={disabled}
      className={cn('group/tf', className)}
    >
      <div
        ref={box}
        // 태그가 늘면 줄을 바꿔 상자가 자란다 — 높이는 칸 높이부터
        className={cn(fieldBoxClass({ status, disabled, focusVisual, autoHeight: true, inner: 'gap-1 px-(--text-field-padding-x) py-1' }), 'min-h-(--text-field-height) flex-wrap')}
        style={{ cursor: disabled ? undefined : 'text' }}
        onPointerDown={(e) => {
          // 상자 어디를 눌러도 글자 칸으로 — 태그의 × 는 제외
          if (disabled || (e.target as HTMLElement).closest('button, input')) return;
          e.preventDefault();
          input.current?.focus();
        }}
      >
        {leadingIcon && <Icon icon={leadingIcon} size={20} className={cn('mr-1 shrink-0 text-text-subtle transition-colors duration-fast ease-standard', !disabled && 'group-focus-within/tf:text-accent-strong')} />}
        {tags.length > 0 && (
          // 목록 이름은 라벨. 태그가 한 줄을 넘으면 글자 칸은 다음 줄로 간다
          <ul aria-labelledby={labelId} className="flex max-w-full min-w-0 flex-wrap gap-1">
            {tags.map((t, i) => (
              <li key={t} className="flex min-w-0 max-w-full">
                <Tag size="sm" onRemove={disabled ? undefined : () => remove(i)}>
                  {t}
                </Tag>
              </li>
            ))}
          </ul>
        )}
        <input
          ref={input}
          id={inputId}
          role={hasList ? 'combobox' : undefined}
          aria-autocomplete={hasList ? 'list' : undefined}
          aria-expanded={hasList ? open : undefined}
          aria-controls={hasList ? listId : undefined}
          aria-activedescendant={open && active >= 0 && matches[active] ? optionId(listId, active) : undefined}
          aria-describedby={helpId}
          aria-invalid={status === 'error' || undefined}
          autoComplete="off"
          enterKeyHint="enter"
          disabled={disabled}
          placeholder={tags.length === 0 ? placeholder : undefined}
          value={draft}
          onChange={(e) => {
            const v = e.target.value;
            setDraft(v);
            setListOpen(true);
            if (ime.settled(e)) settle(v);
          }}
          onCompositionStart={ime.onCompositionStart}
          onCompositionEnd={(e) => {
            ime.onCompositionEnd();
            settle(e.currentTarget.value);
          }}
          onPaste={(e: ClipboardEvent<HTMLInputElement>) => {
            const pasted = e.clipboardData.getData('text');
            if (!SEPARATOR.test(pasted)) return;
            e.preventDefault();
            const el = e.currentTarget;
            const at = el.selectionStart ?? draft.length;
            const to = el.selectionEnd ?? at;
            commit(splitTags(draft.slice(0, at) + pasted + draft.slice(to)));
          }}
          onBlur={() => {
            // 칸을 떠나면 치던 글자도 태그로 — 추천 목록을 누를 때는 포커스가 떠나지 않는다
            if (draft.trim()) commit(splitTags(draft));
            setListOpen(false);
          }}
          onKeyDown={(e) => {
            if (isComposingKey(e)) return;
            if (e.key === 'Enter') {
              const pick = open && active >= 0 ? matches[active] : undefined;
              if (!pick && !draft.trim()) return; // 빈 칸의 Enter 는 폼 제출에 맡긴다
              e.preventDefault();
              commit(pick ? [pick.value] : splitTags(draft));
            } else if (e.key === 'Backspace' && !draft && tags.length && !disabled) {
              e.preventDefault();
              setTags(tags.slice(0, -1));
            } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && hasList) {
              e.preventDefault();
              if (!open) setListOpen(true);
              else setActive((a) => rovingIndex(e.key, a, matches, { orientation: 'vertical' }) ?? a);
            } else if (e.key === 'Escape' && draft) {
              // 목록이 열려 있으면 useDismiss 가 먼저 받아 목록만 닫는다
              e.preventDefault();
              setDraft('');
              setQuery('');
            }
          }}
          className="h-6 min-w-16 flex-1 bg-transparent text-body outline-none placeholder:text-text-subtle disabled:cursor-not-allowed"
        />
      </div>
      {name && tags.map((t) => <input key={t} type="hidden" name={name} value={t} />)}
      {hasList && (
        <OptionList
          ref={list}
          id={listId}
          labelId={labelId}
          open={open}
          options={matches}
          active={active}
          style={style}
          placement={placement}
          onChoose={(i) => {
            const o = matches[i];
            if (o) commit([o.value]);
          }}
          onActive={setActive}
        />
      )}
    </FieldFrame>
  );
}
