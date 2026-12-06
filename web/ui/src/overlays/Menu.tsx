'use client';
import { Check } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { useCallback, useId, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from 'react';
import { Button } from '../actions/Button.tsx';
import { Icon, type LucideIcon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { rovingIndex } from '../lib/roving.ts';
import { usePress } from '../lib/usePress.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { focusables, useDismiss, useOpenState, type FloatingAlign, type FloatingPlacement } from './floating.ts';
import { FloatingPanel, type PopoverTriggerProps } from './Popover.tsx';
import { Sheet, useSheetPresentation, type SheetPresentation } from './Sheet.tsx';

export interface MenuItem {
  value: string;
  label: string;
  icon?: LucideIcon;
  /** 이름 아래 한 줄 설명 — 읽기 프로그램에는 이름과 따로 설명으로 이어 준다 */
  description?: string;
  /** 되돌리기 어려운 일 (삭제 등) — 빨간 글자 */
  danger?: boolean;
  disabled?: boolean;
  /** checkbox 면 켜고 끄는 항목(menuitemcheckbox) — 눌러도 메뉴가 닫히지 않는다. 켜짐은 checked 로 부모가 정한다 */
  type?: 'checkbox';
  /** 체크 항목의 켜짐 */
  checked?: boolean;
  /** 이름의 언어 (예: 일본어 항목이면 'ja') — 읽기 프로그램 발음과 글꼴 */
  lang?: string;
}

/** 'separator' 는 묶음 사이 가는 선 */
export type MenuEntry = MenuItem | 'separator';

export interface MenuProps {
  trigger: (props: PopoverTriggerProps) => ReactNode;
  items: MenuEntry[];
  onSelect: (value: string) => void;
  /** 주면 고르기 메뉴가 된다 — 이 값의 항목에 체크 (정렬 순서 같은 하나 고르기) */
  selectedValue?: string;
  /** 읽어 주는 이름 (예: 더 보기) */
  label: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: FloatingPlacement;
  align?: FloatingAlign;
  /** popover(기본): 버튼 옆에 뜬다. auto: 휴대폰에서는 아래 시트(ActionSheet 모양)로. sheet: 늘 시트 */
  presentation?: SheetPresentation;
}

/**
 * 버튼을 누르면 펼쳐지는 행동 목록(드롭다운). 항목은 44 높이, 고르면 닫히고 포커스는 연 버튼으로 돌아간다.
 * 위아래 화살표·Home·End 로 옮겨 다니고 Enter·Space 로 고른다 (키보드는 보조, 기본은 누르기).
 */
export function Menu({ trigger, items, onSelect, selectedValue, label, open: openProp, defaultOpen = false, onOpenChange, placement = 'bottom', align = 'end', presentation }: MenuProps) {
  const [open, setOpen] = useOpenState(openProp, defaultOpen, onOpenChange);
  const anchorRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const sheet = useSheetPresentation(presentation);
  // 키보드(Enter · Space — click 의 detail 이 0)로 열었는가. 손가락 · 마우스 · 펜으로 연 시트는 항목이 아니라 면에 포커스를 둔다 —
  // 모바일 Safari 는 누른 버튼에 포커스를 주지 않아, 첫 항목으로 옮긴 포커스가 포커스 선으로 보여 이미 고른 것처럼 읽힌다
  const [byKeyboard, setByKeyboard] = useState(true);
  // 닫히면 잊는다 — 앱이 open 으로 다시 열 때(단축키 등)는 어떻게 열었는지 모르므로 예전처럼 항목에 포커스
  if (!open && !byKeyboard) setByKeyboard(true);
  const close = useCallback(() => setOpen(false), [setOpen]);
  // 시트로 열면 바깥 누름·Esc 는 시트가 받는다
  useDismiss(open && !sheet, anchorRef, panelRef, close);

  const choose = (value: string) => {
    onSelect(value);
    // 체크 항목은 켜고 끈 뒤에도 메뉴를 열어 둔다 — 여러 개를 이어서 바꿀 수 있게 (포커스도 그 항목에 그대로)
    if (items.some((x) => x !== 'separator' && x.value === value && x.type === 'checkbox')) return;
    close();
    anchorRef.current?.focus({ preventScroll: true });
  };

  return (
    <>
      {trigger({
        ref: anchorRef,
        onClick: (e) => {
          setByKeyboard(e.detail === 0);
          setOpen(!open);
        },
        'aria-expanded': open,
        'aria-haspopup': 'menu',
        'aria-controls': open ? id : undefined,
      })}
      {sheet ? (
        <MenuSheet open={open} id={id} label={label} items={items} selectedValue={selectedValue} initialFocus={byKeyboard ? 'item' : 'panel'} onChoose={choose} onClose={close} />
      ) : (
        <AnimatePresence>
          {open && (
            <MenuPanel
              key="menu"
              id={id}
              label={label}
              items={items}
              selectedValue={selectedValue}
              anchorRef={anchorRef}
              panelRef={panelRef}
              placement={placement}
              align={align}
              gap={6}
              onChoose={choose}
              onClose={close}
            />
          )}
        </AnimatePresence>
      )}
    </>
  );
}

/** 메뉴 항목 사이를 화살표·Home·End 로 옮긴다. onTab 을 주면 Tab 으로 나갈 때 부른다 (떠 있는 메뉴는 닫힌다) */
export function moveMenuFocus(e: KeyboardEvent<HTMLElement>, onTab?: () => void) {
  if (stepMenuFocus(e.currentTarget, e.key)) e.preventDefault();
  else if (e.key === 'Tab') onTab?.();
}

/** menu 안 항목으로 포커스를 옮긴다 — 아직 항목에 없으면 ↓ · Home 은 첫 항목, ↑ · End 는 끝 항목. 받지 않는 키면 false */
function stepMenuFocus(menu: HTMLElement, key: string) {
  const list = [...menu.querySelectorAll<HTMLButtonElement>('[role^="menuitem"]:not(:disabled)')];
  const at = list.indexOf(document.activeElement as HTMLButtonElement);
  const to = rovingIndex(key, at, list.length, { orientation: 'vertical' });
  if (to === null) return false;
  list[to]?.focus();
  return true;
}

/**
 * 면에 포커스가 있는 시트(손가락으로 열었다)에서도 화살표 · Home · End 가 항목으로 들어가게 시트 창에서 키를 받는다.
 * 면은 항목 목록의 바깥이라 목록의 onKeyDown 까지 키가 오지 않는다
 */
const enterMenuFromPanel = (menu: HTMLDivElement | null) => {
  const root = menu?.closest<HTMLElement>('dialog, [role="dialog"]');
  if (!menu || !root) return;
  const onKey = (e: globalThis.KeyboardEvent) => {
    // 창에 직접 단 처리기라 React 처리기보다 먼저 불린다 — 그래서 누른 자리로만 거른다: 면(목록을 담은 쪽)에서 누른 키만 받고,
    // 항목의 키는 목록의 onKeyDown 이, 손잡이 · 「취소」 같은 다른 버튼의 키는 그 버튼이 받는다
    if (!(e.target instanceof Node) || !e.target.contains(menu)) return;
    if (stepMenuFocus(menu, e.key)) e.preventDefault();
  };
  root.addEventListener('keydown', onKey);
  return () => root.removeEventListener('keydown', onKey);
};

/** 열 때 포커스를 줄 항목 — 고른 항목, 없으면 첫 항목 */
const firstValue = (items: MenuEntry[], selectedValue?: string) => {
  const enabled = items.filter((x): x is MenuItem => x !== 'separator' && !x.disabled);
  return (enabled.find((x) => x.value === selectedValue) ?? enabled[0])?.value;
};

function MenuRows({ items, selectedValue, onChoose, tabbable, focusOnOpen }: { items: MenuEntry[]; selectedValue?: string; onChoose: (v: string) => void; tabbable?: boolean; focusOnOpen?: boolean }) {
  const first = firstValue(items, selectedValue);
  return items.map((item, i) =>
    item === 'separator' ? (
      <div key={`s${i}`} role="separator" className="mx-2 my-1 h-px bg-border" />
    ) : (
      <MenuRow key={item.value} item={item} first={item.value === first} focusOnOpen={focusOnOpen} tabbable={tabbable} checkable={selectedValue !== undefined} checked={item.value === selectedValue} onChoose={onChoose} />
    ),
  );
}

/**
 * 시트 안 메뉴에서 Tab 으로 나가기 — 항목은 화살표로 옮기므로 Tab 순서에는 첫 항목만 있다.
 * 어느 항목에 있든 Tab 은 메뉴 다음(「취소」), Shift+Tab 은 메뉴 앞(손잡이 · 닫기)으로 간다
 */
function tabOutOfMenu(e: KeyboardEvent<HTMLElement>) {
  const menu = e.currentTarget;
  const root = menu.closest<HTMLElement>('dialog, [role="dialog"]');
  if (!root) return;
  const rest = focusables(root).filter((el) => !menu.contains(el));
  const after = rest.filter((el) => menu.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
  const before = rest.filter((el) => menu.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING);
  const next = e.shiftKey ? (before.at(-1) ?? after.at(-1)) : (after[0] ?? before[0]);
  if (!next) return;
  // 시트의 Tab 가두기(trapTab)보다 먼저 받는다
  e.preventDefault();
  e.stopPropagation();
  next.focus();
}

export interface MenuPanelProps {
  id: string;
  label: string;
  items: MenuEntry[];
  selectedValue?: string;
  /** 자리를 잡을 기준 — 연 버튼, 또는 ContextMenu 의 누른 자리 */
  anchorRef: RefObject<HTMLElement | null>;
  panelRef: RefObject<HTMLDivElement | null>;
  placement: FloatingPlacement;
  align: FloatingAlign;
  gap?: number;
  onChoose: (value: string) => void;
  onClose: () => void;
}

/** 떠 있는 메뉴 면 — Menu 와 ContextMenu 가 같이 쓴다 */
export function MenuPanel({ id, label, items, selectedValue, anchorRef, panelRef, placement, align, gap, onChoose, onClose }: MenuPanelProps) {
  return (
    <FloatingPanel
      id={id}
      role="menu"
      aria-label={label}
      anchorRef={anchorRef}
      panelRef={panelRef}
      placement={placement}
      align={align}
      gap={gap}
      autoFocus
      onBlurOutside={onClose}
      onKeyDown={(e) => moveMenuFocus(e, onClose)}
      className="w-max max-w-[min(var(--popover-max-width),calc(100vw-var(--space-6)))] rounded-lg bg-surface-raised p-1 text-text shadow-2 ring-1 ring-border"
    >
      <MenuRows items={items} selectedValue={selectedValue} onChoose={onChoose} />
    </FloatingPanel>
  );
}

export interface MenuSheetProps {
  open: boolean;
  id?: string;
  label: string;
  title?: ReactNode;
  description?: ReactNode;
  items: MenuEntry[];
  selectedValue?: string;
  onChoose: (value: string) => void;
  onClose: () => void;
  cancelLabel?: string;
  contained?: boolean;
  onClosed?: () => void;
  /** 열 때 포커스 — item(기본): 고른 항목, 없으면 첫 항목. panel: 시트 면(손가락 · 마우스로 열었을 때 — 항목에 포커스 선이 보이지 않게). 면에서도 ↑ ↓ · Tab 으로 항목에 들어간다 */
  initialFocus?: 'item' | 'panel';
}

/** 아래 시트에 담은 메뉴 — 항목 목록 아래 떨어진 「취소」. ActionSheet 와 휴대폰의 Menu 가 같이 쓴다 */
export function MenuSheet({ open, id, label, title, description, items, selectedValue, onChoose, onClose, cancelLabel, contained, onClosed, initialFocus = 'item' }: MenuSheetProps) {
  const t = useUiText();
  return (
    <Sheet
      open={open}
      title={title}
      description={description}
      label={title ? undefined : label}
      contained={contained}
      onRequestClose={onClose}
      onClosed={onClosed}
      footer={
        <Button variant="secondary" size="lg" block onClick={onClose}>
          {cancelLabel ?? t.cancel}
        </Button>
      }
    >
      {/* 항목 글자가 제목과 같은 줄에서 시작하게 줄 안쪽 여백만큼 내어 둔다 */}
      <div ref={enterMenuFromPanel} id={id} role="menu" aria-label={label} onKeyDown={(e) => (e.key === 'Tab' ? tabOutOfMenu(e) : moveMenuFocus(e))} className="-mx-3">
        <MenuRows items={items} selectedValue={selectedValue} onChoose={onChoose} tabbable focusOnOpen={initialFocus === 'item'} />
      </div>
    </Sheet>
  );
}

/** 메뉴 한 줄 — Menu · ContextMenu · ActionSheet 가 같은 줄을 쓴다 */
export function MenuRow({
  item,
  first,
  checkable,
  checked,
  onChoose,
  tabbable,
  focusOnOpen = true,
}: {
  item: MenuItem;
  first: boolean;
  checkable: boolean;
  checked: boolean;
  onChoose: (v: string) => void;
  /** 첫 항목을 Tab 순서에 넣는다 (시트 안 메뉴 — 떠 있는 메뉴는 열릴 때 포커스가 들어오고 Tab 이면 닫힌다) */
  tabbable?: boolean;
  /** false 면 첫 항목이어도 열릴 때 포커스를 받지 않는다 (시트가 면에 포커스를 둘 때) */
  focusOnOpen?: boolean;
}) {
  const { pressProps } = usePress<HTMLButtonElement>({ disabled: item.disabled });
  const id = useId();
  const box = item.type === 'checkbox';
  const marked = box || checkable;
  const on = box ? !!item.checked : checked;
  return (
    <button
      type="button"
      role={box ? 'menuitemcheckbox' : checkable ? 'menuitemradio' : 'menuitem'}
      aria-checked={marked ? on : undefined}
      aria-labelledby={item.description ? `${id}-l` : undefined}
      aria-describedby={item.description ? `${id}-d` : undefined}
      tabIndex={tabbable && first ? 0 : -1}
      data-autofocus={(first && focusOnOpen) || undefined}
      disabled={item.disabled}
      {...pressProps}
      onClick={() => onChoose(item.value)}
      className={cn(
        'pressable flex min-h-(--size-touch) w-full cursor-pointer items-center gap-3 rounded-sm px-3 py-2 text-left text-label font-medium select-none [--press-scale:1]',
        'outline-none focus-visible:bg-surface-2 focus-visible:shadow-[inset_0_0_0_2px_var(--color-focus)] data-pressed:bg-surface-2',
        'disabled-state',
        item.danger ? 'text-danger' : 'text-text',
      )}
    >
      {item.icon && <Icon icon={item.icon} size="md" className={item.danger ? 'text-danger' : 'text-text-muted'} />}
      {item.description ? (
        <span className="min-w-0 flex-1">
          <span id={`${id}-l`} lang={item.lang} className="block">
            {item.label}
          </span>
          <span id={`${id}-d`} className="block text-caption font-normal text-text-muted">
            {item.description}
          </span>
        </span>
      ) : (
        <span lang={item.lang} className="min-w-0 flex-1">
          {item.label}
        </span>
      )}
      {marked && <Icon icon={Check} size="sm" className={cn('text-accent-strong', !on && 'invisible')} />}
    </button>
  );
}
