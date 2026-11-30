'use client';
import { Menu } from 'lucide-react';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { IconButton, type IconButtonProps } from '../actions/IconButton.tsx';
import { cn } from '../lib/cn.ts';
import { Sheet } from '../overlays/Sheet.tsx';
import { useUiText } from '../theme/UiTextProvider.tsx';

interface ShellState {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const ShellContext = createContext<ShellState | null>(null);

export interface AdminShellProps {
  /** 옆 메뉴 — 보통 <Sidebar />. 넓으면 왼쪽 칸에, 좁으면 ☰ 로 여는 왼쪽 서랍 안에 같은 것을 그린다 */
  sidebar: ReactNode;
  /** 본문 칸 — 보통 <main>. 머리 막대에 <AdminMenuButton /> 을 둔다 */
  children?: ReactNode;
  className?: string;
  /** 화면 대신 부모 칸에 맞춘다(문서 미리보기 · 휴대폰 틀). 서랍도 그 칸 안에 뜬다 */
  contained?: boolean;
}

/** closesDrawer 가 읽는 요소의 속성만 — Element 가 그대로 들어간다 */
export interface PressTarget {
  tagName: string;
  parentElement: PressTarget | null;
  getAttribute(name: string): string | null;
  hasAttribute(name: string): boolean;
}

const PRESSABLE = new Set(['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'LABEL']);

/**
 * 서랍(root) 안에서 hit 을 누르면 닫을지 — 다른 화면으로 가거나 일을 끝내는 누름(링크 · 보통 단추)만 닫는다.
 * 펼치는 단추(aria-haspopup · aria-expanded) · 켜고 끄는 단추(aria-pressed · role=switch) · 못 누르는 것 · 입력칸은 두고,
 * ⌘ · Ctrl · Shift 클릭(새 탭 · 새 창)도 두며, 서랍 밖으로 옮겨 그린 것(포털)의 누름은 보지 않는다
 */
export function closesDrawer(hit: PressTarget | null, root: PressTarget, modifiers: { metaKey?: boolean; ctrlKey?: boolean; shiftKey?: boolean }): boolean {
  if (modifiers.metaKey || modifiers.ctrlKey || modifiers.shiftKey) return false;
  for (let el = hit; el && el !== root; el = el.parentElement) {
    if (el.getAttribute('role') === 'switch') return false;
    if (!PRESSABLE.has(el.tagName)) continue;
    // 누른 것에서 가장 가까운 누를 수 있는 요소 하나로 판정하고, 서랍 안에 있을 때만 닫는다
    const closes =
      (el.tagName === 'A' ? el.hasAttribute('href') : el.tagName === 'BUTTON') &&
      !el.hasAttribute('disabled') &&
      el.getAttribute('aria-disabled') !== 'true' &&
      !['aria-haspopup', 'aria-expanded', 'aria-pressed'].some((a) => el.hasAttribute(a));
    for (let up = el.parentElement; up; up = up.parentElement) if (up === root) return closes;
    return false;
  }
  return false;
}

/** 서랍이 닫힌 뒤 초점이 갈 곳을 잃었으면(☰ 가 숨어 body 로 떨어짐) 옆 메뉴 칸의 지금 항목, 없으면 본문(main)으로 */
function settleFocus(root: HTMLElement | null, cell: HTMLElement | null) {
  const lost = () => !document.activeElement || document.activeElement === document.body;
  if (!lost() || !root) return;
  cell?.querySelector<HTMLElement>('[aria-current]:not([aria-current="false"])')?.focus({ preventScroll: true });
  if (!lost()) return;
  const main = root.querySelector<HTMLElement>('main');
  if (!main) return;
  // 본문 칸은 보통 포커스를 받지 않는다 — 건너뛰기 링크의 대상처럼 스크립트로만 받게 한다
  if (!main.hasAttribute('tabindex')) main.tabIndex = -1;
  main.focus({ preventScroll: true });
}

/**
 * 백오피스 화면 틀 — 옆 메뉴 칸 + 본문 칸. 넓음/좁음은 화면이 아니라 이 틀의 폭으로 가른다(휴대폰 틀 미리보기 안에서도 좁은 모양).
 * 넓으면(1024px = breakpoint.lg — rem 이 아닌 px 라 글자 크기 설정과 무관하게 화면 breakpoint 와 맞는다) 왼쪽 메뉴 칸(sidebar.width), 좁으면 본문 한 칸이고 메뉴는 ☰(AdminMenuButton)로 여는 왼쪽 서랍(Sheet)에 뜬다.
 * 서랍은 서버 첫 그림에 없고 넓음/좁음은 CSS 로만 갈려 하이드레이션이 같다.
 */
export function AdminShell({ sidebar, children, className, contained = false }: AdminShellProps) {
  const ui = useUiText();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const cellRef = useRef<HTMLDivElement>(null);
  // 서랍이 다 닫혀 사라진 횟수 — 그 뒤(서랍의 초점 돌려주기가 끝난 다음) 초점을 확인한다
  const [closed, setClosed] = useState(0);

  // 서랍이 열린 채 틀이 넓어져 옆 메뉴 칸이 돌아오면 닫는다 — 폭 숫자를 따로 두지 않고 CSS 판정(메뉴 칸이 보이는가)을 읽는다
  useEffect(() => {
    const root = rootRef.current;
    const cell = cellRef.current;
    if (!open || !root || !cell) return;
    const ro = new ResizeObserver(() => {
      if (getComputedStyle(cell).display !== 'none') setOpen(false);
    });
    ro.observe(root);
    return () => ro.disconnect();
  }, [open]);

  useEffect(() => {
    if (closed) settleFocus(rootRef.current, cellRef.current);
  }, [closed]);

  const state = useMemo(() => ({ open, setOpen }), [open]);
  const closeOnNavigate = (e: MouseEvent<HTMLElement>) => {
    if (closesDrawer(e.target instanceof Element ? e.target : null, e.currentTarget, e)) setOpen(false);
  };

  return (
    <ShellContext value={state}>
      <div ref={rootRef} className={cn('@container/shell', contained ? 'relative size-full min-h-0' : 'fixed inset-0', className)}>
        <div className="grid size-full grid-cols-[minmax(0,1fr)] @min-[1024px]/shell:grid-cols-[var(--sidebar-width)_minmax(0,1fr)]">
          <div ref={cellRef} className="hidden @min-[1024px]/shell:contents">
            {sidebar}
          </div>
          {children}
        </div>
        {/* 서랍은 메뉴 폭만큼만 — 오른쪽 막을 눌러도 닫힌다. 안의 메뉴는 서랍 바탕을 쓰고, 칸 경계선(border-r)은 서랍 가장자리가 대신한다 */}
        {/* 서랍 이름은 안의 옆 메뉴(nav)와 같은 「메뉴」 — 서랍에 메뉴 하나만 들고, 「메뉴 열기」 로 연 창이 「메뉴」 로 읽혀 이어진다 */}
        <Sheet side="left" open={open} onRequestClose={() => setOpen(false)} onClosed={() => setClosed((n) => n + 1)} label={ui.menu} contained={contained} className="w-fit!">
          <div className="-mx-3 flex h-full flex-col *:flex-1 *:border-r-0! *:bg-transparent!" onClickCapture={closeOnNavigate}>
            {sidebar}
          </div>
        </Sheet>
      </div>
    </ShellContext>
  );
}

export interface AdminMenuButtonProps extends Pick<IconButtonProps, 'size' | 'variant' | 'className'> {
  /** 읽어 주는 이름 — 기본은 사전의 「메뉴 열기」 */
  label?: string;
}

/** 좁은 화면에서 옆 메뉴 서랍을 여는 ☰ 단추 — 머리 막대 맨 앞에 둔다. 넓으면 숨고, AdminShell 밖이면 그리지 않는다 */
export function AdminMenuButton({ label, size, variant, className }: AdminMenuButtonProps) {
  const ui = useUiText();
  const shell = useContext(ShellContext);
  if (!shell) return null;
  return (
    <IconButton
      icon={Menu}
      label={label ?? ui.openMenu}
      size={size}
      variant={variant}
      aria-haspopup="dialog"
      aria-expanded={shell.open}
      onClick={() => shell.setOpen(true)}
      className={cn('@min-[1024px]/shell:hidden', className)}
    />
  );
}
