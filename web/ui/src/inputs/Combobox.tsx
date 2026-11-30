'use client';
import { ChevronDown, Search } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState, type ChangeEvent, type CompositionEvent, type KeyboardEvent, type ReactNode } from 'react';
import { Icon, type LucideIcon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { matchesQuery } from '../lib/normalize.ts';
import { rovingIndex } from '../lib/roving.ts';
import { isComposingKey, useAnchoredPosition, useComposition, useControllable, useDismiss } from './hooks.ts';
import { OptionList, OptionSheet, optionId, stepOption, type SelectOption } from './Select.tsx';
import { FieldAccessory, FieldFrame, fieldBoxClass, type FieldStatus } from './TextField.tsx';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { useSheetPresentation, type SheetPresentation } from '../overlays/Sheet.tsx';
import { announce } from '../lib/announce.ts';
import { fill } from '../lib/uiText.ts';

export interface ComboboxProps {
  label: string;
  /** 입력의 id — 오류 요약의 링크 · 바깥 <label for> 가 가리킨다. 없으면 자동 */
  id?: string;
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placeholder?: string;
  help?: ReactNode;
  /** 도움말 줄 자리를 늘 잡아 둘지 (기본 true — 들썩임 0). false 면 도움말이 없을 때 자리를 잡지 않는다 */
  reserveHelp?: boolean;
  status?: FieldStatus;
  /** 맞는 것이 없을 때 목록에 보일 말 */
  emptyText?: string;
  /** 앞 아이콘 (기본 돋보기). null 이면 두지 않는다 (이메일 칸 등) */
  leadingIcon?: LucideIcon | null;
  hideLabel?: boolean;
  disabled?: boolean;
  focusVisual?: boolean;
  name?: string;
  className?: string;
  /** 라벨 옆 "?" 도움말 (HelpTip) — 특징적인 칸에만 */
  labelHelp?: ReactNode;
  /** popover(기본): 칸 아래에 목록. auto: 휴대폰에서는 찾기 칸이 붙은 아래 시트로. sheet: 늘 시트 */
  presentation?: SheetPresentation;
  /**
   * 목록에 없는 글자도 값이 된다 (검색창 · 이메일 도메인 추천). value 는 친 글자 그대로이고, 목록은 추천일 뿐이다 —
   * 쳐도 첫 칸을 미리 고르지 않아 Enter 는 친 글자를 낸다(onSubmit). 맞는 추천이 없으면 목록을 닫아 둔다
   */
  freeText?: boolean;
  /** freeText: Enter 를 누르거나 추천을 골랐을 때 그 글자로 */
  onSubmit?: (text: string) => void;
  /** removable 보기(최근 검색어)의 × 를 누르거나 Shift+Delete 를 눌렀을 때 — 목록에서 빼는 일은 부모가 한다 */
  onRemoveOption?: (value: string) => void;
}

/** 검색어로 좁힌 목록 — 라벨·앞 표시·검색 낱말 어디에든 들어 있으면 남긴다. 빈 검색어면 그대로 */
export function filterOptions(options: SelectOption[], query: string): SelectOption[] {
  if (!query.trim()) return options;
  return options.filter((o) => matchesQuery(query, [o.label, o.prefix, ...(o.keywords ?? [])]));
}

/**
 * 찾아 고르기 — 글자를 치면 목록이 좁혀진다. 입력기(IME) 조합 중에는 좁히지 않고 조합이 끝난 글자로 좁힌다
 * (변환 중엔 「おt」처럼 로마자가 섞이므로). 변환 중 Enter 는 고르기가 아니다.
 */
export function Combobox({
  label,
  id,
  options,
  value: valueProp,
  defaultValue = '',
  onValueChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  placeholder,
  help,
  reserveHelp,
  status = 'default',
  emptyText: emptyTextProp,
  leadingIcon = Search,
  hideLabel,
  disabled,
  focusVisual,
  name,
  className,
  labelHelp,
  presentation,
  freeText,
  onSubmit,
  onRemoveOption,
}: ComboboxProps) {
  // 훅은 늘 같은 순서로 부른다 — 속성 유무에 따라 건너뛰면 그 사이 속성이 바뀔 때 React 가 깨진다
  const ui = useUiText();
  const emptyText = emptyTextProp ?? ui.noMatch;
  const auto = useId();
  const labelId = `${auto}-label`;
  const helpId = `${auto}-help`;
  const inputId = id ?? `${auto}-input`;
  const listId = `${auto}-list`;
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
  const selected = options.find((o) => o.value === value);
  // 칸에 보이는 글자(text)와 목록을 좁히는 검색어(query)는 따로 — query 는 조합이 끝난 뒤에만 바뀐다
  const [text, setText] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(-1);
  const ime = useComposition();
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const sheet = useSheetPresentation(presentation);
  const { style, placement } = useAnchoredPosition(box, open && !sheet, undefined, list);

  const filtered = useMemo(() => filterOptions(options, query), [options, query]);
  // freeText 는 맞는 추천이 없으면 「맞는 항목 없음」 대신 목록을 닫아 둔다 — 친 글자가 그대로 값이다
  const listOpen = open && !(freeText && filtered.length === 0);
  // 목록이 바뀌어 사라졌거나 비활성인 칸은 가리키지 않는다
  const activeOk = active >= 0 && !!filtered[active] && !filtered[active]!.disabled;

  const show = () => {
    if (!open) {
      const i = filtered.findIndex((o) => o.value === value);
      setActive(i >= 0 ? i : -1);
      setOpen(true);
    }
  };
  const reset = () => {
    setOpen(false);
    setActive(-1);
    setText(null);
    setQuery('');
  };
  const choose = (i: number) => {
    const o = filtered[i];
    if (!o || o.disabled) return;
    if (o.value !== value) haptic('selection');
    setValue(o.value);
    reset();
    if (freeText) onSubmit?.(o.value);
  };
  const submitText = () => {
    reset();
    onSubmit?.(value);
  };
  const remove = (i: number) => {
    const o = filtered[i];
    if (!o?.removable || !onRemoveOption) return;
    onRemoveOption(o.value);
    announce(fill(ui.itemRemovedOf, { label: o.label }));
    setActive(-1);
  };
  const settle = (v: string) => {
    setQuery(v);
    if (freeText) setValue(v);
    setActive(v.trim() && !freeText ? stepOption(filterOptions(options, v), -1, 1) : -1);
  };
  // 시트로 열면 바깥 누름·Esc 는 시트가 받는다
  useDismiss(open && !sheet, [box, list], reset);
  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setText(v);
    show();
    if (ime.settled(e)) settle(v);
  };
  const onCompositionStart = ime.onCompositionStart;
  const onCompositionEnd = (e: CompositionEvent<HTMLInputElement>) => {
    ime.onCompositionEnd();
    settle(e.currentTarget.value);
  };
  // 칸의 입력과 시트 안 찾기 칸이 같은 키 처리를 쓴다
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (isComposingKey(e)) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) show();
      else if (filtered.length) setActive((a) => rovingIndex(e.key, a, filtered, { orientation: 'vertical' }) ?? a);
    } else if (e.key === 'Delete' && e.shiftKey && listOpen && activeOk && filtered[active]!.removable && onRemoveOption) {
      e.preventDefault();
      remove(active);
    } else if (e.key === 'Enter' && freeText && (open || !sheet) && !(listOpen && activeOk)) {
      e.preventDefault();
      submitText();
    } else if (e.key === 'Enter' && open) {
      e.preventDefault();
      choose(active);
    } else if (e.key === 'Enter' && sheet) {
      // 시트로 여는 칸은 글자를 받지 않는다 — Enter 로 시트를 연다
      e.preventDefault();
      show();
    } else if (e.key === 'Escape' && (open || text !== null)) {
      e.preventDefault();
      e.stopPropagation();
      reset();
    } else if (e.key === 'Tab' && open && !sheet) reset();
  };
  // open · defaultOpen 으로 열렸으면 show() 를 거치지 않았으므로 고른 칸을 활성으로 맞춘다
  useEffect(() => {
    if (open && active < 0) {
      const i = filtered.findIndex((o) => o.value === value);
      if (i >= 0) setActive(i);
    }
    // 열릴 때만 맞춘다
  }, [open]);

  return (
    <FieldFrame labelHelp={labelHelp} label={label} hideLabel={hideLabel} htmlFor={inputId} labelId={labelId} helpId={helpId} help={help} reserveHelp={reserveHelp} status={status} disabled={disabled} className={cn('group/tf', className)}>
      <div ref={box} className={fieldBoxClass({ status, disabled, focusVisual })} style={{ cursor: disabled ? undefined : 'text' }} onPointerDown={(e) => e.target === e.currentTarget && (e.preventDefault(), input.current?.focus())}>
        {leadingIcon && <Icon icon={leadingIcon} size={20} className={cn('shrink-0 text-text-subtle transition-colors duration-fast ease-standard', !disabled && 'group-focus-within/tf:text-accent-strong')} />}
        <input
          ref={input}
          id={inputId}
          role="combobox"
          aria-autocomplete="list"
          aria-haspopup={sheet ? 'dialog' : undefined}
          aria-expanded={listOpen}
          aria-controls={listId}
          aria-activedescendant={listOpen && activeOk && !sheet ? optionId(listId, active) : undefined}
          aria-describedby={helpId}
          aria-invalid={status === 'error' || undefined}
          // 고른 칸의 라벨을 보이는 동안만 그 말로 읽는다 — 치는 글자는 칸의 말을 따른다
          lang={(sheet || text === null) && selected?.lang ? selected.lang : undefined}
          autoComplete="off"
          disabled={disabled}
          placeholder={placeholder}
          // 시트로 여는 칸은 고른 값만 보이고, 찾는 글자는 시트 안 찾기 칸에 친다
          readOnly={sheet || undefined}
          // freeText 는 추천 목록이라 칸을 누르면 연다 (최근 검색어)
          onClick={sheet || freeText ? show : undefined}
          value={freeText ? (sheet ? value : (text ?? value)) : ((sheet ? null : text) ?? selected?.label ?? '')}
          onChange={onChange}
          onCompositionStart={onCompositionStart}
          onCompositionEnd={onCompositionEnd}
          onBlur={() => {
            if (!open && text !== null) reset();
          }}
          onKeyDown={onKeyDown}
          className="h-full min-w-0 flex-1 bg-transparent text-body outline-none placeholder:text-text-subtle disabled:cursor-not-allowed"
        />
        <FieldAccessory
          label={open ? ui.listClose : ui.listOpen}
          icon={ChevronDown}
          tabIndex={-1}
          disabled={disabled}
          className={cn('[&_svg]:transition-transform [&_svg]:duration-fast [&_svg]:ease-standard', open && '[&_svg]:rotate-180')}
          onPress={() => {
            if (open) reset();
            else {
              input.current?.focus();
              show();
            }
          }}
        />
      </div>
      {name && <input type="hidden" name={name} value={value} />}
      {sheet ? (
        <OptionSheet
          open={open}
          onClose={reset}
          title={label}
          listId={listId}
          labelId={labelId}
          options={filtered}
          selected={value}
          active={active}
          onChoose={choose}
          onActive={setActive}
          onKeyDown={onKeyDown}
          empty={emptyText}
          search={{ value: text ?? (freeText ? value : ''), placeholder, onChange, onCompositionStart, onCompositionEnd }}
          onRemove={onRemoveOption && remove}
        />
      ) : (
        <OptionList
          ref={list}
          id={listId}
          labelId={labelId}
          open={listOpen}
          options={filtered}
          selected={value}
          active={active}
          style={style}
          placement={placement}
          onChoose={choose}
          onActive={setActive}
          empty={emptyText}
          onRemove={onRemoveOption && remove}
        />
      )}
    </FieldFrame>
  );
}
