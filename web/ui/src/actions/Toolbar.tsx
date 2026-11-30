'use client';
import { MoreHorizontal } from 'lucide-react';
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type HTMLAttributes, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import { cn } from '../lib/cn.ts';
import { rovingIndex } from '../lib/roving.ts';
import { Menu, type MenuItem } from '../overlays/Menu.tsx';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { IconButton } from './IconButton.tsx';

export type ToolbarOrientation = 'horizontal' | 'vertical';

/** 자리가 모자라면 「더 보기」 메뉴로 옮겨 가는 칸 — 막대에서는 node 를, 메뉴에서는 label · icon 을 보인다 */
export interface ToolbarOverflowItem extends MenuItem {
  /** 막대에 그릴 칸 하나 (보통 IconButton · Button) */
  node: ReactNode;
  /** 메뉴에서 골랐을 때 — 막대의 칸을 누른 것과 같은 일 */
  onSelect: () => void;
}

export interface ToolbarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'role' | 'aria-label' | 'aria-orientation'> {
  /** 읽어 주는 막대 이름 (예: 글자 서식) — 도구 막대는 이름이 꼭 있어야 한다 */
  label: string;
  orientation?: ToolbarOrientation;
  /** Button · IconButton · ButtonGroup. 묶음 사이는 Divider (가로 막대면 orientation="vertical") */
  children: ReactNode;
  /** children 뒤에 이어 두는 칸. 가로 막대가 좁아지면 뒤에서부터 「더 보기」 메뉴로 옮긴다 (막대는 한 줄이 된다) */
  overflow?: ToolbarOverflowItem[];
  /** 칸 사이 — xs: space.1(기본, 아이콘 버튼끼리) · sm: space.2 (글자 버튼끼리) */
  gap?: ToolbarGap;
  ref?: Ref<HTMLDivElement>;
}

export type ToolbarGap = 'xs' | 'sm';
const gaps: Record<ToolbarGap, string> = { xs: 'gap-1', sm: 'gap-2' };

/**
 * 누른 키로 갈 칸 번호. 가로는 ←→, 세로는 ↑↓, Home · End 는 처음 · 끝. 끝에서 더 가면 반대쪽 끝으로 돈다 (APG 도구 막대).
 * 오른쪽에서 왼쪽으로 쓰는 화면(rtl)은 ←→ 를 뒤집는다. 다른 키는 null. 규칙은 lib/roving 하나다.
 */
export const toolbarMove = (key: string, index: number, count: number, orientation: ToolbarOrientation, rtl: boolean): number | null =>
  rovingIndex(key, index, count, { orientation, rtl });

/**
 * 넘침 칸 가운데 막대에 남길 수. widths 는 칸마다 폭, available 은 넘침 칸이 쓸 수 있는 폭. 다 들어가면 전부(더 보기 없음),
 * 아니면 「더 보기」(moreWidth) 자리를 남기고 앞에서부터 들어가는 만큼
 */
export function toolbarFit(widths: number[], available: number, moreWidth: number, gap: number): number {
  const total = widths.reduce((a, w) => a + w, 0) + gap * Math.max(0, widths.length - 1);
  if (total <= available) return widths.length;
  let used = 0;
  let k = 0;
  while (k < widths.length && used + (k ? gap : 0) + widths[k]! + gap + moreWidth <= available) {
    used += (k ? gap : 0) + widths[k]!;
    k++;
  }
  return k;
}

// 막대 안의 칸 — 꺼진 것은 포커스를 받지 못하므로 뺀다
const ITEMS = 'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [role="button"]:not([aria-disabled="true"]), [role="checkbox"], [role="radio"], [role="switch"]';
// 글자 칸 안에서는 ←→ 가 글자 사이를 옮겨야 한다
const TEXT_ENTRY = 'input:not([type="checkbox"]):not([type="radio"]):not([type="button"]), textarea, select, [contenteditable="true"]';

/**
 * 도구 막대 — 탭 멈춤은 하나(마지막으로 머문 칸)이고, 막대 안에서는 방향키 · Home · End 로 옮긴다 (WAI-ARIA APG Toolbar).
 * 겉모양은 따로 없다 — 버튼 · 묶음 · 구분선을 그대로 늘어놓는다.
 */
export function Toolbar({ label, orientation = 'horizontal', children, overflow, gap = 'xs', className, onKeyDown, onFocus, ref, ...rest }: ToolbarProps) {
  const t = useUiText();
  const root = useRef<HTMLDivElement | null>(null);
  const active = useRef(0);
  const section = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  // 넘침 칸 가운데 막대에 남길 수 — 재기 전(서버 · 첫 그림)은 null 이라 전부 그리고 넘치는 부분만 가린다
  const [fit, setFit] = useState<number | null>(null);
  const overflowing = !!overflow && orientation === 'horizontal';

  // 열린 메뉴(popover 층)의 항목은 메뉴가 옮긴다 — 막대의 칸으로 세지 않는다
  const items = () => (root.current ? [...root.current.querySelectorAll<HTMLElement>(ITEMS)].filter((el) => !el.closest('[popover]')) : []);
  const sync = (list: HTMLElement[]) => {
    if (active.current >= list.length) active.current = Math.max(0, list.length - 1);
    list.forEach((el, i) => (el.tabIndex = i === active.current ? 0 : -1));
  };

  // hako-debt: 칸이 Toolbar 다시 그리기 없이 늘면 다음 포커스·키 입력 때에야 tabindex 가 맞춰진다, 칸이 자주 바뀌는 막대가 생기면 MutationObserver 로
  useEffect(() => sync(items()));

  // 칸 폭은 막대 밖의 보이지 않는 줄에서 잰다 — 막대 안에서 재면 옮긴 칸이 빠져 다시 늘릴 때를 알 수 없다
  // hako-debt: 넘침 칸을 두 번 그린다(막대 + 재는 줄), 칸에 효과(effect)나 무거운 내용이 들어가면 폭을 한 번 재어 두고 재사용하도록
  useLayoutEffect(() => {
    const box = section.current;
    const ruler = layer.current;
    if (!overflowing || !box || !ruler) return;
    const run = () => {
      const cells = [...ruler.children].map((el) => el.getBoundingClientRect().width);
      const more = cells.pop() ?? 0;
      setFit(toolbarFit(cells, box.clientWidth, more, parseFloat(getComputedStyle(box).columnGap) || 0));
    };
    run();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(run) : null;
    ro?.observe(box);
    ro?.observe(ruler);
    return () => ro?.disconnect();
  }, [overflowing, overflow?.length]);

  const handleFocus = (e: FocusEvent<HTMLDivElement>) => {
    onFocus?.(e);
    const list = items();
    const i = list.indexOf(e.target as HTMLElement);
    if (i === -1) return;
    active.current = i;
    sync(list);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    const target = e.target as HTMLElement;
    // 포털로 띄운 메뉴·목록의 키는 React 트리를 타고 올라오지만 DOM 으로는 막대 밖이다
    if (e.defaultPrevented || !root.current?.contains(target) || target.matches(TEXT_ENTRY)) return;
    const list = items();
    const from = list.indexOf(target);
    if (from === -1) return;
    const rtl = getComputedStyle(root.current).direction === 'rtl';
    const to = toolbarMove(e.key, from, list.length, orientation, rtl);
    if (to === null) return;
    e.preventDefault();
    active.current = to;
    sync(list);
    list[to]!.focus();
  };

  const kept = overflowing && fit !== null ? overflow.slice(0, fit) : overflow;
  const moved = overflowing && fit !== null ? overflow.slice(fit) : [];

  const bar = (
    <div
      ref={(el) => {
        root.current = el;
        if (typeof ref === 'function') ref(el);
        else if (ref) ref.current = el;
      }}
      role="toolbar"
      aria-label={label}
      aria-orientation={orientation === 'vertical' ? 'vertical' : undefined}
      onKeyDown={handleKeyDown}
      onFocus={handleFocus}
      {...rest}
      className={cn(
        cn('flex min-w-0', gaps[gap]),
        orientation === 'vertical' ? 'flex-col items-stretch [&>[role=separator]]:my-1' : cn('flex-row', overflowing ? 'flex-nowrap' : 'flex-wrap', 'items-center [&>[role=separator]]:mx-1 [&>[role=separator]]:my-1'),
        className,
      )}
    >
      {children}
      {overflow &&
        (overflowing ? (
          // 재기 전에는 넘치는 칸을 가로로만 잘라 둔다 — 포커스 고리는 위아래로 보인다
          <div ref={section} className={cn('flex min-w-0 flex-1 items-center', gaps[gap], fit === null && 'overflow-x-clip')}>
            {kept!.map((it) => (
              <Fragment key={it.value}>{it.node}</Fragment>
            ))}
            {moved.length > 0 && (
              <Menu
                label={t.more}
                items={moved.map(({ node: _n, onSelect: _s, ...item }) => item)}
                onSelect={(v) => moved.find((it) => it.value === v)?.onSelect()}
                trigger={(p) => <IconButton {...p} label={t.more} icon={MoreHorizontal} variant="ghost" />}
              />
            )}
          </div>
        ) : (
          overflow.map((it) => <Fragment key={it.value}>{it.node}</Fragment>)
        ))}
    </div>
  );

  if (!overflowing) return bar;
  return (
    <>
      {bar}
      {/* 칸 폭을 재는 보이지 않는 줄 — 마지막은 「더 보기」 단추 */}
      <div aria-hidden inert className="pointer-events-none invisible absolute size-0 overflow-hidden">
        <div ref={layer} className={cn('flex w-max items-center', gaps[gap])}>
          {overflow.map((it) => (
            <div key={it.value} className="flex shrink-0">
              {it.node}
            </div>
          ))}
          <div className="flex shrink-0">
            <IconButton label={t.more} icon={MoreHorizontal} variant="ghost" tabIndex={-1} />
          </div>
        </div>
      </div>
    </>
  );
}
