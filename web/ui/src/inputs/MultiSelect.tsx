'use client';
import { ChevronDown } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState, type ChangeEvent, type CompositionEvent, type KeyboardEvent, type ReactNode } from 'react';
import { Tag, type TagTone } from '../data-display/Tag.tsx';
import { Icon, type LucideIcon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { rovingIndex } from '../lib/roving.ts';
import { typeaheadIndex } from '../lib/typeahead.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { filterOptions } from './Combobox.tsx';
import { isComposingKey, useAnchoredPosition, useComposition, useControllable, useDismiss } from './hooks.ts';
import { OptionList, OptionSheet, optionId, stepOption, type SelectOption } from './Select.tsx';
import { useSheetPresentation, type SheetPresentation } from '../overlays/Sheet.tsx';
import { FieldAccessory, FieldFrame, fieldBoxClass, type FieldStatus } from './TextField.tsx';

/** 고른 값에 있으면 빼고 없으면 뒤에 더한다. max 에 닿았으면 더하지 않는다 (빼기는 된다) */
export function toggleWithMax(values: readonly string[], v: string, max?: number): string[] {
  if (values.includes(v)) return values.filter((x) => x !== v);
  if (max !== undefined && values.length >= max) return [...values];
  return [...values, v];
}
/** 예전 이름 — CheckboxGroup 의 toggleValue(순서 유지)와 이름이 겹쳐 toggleWithMax 로 바꿨다 */
export const toggleValue = toggleWithMax;

export interface MultiSelectProps {
  label: string;
  /** 칸(버튼 · 찾기 칸)의 id — 오류 요약의 링크 · 바깥 <label for> 가 가리킨다. 없으면 자동 */
  id?: string;
  options: SelectOption[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 고를 수 있는 최대 개수 — 닿으면 나머지 칸은 고를 수 없고 도움말 줄에 알린다 */
  max?: number;
  /** 칸 안에 태그로 보일 최대 개수. 넘으면 태그 대신 "N개 선택됨" (기본 2) */
  maxTags?: number;
  /**
   * 고른 것을 모두 태그로 보이고 칸이 여러 줄로 자란다(TagInput 과 같은 칸) — maxTags 요약을 쓰지 않는다.
   * 목록이 길어 열어서는 고른 것을 찾기 어렵거나, 읽기 전용(disabled)에서도 붙은 것을 보여야 할 때. 기본 false
   */
  wrapTags?: boolean;
  /** 고른 것 태그의 색 (Tag tone, 기본 neutral) */
  tagTone?: TagTone;
  /** 글자를 쳐서 목록을 좁힌다 (Combobox 와 같은 규칙) */
  searchable?: boolean;
  placeholder?: string;
  /** 찾기에서 맞는 것이 없을 때 목록에 보일 말 */
  emptyText?: string;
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
  /** popover(기본): 칸 아래에 목록. auto: 휴대폰에서는 아래 시트로(고르는 동안 열려 있고 닫기로 닫는다). sheet: 늘 시트 */
  presentation?: SheetPresentation;
}

/**
 * 여러 개 고르기 — Select 와 같은 칸을 누르면 목록이 열리고, 칸을 고를 때마다 ✓ 가 켜지고 꺼진다(목록은 열린 채).
 * 고른 것은 칸 안에 지울 수 있는 태그로 보이고, maxTags 를 넘으면 "N개 선택됨" 으로 줄인다(wrapTags 면 줄이지 않고 여러 줄로).
 */
export function MultiSelect({
  label,
  id,
  options,
  value: valueProp,
  defaultValue = [],
  onValueChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  max,
  maxTags = 2,
  wrapTags = false,
  tagTone,
  searchable,
  placeholder: placeholderProp,
  emptyText: emptyTextProp,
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
  presentation,
}: MultiSelectProps) {
  // 훅은 늘 같은 순서로 부른다 — 속성 유무에 따라 건너뛰면 그 사이 속성이 바뀔 때 React 가 깨진다
  const ui = useUiText();
  const placeholder = placeholderProp ?? ui.select;
  const emptyText = emptyTextProp ?? ui.noMatch;
  const auto = useId();
  const labelId = `${auto}-label`;
  const helpId = `${auto}-help`;
  const valueId = `${auto}-value`;
  const inputId = id ?? `${auto}-input`;
  const listId = `${auto}-list`;
  const [values, setValues] = useControllable(valueProp, defaultValue, onValueChange);
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
  // 칸에 보이는 글자(text)와 목록을 좁히는 검색어(query)는 따로 — query 는 입력기 조합이 끝난 뒤에만 바뀐다
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(-1);
  const ime = useComposition();
  const box = useRef<HTMLDivElement>(null);
  const control = useRef<HTMLButtonElement & HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const sheet = useSheetPresentation(presentation);
  const { style, placement } = useAnchoredPosition(box, open && !sheet, undefined, list);

  const atMax = max !== undefined && values.length >= max;
  // max 에 닿으면 고르지 않은 칸은 고를 수 없다 — 키보드 이동도 건너뛴다
  const view = useMemo(() => {
    const shown = searchable ? filterOptions(options, query) : options;
    return atMax ? shown.map((o) => (values.includes(o.value) ? o : { ...o, disabled: true })) : shown;
  }, [options, query, searchable, atMax, values]);
  const chosen = values.map((v) => options.find((o) => o.value === v)).filter((o): o is SelectOption => !!o);
  // hako-debt: 태그를 줄일지 개수로만 정한다(첫 그림을 서버와 같게), 긴 이름이 칸을 넘쳐 잘리는 일이 잦으면 마운트 뒤 너비를 재서 줄인다
  const summary = !wrapTags && chosen.length > maxTags;
  const countText = fill(ui.multiSelectCount, { n: chosen.length });
  const helpText = help ?? (atMax ? fill(ui.multiSelectMax, { n: max }) : undefined);

  const focusControl = () => control.current?.focus({ preventScroll: true });
  // 열 때는 처음 고른 칸에서 시작한다 (없으면 첫 칸) — APG listbox 규칙
  const firstActive = () => {
    const i = view.findIndex((o) => values.includes(o.value));
    return i >= 0 ? i : stepOption(view, -1, 1);
  };
  const show = () => {
    if (open) return;
    setActive(firstActive());
    setOpen(true);
  };
  const hide = () => {
    setOpen(false);
    setActive(-1);
    setText('');
    setQuery('');
  };
  const toggle = (i: number) => {
    const o = view[i];
    if (!o || o.disabled) return;
    haptic('selection');
    setValues(toggleWithMax(values, o.value, max));
  };
  const remove = (v: string) => {
    setValues(values.filter((x) => x !== v));
    // 지운 태그의 × 는 사라지므로 포커스를 칸으로 옮긴다
    focusControl();
  };
  // 시트로 열면 바깥 누름·Esc 는 시트가 받는다
  useDismiss(open && !sheet, [box, list], (reason) => {
    hide();
    if (reason === 'escape') focusControl();
  });
  // open · defaultOpen 으로 열렸으면 show() 를 거치지 않았으므로 활성 칸을 맞춘다
  useEffect(() => {
    if (open && active < 0) setActive(firstActive());
    // 열릴 때만 맞춘다
  }, [open]);
  // 찾기로 목록이 바뀌면 첫 칸부터
  useEffect(() => {
    if (open && searchable) setActive(stepOption(view, -1, 1));
  }, [query]);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (isComposingKey(e)) return;
    const k = e.key;
    if (k === 'ArrowDown' || k === 'ArrowUp') {
      e.preventDefault();
      if (!open) show();
      else if (view.length) setActive((a) => rovingIndex(k, a, view, { orientation: 'vertical' }) ?? a);
    } else if ((k === 'Home' || k === 'End') && open && !searchable) {
      e.preventDefault();
      setActive((a) => rovingIndex(k, a, view, { orientation: 'vertical' }) ?? a);
    } else if ((k === 'Enter' || (k === ' ' && !searchable)) && open) {
      e.preventDefault();
      toggle(active);
    } else if (k === 'Tab' && open && !sheet) {
      hide();
    } else if (k === 'Backspace' && searchable && !text && values.length) {
      // 찾는 글자가 비었을 때 Backspace 는 마지막으로 고른 것을 뺀다 (태그 입력과 같다)
      e.preventDefault();
      setValues(values.slice(0, -1));
    } else if (!searchable && k.length === 1 && /\S/.test(k)) {
      // 글자로 바로 가기 (Select 와 같다)
      const i = typeaheadIndex(view, active, k);
      if (i >= 0) {
        if (!open) setOpen(true);
        setActive(i);
      }
    }
  };

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setText(v);
    show();
    if (ime.settled(e)) setQuery(v);
  };
  const onCompositionStart = ime.onCompositionStart;
  const onCompositionEnd = (e: CompositionEvent<HTMLInputElement>) => {
    ime.onCompositionEnd();
    setQuery(e.currentTarget.value);
  };

  const common = {
    role: 'combobox',
    'aria-haspopup': sheet ? ('dialog' as const) : ('listbox' as const),
    'aria-expanded': open,
    'aria-controls': listId,
    'aria-activedescendant': open && active >= 0 && view[active] && !sheet ? optionId(listId, active) : undefined,
    'aria-describedby': helpId,
    'aria-invalid': status === 'error' || undefined,
    disabled,
    onKeyDown,
  };

  const tagList = !summary && chosen.length > 0 && (
    <ul aria-label={countText} className={wrapTags ? 'contents' : 'flex min-w-0 shrink items-center gap-1 overflow-hidden'}>
      {chosen.map((o) => (
        <li key={o.value} className={cn('flex min-w-0', wrapTags && 'max-w-full')}>
          {/* hako-debt: 태그에는 lang 을 넘기지 않는다(Tag 바깥에 붙이면 × 버튼의 한국어 이름까지 그 말로 읽힌다), Tag 가 글자 칸에만 lang 을 받게 되면 넘긴다 */}
          <Tag size="sm" tone={tagTone} onRemove={disabled ? undefined : () => remove(o.value)}>
            {o.label}
          </Tag>
        </li>
      ))}
    </ul>
  );
  const field = searchable ? (
    <input
      ref={control}
      id={inputId}
      {...common}
      aria-autocomplete="list"
      autoComplete="off"
      placeholder={chosen.length === 0 ? placeholder : summary ? countText : undefined}
      // 시트로 여는 칸은 찾는 글자를 시트 안 찾기 칸에 친다
      readOnly={sheet || undefined}
      onClick={sheet ? show : undefined}
      value={sheet ? '' : text}
      onChange={onChange}
      onCompositionStart={onCompositionStart}
      onCompositionEnd={onCompositionEnd}
      className={cn(
        wrapTags ? 'h-6' : 'h-full',
        'min-w-16 flex-1 bg-transparent text-body outline-none disabled:cursor-not-allowed',
        summary ? 'placeholder:text-text' : 'placeholder:text-text-subtle',
      )}
    />
  ) : (
    <button
      ref={control}
      id={id}
      type="button"
      {...common}
      aria-labelledby={`${labelId} ${valueId}`}
      onClick={() => {
        if (open) hide();
        else {
          show();
          // Safari 는 눌러도 버튼에 포커스를 주지 않는다 — 열린 뒤 ↑↓ · Esc 가 먹도록 직접 준다
          focusControl();
        }
      }}
      className={cn('flex', wrapTags ? 'min-h-6 self-stretch' : 'h-full', 'min-w-0 flex-1 cursor-pointer items-center text-left outline-none disabled:cursor-not-allowed')}
    >
      <span id={valueId} className={cn('min-w-0 flex-1 truncate text-body', chosen.length === 0 && 'text-text-subtle', !summary && chosen.length > 0 && 'sr-only')}>
        {chosen.length === 0 ? placeholder : countText}
      </span>
    </button>
  );

  return (
    <FieldFrame
      labelHelp={labelHelp}
      label={label}
      hideLabel={hideLabel}
      htmlFor={searchable ? inputId : undefined}
      labelId={labelId}
      helpId={helpId}
      help={helpText}
      reserveHelp={reserveHelp}
      status={status}
      disabled={disabled}
      className={cn('group/tf', className)}
    >
      <div
        ref={box}
        // wrapTags: 태그가 늘면 줄을 바꿔 상자가 자란다 — 높이는 칸 높이부터
        className={
          wrapTags
            ? cn(fieldBoxClass({ status, disabled, focusVisual, autoHeight: true, inner: 'gap-2 px-(--text-field-padding-x) py-1' }), 'min-h-(--text-field-height)')
            : fieldBoxClass({ status, disabled, focusVisual })
        }
        style={{ cursor: disabled ? undefined : searchable ? 'text' : 'pointer' }}
        // 칸의 빈 곳을 눌러도 열린다 — 태그의 × · 칸 자신은 제 일을 한다
        onPointerDown={(e) => {
          if (disabled || (e.target as HTMLElement).closest('button, input')) return;
          e.preventDefault();
          focusControl();
          if (open) hide();
          else show();
        }}
      >
        {leadingIcon && <Icon icon={leadingIcon} size={20} className={cn('shrink-0 text-text-subtle transition-colors duration-fast ease-standard', !disabled && 'group-focus-within/tf:text-accent-strong')} />}
        {wrapTags ? (
          // 태그와 칸을 한 흐름에 — 찾기 칸은 마지막 줄 남은 자리에 선다 (목록 ul 은 contents 라 줄 안의 칸이 된다)
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
            {tagList}
            {field}
          </div>
        ) : (
          <>
            {tagList}
            {field}
          </>
        )}
        {searchable ? (
          <FieldAccessory
            label={open ? ui.listClose : ui.listOpen}
            icon={ChevronDown}
            tabIndex={-1}
            disabled={disabled}
            className={cn('[&_svg]:transition-transform [&_svg]:duration-fast [&_svg]:ease-standard', open && '[&_svg]:rotate-180')}
            onPress={() => {
              if (open) hide();
              else {
                focusControl();
                show();
              }
            }}
          />
        ) : (
          <Icon icon={ChevronDown} size={20} className={cn('pointer-events-none shrink-0 text-text-muted transition-transform duration-fast ease-standard', open && 'rotate-180')} />
        )}
      </div>
      {name && values.map((v) => <input key={v} type="hidden" name={name} value={v} />)}
      {sheet ? (
        <OptionSheet
          open={open}
          onClose={() => hide()}
          title={label}
          listId={listId}
          labelId={labelId}
          options={view}
          selected={values}
          active={active}
          onChoose={toggle}
          onActive={setActive}
          onKeyDown={onKeyDown}
          empty={searchable ? emptyText : undefined}
          search={searchable ? { value: text, placeholder, onChange, onCompositionStart, onCompositionEnd } : undefined}
        />
      ) : (
        <OptionList
          ref={list}
          id={listId}
          labelId={labelId}
          open={open}
          options={view}
          selected={values}
          active={active}
          style={style}
          placement={placement}
          onChoose={toggle}
          onActive={setActive}
          empty={searchable ? emptyText : undefined}
        />
      )}
    </FieldFrame>
  );
}
