'use client';
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ChangeEvent, type CompositionEvent, type KeyboardEvent, type ReactNode } from 'react';
import { announce } from '../lib/announce.ts';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { rovingIndex } from '../lib/roving.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { filterOptions } from './Combobox.tsx';
import { isComposingKey, useAnchoredPosition, useAutosize, useComposition, useControllable, useDismiss } from './hooks.ts';
import { canChoose, caretPoint, clampIndex, insertMention, mentionEndingAt, mentionListState, mentionQueryAt, parseMentions, serializeMentions, shiftMentions } from './mention.ts';
import { OptionList, optionId, type SelectOption } from './Select.tsx';
import { FieldFrame, fieldBoxClass, type FieldStatus } from './TextField.tsx';

export { mentionedIds, parseMentions, serializeMentions } from './mention.ts';

/** 부를 수 있는 사람 하나 — 목록 줄은 Select 의 보기와 같은 모양(얼굴 · 설명) */
export interface MentionOption {
  id: string;
  label: string;
  description?: string;
  avatar?: SelectOption['avatar'];
  /** 이름 말고도 찾을 말 (일본어 읽기 · 영문 이름) */
  keywords?: string[];
  disabled?: boolean;
}

export interface MentionInputProps {
  label: string;
  id?: string;
  /** 값 — 멘션은 「@[이름](id)」 토큰으로 들어 있다 (칸에는 「@이름」 만 보인다) */
  value?: string;
  defaultValue?: string;
  /** 바뀐 값(토큰 포함)과 보이는 글 */
  onValueChange?: (markup: string, text: string) => void;
  /** 부를 수 있는 사람들 — 「@」 뒤 글자로 좁힌다 */
  options: MentionOption[];
  /** 「@」 뒤 찾는 말이 바뀔 때 (서버에서 사람을 찾아 options 를 바꿀 때). 목록이 닫히면 null */
  onQueryChange?: (query: string | null) => void;
  placeholder?: string;
  help?: ReactNode;
  reserveHelp?: boolean;
  status?: FieldStatus;
  /** 처음 줄 수 · 최대 줄 수 (그 뒤로는 스크롤) */
  rows?: number;
  maxRows?: number;
  hideLabel?: boolean;
  disabled?: boolean;
  /** 폼에 보낼 이름 — 값(토큰 포함)을 숨은 칸으로 */
  name?: string;
  emptyText?: string;
  labelHelp?: ReactNode;
  className?: string;
}

/**
 * @멘션 글 칸 — 「@」 를 치면 커서 자리에 사람 목록이 뜨고, ↑↓ 로 옮겨 Enter · Tab 으로 넣는다. 넣은 멘션은 값에 토큰으로 남고,
 * 멘션 바로 뒤에서 Backspace 를 누르면 통째로 지운다. 입력기 조합 중에는 찾지 않고(「@はる」 는 조합이 끝난 뒤), 조합 중 Enter 는 고르기가 아니다.
 */
export function MentionInput({
  label,
  id,
  value: valueProp,
  defaultValue = '',
  onValueChange,
  options,
  onQueryChange,
  placeholder,
  help,
  reserveHelp,
  status = 'default',
  rows = 3,
  maxRows = 6,
  hideLabel,
  disabled,
  name,
  emptyText,
  labelHelp,
  className,
}: MentionInputProps) {
  const t = useUiText();
  const auto = useId();
  const inputId = id ?? `${auto}-input`;
  const labelId = `${auto}-label`;
  const helpId = `${auto}-help`;
  const listId = `${auto}-list`;
  const [markup, setMarkup] = useControllable(valueProp, defaultValue, onValueChange ? (m: string) => onValueChange(m, parseMentions(m).text) : undefined);
  const { text, mentions } = useMemo(() => parseMentions(markup), [markup]);
  const area = useRef<HTMLTextAreaElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const anchor = useRef<HTMLSpanElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const caret = useRef<number | null>(null);
  const ime = useComposition();
  // 찾는 중인 「@」 자리와 말. Esc 로 닫은 「@」 는 커서가 떠날 때까지 다시 열지 않는다
  const [query, setQuery] = useState<{ start: number; query: string } | null>(null);
  const [dismissedAt, setDismissedAt] = useState<number | null>(null);
  const [point, setPoint] = useState({ left: 0, top: 0, height: 0 });
  const [active, setActive] = useState(0);

  const selectOptions: SelectOption[] = useMemo(() => options.map((o) => ({ value: o.id, label: o.label, description: o.description, avatar: o.avatar, keywords: o.keywords, disabled: o.disabled })), [options]);
  const filtered = useMemo(() => (query ? filterOptions(selectOptions, query.query) : []), [selectOptions, query]);
  const open = mentionListState(query, dismissedAt).open;
  // 사람 목록이 밖에서(서버 찾기) 바뀌어 줄어도 가리킨 줄은 목록 안에
  const at = clampIndex(active, filtered.length);
  const { style, placement } = useAnchoredPosition(anchor, open, 240, list);

  useAutosize(area, text, rows, maxRows);
  useLayoutEffect(() => {
    const el = area.current;
    if (caret.current === null || !el) return;
    if (el.ownerDocument.activeElement === el) el.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  }, [markup]);
  useEffect(() => onQueryChange?.(open ? query!.query : null), [open, query?.query]);
  // 목록이 열리거나 수가 바뀌면 조용히 수를 읽어 준다 (칸에 포커스가 남아 목록이 바로 읽히지 않으므로)
  useEffect(() => {
    if (open) announce(filtered.length ? fill(t.mentionCount, { n: filtered.length }) : (emptyText ?? t.noMatch));
  }, [open, filtered.length]);

  /** 커서 자리에서 「@찾는말」 을 다시 본다 — 조합 중에는 보지 않는다 */
  const look = (el: HTMLTextAreaElement, nextText = el.value, nextMentions = mentions) => {
    const at = el.selectionStart === el.selectionEnd ? el.selectionStart : -1;
    const q = at >= 0 ? mentionQueryAt(nextText, at, nextMentions) : null;
    // 찾는 말이 바뀌면 목록이 줄어들 수 있어 첫 줄로 — 사라진 줄을 가리키면 Enter 가 아무것도 안 넣고 줄바꿈만 삼킨다
    if (q && (q.start !== query?.start || q.query !== query?.query)) setActive(0);
    setDismissedAt(mentionListState(q, dismissedAt).dismissedAt);
    setQuery(q);
    if (q) {
      const p = caretPoint(el, q.start);
      setPoint({ left: el.offsetLeft + p.left, top: el.offsetTop + p.top, height: p.height });
    }
  };
  const close = () => setQuery(null);
  // Esc 는 겹침 규칙(useDismiss)이 먼저 받아 칸까지 오지 않는다 — 여기서 그 「@」 를 닫힌 자리로 적는다
  useDismiss(open, [box, list], (reason) => (reason === 'escape' && query ? setDismissedAt(query.start) : close()));

  const write = (nextText: string, nextMentions: typeof mentions) => setMarkup(serializeMentions(nextText, nextMentions));

  const choose = (i: number) => {
    const o = filtered[i];
    const el = area.current;
    if (!o || o.disabled || !query || !el) return;
    const at = el.selectionStart;
    const next = insertMention(text, mentions, query.start, at, { id: o.value, label: o.label });
    haptic('selection');
    caret.current = next.caret;
    write(next.text, next.mentions);
    close();
  };

  const onChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const next = e.target.value;
    const moved = shiftMentions(text, next, mentions, e.target.selectionEnd);
    write(next, moved);
    if (ime.settled(e)) look(e.target, next, moved);
  };
  const onCompositionEnd = (e: CompositionEvent<HTMLTextAreaElement>) => {
    ime.onCompositionEnd();
    look(e.currentTarget, e.currentTarget.value, shiftMentions(text, e.currentTarget.value, mentions, e.currentTarget.selectionEnd));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (isComposingKey(e)) return;
    const el = e.currentTarget;
    if (open && filtered.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      setActive(rovingIndex(e.key, at, filtered, { orientation: 'vertical' }) ?? at);
    } else if (canChoose(open, filtered, at) && (e.key === 'Enter' || e.key === 'Tab') && !e.shiftKey) {
      // 넣을 사람이 있을 때만 키를 받는다 — 아니면 Enter 는 줄바꿈, Tab 은 다음 칸
      e.preventDefault();
      choose(at);
    } else if (e.key === 'Backspace' && el.selectionStart === el.selectionEnd) {
      const m = mentionEndingAt(mentions, el.selectionStart);
      if (!m) return;
      // 멘션은 한 덩어리 — 끝에서 지우면 통째로 지운다 (반쯤 남은 「@하」 가 글로 풀리지 않게)
      e.preventDefault();
      caret.current = m.start;
      const next = text.slice(0, m.start) + text.slice(m.end);
      write(next, shiftMentions(text, next, mentions, m.start));
    }
  };

  return (
    <FieldFrame label={label} hideLabel={hideLabel} htmlFor={inputId} labelId={labelId} helpId={helpId} help={help} reserveHelp={reserveHelp} status={status} disabled={disabled} labelHelp={labelHelp} className={cn('group/tf', className)}>
      <div ref={box} className={fieldBoxClass({ status, disabled, autoHeight: true })}>
        <textarea
          ref={area}
          id={inputId}
          rows={rows}
          value={text}
          placeholder={placeholder}
          disabled={disabled}
          aria-describedby={helpId}
          aria-invalid={status === 'error' || undefined}
          aria-autocomplete="list"
          aria-controls={open ? listId : undefined}
          aria-activedescendant={open && at >= 0 ? optionId(listId, at) : undefined}
          onChange={onChange}
          onCompositionStart={ime.onCompositionStart}
          onCompositionEnd={onCompositionEnd}
          onKeyDown={onKeyDown}
          onKeyUp={(e) => {
            // 화살표 · Home · End 로 커서만 옮겨도 다시 본다
            if (!isComposingKey(e) && /^(Arrow(Left|Right)|Home|End)$/.test(e.key)) look(e.currentTarget);
          }}
          onClick={(e) => look(e.currentTarget)}
          onBlur={(e) => {
            if (!list.current?.contains(e.relatedTarget as Node | null)) close();
          }}
          className="min-w-0 flex-1 resize-none self-stretch bg-transparent py-3 text-body leading-(--text-field-area-line-height) outline-none placeholder:text-text-subtle disabled:cursor-not-allowed"
        />
        {/* 목록이 붙을 자리 — 「@」 글자의 아래 */}
        <span ref={anchor} aria-hidden className="pointer-events-none absolute w-0" style={{ left: point.left, top: point.top, height: point.height }} />
      </div>
      {name && <input type="hidden" name={name} value={markup} />}
      <OptionList ref={list} id={listId} labelId={labelId} open={open} options={filtered} active={at} style={style} placement={placement} onChoose={choose} onActive={setActive} empty={emptyText ?? t.noMatch} />
    </FieldFrame>
  );
}
