'use client';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { Fragment, useEffect, useId, useRef, useState, type CSSProperties, type InputHTMLAttributes, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import { Avatar, type AvatarProps } from '../data-display/Avatar.tsx';
import { Icon, type LucideIcon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { rovingIndex, stepIndex } from '../lib/roving.ts';
import { scrollIntoList } from '../lib/scroll.ts';
import { typeaheadIndex } from '../lib/typeahead.ts';
import { useHydrated } from '../lib/useHydrated.ts';
import { anchoredPanelClass, useAnchoredPosition, useControllable, useDismiss, useTopLayer } from './hooks.ts';
import { FieldAccessory, FieldFrame, fieldBoxClass, type FieldStatus } from './TextField.tsx';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { Sheet, useSheetPresentation, type SheetPresentation } from '../overlays/Sheet.tsx';

export interface SelectOption {
  value: string;
  label: string;
  /** 라벨 앞 짧은 표시 (예: 일본어 学年 표기 中1) */
  prefix?: string;
  /** 검색어로도 찾게 할 낱말 (Combobox) */
  keywords?: string[];
  disabled?: boolean;
  /** 묶음 이름 — 같은 묶음끼리 붙여 두면 묶음이 시작하는 칸 위에 작은 머리글이 붙는다 (고를 수 없는 줄) */
  group?: string;
  /** 라벨 앞 얼굴 (사람 고르기). 이름이 라벨로 옆에 있으므로 읽지 않는다 */
  avatar?: Pick<AvatarProps, 'name' | 'src' | 'image' | 'initials' | 'tone'>;
  /** 라벨 앞 작은 그림 주소 (장면·배경 고르기) — 꾸밈 그림 */
  thumbnail?: string;
  /** 라벨 아래 한 줄 설명 — 읽기 프로그램에는 설명으로 이어 준다 */
  description?: string;
  /** 라벨 글자의 언어 (예: 'ja') — 다른 말로 쓴 칸을 읽기 프로그램이 그 말로 읽게 */
  lang?: string;
  /** 줄 끝에 지우기 × (최근 검색어) — 목록이 onRemove 를 받을 때만 보인다 */
  removable?: boolean;
}

/** 이어진 같은 묶음끼리 모은다 (묶음 없는 칸은 이름 없이). i 는 전체 목록에서의 자리 — 키보드·활성 칸은 그대로 이것을 쓴다 */
export function groupsOf(options: readonly SelectOption[]): { name?: string; start: number; items: { o: SelectOption; i: number }[] }[] {
  const out: { name?: string; start: number; items: { o: SelectOption; i: number }[] }[] = [];
  options.forEach((o, i) => {
    const last = out.at(-1);
    if (last && last.name === o.group) last.items.push({ o, i });
    else out.push({ name: o.group, start: i, items: [{ o, i }] });
  });
  return out;
}

/** i 번째 칸 위에 붙일 묶음 머리글 — 묶음이 바뀌는 첫 칸에만 */
export function groupHeaderAt(options: readonly SelectOption[], i: number): string | undefined {
  const g = options[i]?.group;
  return g && g !== options[i - 1]?.group ? g : undefined;
}

// ───── 공용 목록 — Combobox 도 같은 목록을 쓴다 ─────

export interface OptionListProps {
  id: string;
  labelId: string;
  open: boolean;
  options: SelectOption[];
  /** 고른 값. 배열이면 여러 개 고르기 목록(aria-multiselectable) — MultiSelect */
  selected?: string | readonly string[];
  active: number;
  style?: CSSProperties;
  placement?: 'below' | 'above';
  onChoose: (index: number) => void;
  onActive: (index: number) => void;
  empty?: ReactNode;
  ref?: Ref<HTMLUListElement>;
  /** 칸 옆에 뜨지 않고 그 자리(시트 안)에 놓이는 목록 */
  inline?: boolean;
  /** inline 목록이 스스로 포커스를 받는다 (찾기 칸이 없는 시트) — 활성 칸은 aria-activedescendant */
  onKeyDown?: (e: KeyboardEvent<HTMLElement>) => void;
  /** removable 칸의 × 를 눌렀을 때 (칸 번호) */
  onRemove?: (index: number) => void;
}

export const optionId = (listId: string, i: number) => `${listId}-o${i}`;

/** 칸에 붙어 열리는 목록. 포커스는 칸에 남고(aria-activedescendant) 목록은 칸 옆에서 최상위 층에 뜬다(useTopLayer) */
export function OptionList({ id, labelId, open, options, selected, active, style, placement = 'below', onChoose, onActive, empty, ref, inline, onKeyDown, onRemove }: OptionListProps) {
  const mounted = useHydrated();
  // 고른 칸이 보이도록 목록 "안"만 스크롤한다. scrollIntoView 는 문서까지 끌고 내려가므로 쓰지 않는다
  // (위치를 재기 전 첫 그림에서 목록이 body 끝에 있으면 문서가 맨 아래로 튀었다).
  const listRef = useRef<HTMLUListElement | null>(null);
  useEffect(() => {
    const ul = listRef.current;
    const li = open && active >= 0 ? document.getElementById(optionId(id, active)) : null;
    if (!ul || !li) return;
    // 시트 안 목록은 시트의 내용 칸이 구른다 — 가장 가까운 칸만 움직인다. 돌려주는 값(새 브라우저는 Promise)을 효과 정리 함수로 넘기지 않는다
    if (inline) {
      li.scrollIntoView({ block: 'nearest' });
      return;
    }
    scrollIntoList(ul, li);
  }, [open, active, id, inline]);
  useTopLayer(listRef, open && !inline, mounted);
  if (!mounted && !inline) return null;
  const focusable = inline && !!onKeyDown;
  return (
    <ul
      ref={(el) => {
        listRef.current = el;
        if (typeof ref === 'function') ref(el);
        else if (ref) ref.current = el;
      }}
      id={id}
      role="listbox"
      aria-multiselectable={typeof selected === 'object' || undefined}
      popover={inline ? undefined : 'manual'}
      aria-labelledby={labelId}
      style={inline ? undefined : style}
      tabIndex={focusable ? 0 : undefined}
      aria-activedescendant={focusable && active >= 0 && options[active] ? optionId(id, active) : undefined}
      data-autofocus={focusable || undefined}
      onKeyDown={onKeyDown}
      // 목록을 눌러도 칸의 포커스를 빼앗지 않는다
      onMouseDown={(e) => e.preventDefault()}
      className={inline ? 'group/list m-0 p-0 outline-none' : cn(anchoredPanelClass(open, placement), 'overflow-y-auto overscroll-contain rounded-md p-2')}
    >
      {options.length === 0 && empty && <li className="flex h-(--size-touch) items-center px-3 text-label font-normal text-text-muted">{empty}</li>}
      {groupsOf(options).map((g) => {
        const items = g.items.map(({ o, i }) => (
          <OptionRow
            key={o.value}
            id={optionId(id, i)}
            option={o}
            selected={typeof selected === 'object' ? selected.includes(o.value) : o.value === selected}
            active={i === active}
            onActive={() => i !== active && onActive(i)}
            onChoose={() => onChoose(i)}
            onRemove={onRemove && o.removable ? () => onRemove(i) : undefined}
            listFocusRing={focusable}
          />
        ));
        if (!g.name) return <Fragment key={`plain-${g.start}`}>{items}</Fragment>;
        // 묶음은 role=group 으로 묶고 머리글로 이름을 단다 — 읽기 프로그램이 "이 장면 등장인물 묶음, 하루" 처럼 읽는다
        const headId = `${id}-g${g.start}`;
        return (
          <li key={`group-${g.start}`} role="group" aria-labelledby={headId}>
            <div id={headId} className={cn('px-3 pt-2 pb-1 text-caption font-semibold text-text-subtle select-none', g.start > 0 && 'mt-1 border-t border-border')}>
              {g.name}
            </div>
            <ul role="none">{items}</ul>
          </li>
        );
      })}
    </ul>
  );
}

export interface OptionRowProps {
  id: string;
  option: SelectOption;
  selected: boolean;
  active: boolean;
  onActive: () => void;
  onChoose: () => void;
  /** 목록 자체에 키보드 포커스가 있을 때 활성 칸에 포커스 고리 (시트 안 목록) */
  listFocusRing?: boolean;
  /** 주면 줄 끝에 지우기 × — 키보드는 목록을 연 칸에서 Shift+Delete */
  onRemove?: () => void;
}

/** 목록의 한 칸 — 고르기 목록·시트 안 목록이 같은 칸을 쓴다. 얼굴·작은 그림·설명이 있으면 높이가 늘어난다 (최소 44) */
export function OptionRow({ id, option: o, selected: isSel, active, onActive, onChoose, listFocusRing, onRemove }: OptionRowProps) {
  const t = useUiText();
  const rich = !!(o.avatar || o.thumbnail || o.description);
  return (
    <li
      id={id}
      role="option"
      aria-selected={isSel}
      aria-disabled={o.disabled || undefined}
      aria-describedby={o.description ? `${id}-d` : undefined}
      onPointerMove={() => !o.disabled && onActive()}
      onClick={() => !o.disabled && onChoose()}
      className={cn(
        rich
          ? 'flex min-h-(--size-touch) cursor-pointer items-center gap-3 rounded-sm px-3 py-2 text-label font-normal select-none'
          : 'flex h-(--size-touch) cursor-pointer items-center gap-2 rounded-sm px-3 text-label font-normal whitespace-nowrap select-none',
        active && 'bg-surface-2',
        active && listFocusRing && 'group-focus-visible/list:shadow-[inset_0_0_0_2px_var(--color-focus)]',
        isSel ? 'text-accent-strong' : 'text-text',
        o.disabled && 'cursor-not-allowed opacity-(--state-disabled)',
      )}
    >
      {o.avatar && <Avatar {...o.avatar} size="sm" decorative />}
      {o.thumbnail && <img src={o.thumbnail} alt="" draggable={false} className="size-(--avatar-size-sm) shrink-0 rounded-sm bg-surface-2 object-cover" />}
      {o.prefix && <span className="jp min-w-8 font-medium">{o.prefix}</span>}
      {rich ? (
        <span className="min-w-0 flex-1">
          <span lang={o.lang} className="block truncate">
            {o.label}
          </span>
          {o.description && (
            <span id={`${id}-d`} className="block text-caption text-text-muted">
              {o.description}
            </span>
          )}
        </span>
      ) : (
        <span lang={o.lang} className="min-w-0 flex-1 truncate">
          {o.label}
        </span>
      )}
      <Icon icon={Check} size={16} className={cn('ml-3 shrink-0 transition-opacity duration-fast ease-standard', isSel ? 'opacity-100' : 'opacity-0')} />
      {onRemove && (
        // 줄 고르기로 번지지 않게 — 목록 칸(option) 안이라 Tab 으로는 가지 않는다
        <span className="grid" onClick={(e) => e.stopPropagation()}>
          <FieldAccessory label={fill(t.removeItemOf, { label: o.label })} icon={X} tabIndex={-1} onPress={onRemove} />
        </span>
      )}
    </li>
  );
}

/** 다음으로 고를 수 있는 칸 (비활성은 건너뛴다) */
export function stepOption(options: SelectOption[], from: number, dir: 1 | -1): number {
  return stepIndex(from, dir, options, true) ?? from;
}

export interface OptionSheetProps {
  open: boolean;
  onClose: () => void;
  /** 시트 제목 — 칸의 라벨 */
  title: string;
  listId: string;
  labelId: string;
  options: SelectOption[];
  selected?: string | readonly string[];
  active: number;
  onChoose: (index: number) => void;
  onActive: (index: number) => void;
  onKeyDown: (e: KeyboardEvent<HTMLElement>) => void;
  empty?: ReactNode;
  /** 주면 목록 위에 찾기 칸을 두고 포커스를 거기에 — Combobox · 찾기 되는 MultiSelect */
  search?: InputHTMLAttributes<HTMLInputElement>;
  onRemove?: (index: number) => void;
}

/**
 * 휴대폰에서 고르기 목록을 아래 시트로 연다 (presentation). 칸 옆 목록과 같은 줄(OptionRow)을 시트 안에 그대로 놓는다.
 * 키보드는 칸 옆 목록과 같다 — 찾기 칸이 있으면 그 칸이, 없으면 목록 자체가 포커스를 갖고 활성 칸을 aria-activedescendant 로 알린다
 */
export function OptionSheet({ open, onClose, title, listId, labelId, options, selected, active, onChoose, onActive, onKeyDown, empty, search, onRemove }: OptionSheetProps) {
  const activeOk = active >= 0 && !!options[active] && !options[active]!.disabled;
  return (
    <Sheet open={open} title={title} showClose onRequestClose={onClose}>
      {search && (
        // 목록이 굴러도 찾기 칸은 위에 남는다 — 그 높이만큼 칸들이 아래에 멈추게(scroll-mt) 한다
        <div className="sticky -top-3 z-10 -mx-5 -mt-3 bg-surface-raised px-5 pt-3 pb-2">
          <div className={fieldBoxClass({})}>
            <Icon icon={Search} size={20} className="shrink-0 text-text-subtle" />
            <input
              {...search}
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={open}
              aria-controls={listId}
              aria-activedescendant={activeOk ? optionId(listId, active) : undefined}
              aria-label={title}
              autoComplete="off"
              data-autofocus
              onKeyDown={onKeyDown}
              className="h-full min-w-0 flex-1 bg-transparent text-body outline-none placeholder:text-text-subtle"
            />
          </div>
        </div>
      )}
      <div className={cn('-mx-3', search && '[&_[role=option]]:scroll-mt-16')}>
        <OptionList inline id={listId} labelId={labelId} open={open} options={options} selected={selected} active={active} onChoose={onChoose} onActive={onActive} empty={empty} onKeyDown={search ? undefined : onKeyDown} onRemove={onRemove} />
      </div>
    </Sheet>
  );
}

export interface SelectProps {
  label: string;
  /** 칸(버튼)의 id — 오류 요약의 링크 · 바깥 <label for> 가 가리킨다. 없으면 자동 */
  id?: string;
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 열림은 부모가 가질 수 있다 */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placeholder?: string;
  help?: ReactNode;
  /** 도움말 줄 자리를 늘 잡아 둘지 (기본 true — 들썩임 0). false 면 도움말이 없을 때 자리를 잡지 않는다 */
  reserveHelp?: boolean;
  status?: FieldStatus;
  leadingIcon?: LucideIcon;
  hideLabel?: boolean;
  disabled?: boolean;
  /** 갤러리용 — 포커스 모양을 고정으로 보여 준다 */
  focusVisual?: boolean;
  name?: string;
  className?: string;
  /** 라벨 옆 "?" 도움말 (HelpTip) — 특징적인 칸에만 */
  labelHelp?: ReactNode;
  /** popover(기본): 칸 아래에 목록. auto: 휴대폰에서는 아래 시트로. sheet: 늘 시트 */
  presentation?: SheetPresentation;
}

/**
 * 고르기 — 입력칸처럼 생긴 버튼을 누르면 목록이 열린다. 키보드는 ↑↓ · Home · End · Enter · Esc, 글자를 치면 그 글자로 시작하는 칸으로.
 * 목록은 칸 아래에 붙고, 아래 자리가 모자라면 위로 열린다.
 */
export function Select({
  label,
  id,
  options,
  value: valueProp,
  defaultValue = '',
  onValueChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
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
  presentation,
}: SelectProps) {
  // 훅은 늘 같은 순서로 부른다 — 속성 유무에 따라 건너뛰면 그 사이 속성이 바뀔 때 React 가 깨진다
  const ui = useUiText();
  const placeholder = placeholderProp ?? ui.select;
  const auto = useId();
  const labelId = `${auto}-label`;
  const helpId = `${auto}-help`;
  const valueId = `${auto}-value`;
  const listId = `${auto}-list`;
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
  const selectedIndex = options.findIndex((o) => o.value === value);
  const [active, setActive] = useState(-1);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const sheet = useSheetPresentation(presentation);
  const { style, placement } = useAnchoredPosition(trigger, open && !sheet, undefined, list);
  const current = options[selectedIndex];
  // open · defaultOpen 으로 열렸으면 show() 를 거치지 않았으므로 활성 칸을 show() 와 같게 맞춘다 (Enter · ↓ 가 고른 칸에서 시작)
  useEffect(() => {
    if (open && active < 0) setActive(selectedIndex >= 0 ? selectedIndex : stepOption(options, -1, 1));
    // 열릴 때만 맞춘다
  }, [open]);

  const show = () => {
    setActive(selectedIndex >= 0 ? selectedIndex : stepOption(options, -1, 1));
    setOpen(true);
  };
  const hide = () => {
    setOpen(false);
    setActive(-1);
  };
  const choose = (i: number) => {
    const o = options[i];
    if (!o || o.disabled) return;
    if (o.value !== value) haptic('selection');
    setValue(o.value);
    hide();
    trigger.current?.focus({ preventScroll: true });
  };
  // 시트로 열면 바깥 누름·Esc 는 시트가 받는다
  useDismiss(open && !sheet, [trigger, list], (reason) => {
    hide();
    if (reason === 'escape') trigger.current?.focus({ preventScroll: true });
  });

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const k = e.key;
    if (k === 'ArrowDown' || k === 'ArrowUp') {
      e.preventDefault();
      if (!open) show();
      else setActive((a) => rovingIndex(k, a, options, { orientation: 'vertical' }) ?? a);
    } else if (k === 'Home' || k === 'End') {
      if (!open) return;
      e.preventDefault();
      setActive((a) => rovingIndex(k, a, options, { orientation: 'vertical' }) ?? a);
    } else if ((k === 'Enter' || k === ' ') && open) {
      e.preventDefault();
      choose(active);
    } else if (k === 'Tab' && open && !sheet) {
      hide();
    } else if (k.length === 1 && /\S/.test(k)) {
      // 글자로 바로 가기
      const i = typeaheadIndex(options, open ? active : selectedIndex, k);
      if (i >= 0) {
        if (open) setActive(i);
        else setValue(options[i]!.value);
      }
    }
  };

  return (
    <FieldFrame labelHelp={labelHelp} label={label} hideLabel={hideLabel} labelId={labelId} helpId={helpId} help={help} reserveHelp={reserveHelp} status={status} disabled={disabled} className={className}>
      <button
        ref={trigger}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup={sheet ? 'dialog' : 'listbox'}
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={`${labelId} ${valueId}`}
        aria-describedby={helpId}
        aria-activedescendant={open && active >= 0 && !sheet ? `${listId}-o${active}` : undefined}
        aria-invalid={status === 'error' || undefined}
        disabled={disabled}
        onClick={() => {
          if (open) hide();
          else {
            show();
            // Safari 는 눌러도 버튼에 포커스를 주지 않는다 — 열린 뒤 ↑↓ · Esc 가 먹도록 직접 준다
            trigger.current?.focus({ preventScroll: true });
          }
        }}
        onKeyDown={onKeyDown}
        className={cn(fieldBoxClass({ status, disabled, focusVisual }), 'cursor-pointer text-left outline-none disabled:cursor-not-allowed')}
      >
        {leadingIcon && <Icon icon={leadingIcon} size={20} className="shrink-0 text-text-subtle" />}
        <span id={valueId} className={cn('min-w-0 flex-1 truncate text-body', !current && 'text-text-subtle')}>
          {current ? (
            <>
              {current.prefix && <span className="jp mr-2 font-medium">{current.prefix}</span>}
              {current.lang ? <span lang={current.lang}>{current.label}</span> : current.label}
            </>
          ) : (
            placeholder
          )}
        </span>
        <Icon icon={ChevronDown} size={20} className={cn('shrink-0 text-text-muted transition-transform duration-fast ease-standard', open && 'rotate-180')} />
      </button>
      {name && <input type="hidden" name={name} value={value} />}
      {sheet ? (
        <OptionSheet open={open} onClose={hide} title={label} listId={listId} labelId={labelId} options={options} selected={value} active={active} onChoose={choose} onActive={setActive} onKeyDown={onKeyDown} />
      ) : (
        <OptionList
          ref={list}
          id={listId}
          labelId={labelId}
          open={open}
          options={options}
          selected={value}
          active={active}
          style={style}
          placement={placement}
          onChoose={choose}
          onActive={setActive}
        />
      )}
    </FieldFrame>
  );
}
