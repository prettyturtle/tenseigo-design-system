'use client';
import { motion } from 'motion/react';
import { useId, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { Icon, type LucideIcon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { rovingIndex } from '../lib/roving.ts';
import { useHydrated } from '../lib/useHydrated.ts';
import { useSnapPager } from '../lib/useSnapPager.ts';
import { usePress } from '../lib/usePress.ts';

export interface TabItem {
  id: string;
  label: string;
  icon?: LucideIcon;
  /** 개수 (라벨 뒤 작은 숫자) */
  count?: number;
  disabled?: boolean;
  /** 패널 내용. 없으면 탭 줄만 그리고 패널은 부모가 그린다 */
  content?: ReactNode;
}

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  items: TabItem[];
  /** 지금 탭 id (제어) */
  value?: string;
  /** 처음 탭 id (비제어) — 기본은 첫 탭 */
  defaultValue?: string;
  onChange?: (id: string) => void;
  /** underline = 밑줄 (화면 안 구역) · soft = 옅은 알약 (카드 안, 좁은 곳) */
  variant?: 'underline' | 'soft';
  /** 탭이 줄을 꽉 채운다 (같은 너비) */
  fill?: boolean;
  /** 읽어 주는 이름 */
  label: string;
  /** 패널을 옆으로 밀어 넘긴다 — 넘긴 패널의 탭이 골라지고, 탭을 고르면 그 패널로 미끄러진다. 패널이 있을 때만 */
  swipeable?: boolean;
}

const tabCls = {
  underline: (on: boolean) => cn('h-(--tabs-height) px-3', on ? 'text-text' : 'text-text-muted hover:text-text'),
  soft: (on: boolean) => cn('hit-area h-(--tabs-soft-height) rounded-full px-4', on ? 'text-accent-strong' : 'text-text-muted hover:text-text'),
};

function Tab({
  item,
  selected,
  variant,
  fill,
  layoutId,
  ids,
  onSelect,
  onKeyDown,
}: {
  item: TabItem;
  selected: boolean;
  variant: 'underline' | 'soft';
  fill: boolean;
  layoutId: string;
  ids: { tab: string; panel?: string };
  onSelect: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
}) {
  const m = useMotionTokens();
  const { pressProps } = usePress<HTMLButtonElement>({ onKeyDown, disabled: item.disabled });
  const indicator =
    variant === 'underline' ? 'absolute inset-x-2 bottom-0 h-(--tabs-indicator) rounded-full bg-accent-strong' : 'absolute inset-0 rounded-full bg-accent-soft';
  return (
    <button
      type="button"
      role="tab"
      id={ids.tab}
      aria-selected={selected}
      aria-controls={ids.panel}
      tabIndex={selected ? 0 : -1}
      disabled={item.disabled}
      onClick={onSelect}
      {...pressProps}
      className={cn(
        'pressable relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 text-label whitespace-nowrap select-none',
        'outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus',
        'disabled-state',
        fill && 'flex-1',
        tabCls[variant](selected),
      )}
    >
      {m.reduced ? (
        <span aria-hidden className={cn(indicator, 'transition-opacity duration-base ease-standard', !selected && 'opacity-0')} />
      ) : (
        selected && <motion.span aria-hidden layoutId={layoutId} transition={m.spring('snappy')} className={indicator} />
      )}
      {item.icon && <Icon icon={item.icon} size={16} className="relative" />}
      <span className="relative">{item.label}</span>
      {item.count !== undefined && <span className="relative text-caption text-text-subtle tabular-nums">{item.count}</span>}
    </button>
  );
}

/** 고른 탭 — 없는 id·꺼진 탭·값 없음이면 첫 켜진 탭 (탭이 나중에 도착해도 Tab 으로 갈 탭이 늘 하나 있다) */
export function resolveTabValue(items: TabItem[], value: string | undefined): string | undefined {
  return items.some((i) => i.id === value && !i.disabled) ? value : items.find((i) => !i.disabled)?.id;
}

/**
 * 같은 화면 안 구역 바꾸기. 표시는 matchedGeometry 처럼 고른 탭으로 미끄러진다.
 * 패널은 한 칸에 겹쳐 두고 고른 것만 보여 — 탭을 바꿔도 아래 내용이 들썩이지 않는다 (높이 = 가장 큰 패널).
 */
export function Tabs({ items, value: valueProp, defaultValue, onChange: onChangeProp, variant = 'underline', fill = false, label, swipeable = false, className, ...rest }: TabsProps) {
  const base = useId();
  const [inner, setInner] = useState(defaultValue);
  const value = resolveTabValue(items, valueProp ?? inner);
  const onChange = (id: string) => {
    haptic('selection');
    if (valueProp === undefined) setInner(id);
    onChangeProp?.(id);
  };
  const listRef = useRef<HTMLDivElement>(null);
  const enabled = items.filter((i) => !i.disabled);
  const hasPanels = items.some((i) => i.content !== undefined);
  const ids = (id: string) => ({ tab: `${base}-tab-${id}`, panel: hasPanels ? `${base}-panel-${id}` : undefined });
  const swipe = swipeable && hasPanels;
  const m = useMotionTokens();
  const hydrated = useHydrated();
  const selectedIndex = items.findIndex((i) => i.id === value);
  // 탭을 눌러 굴리는 중에는 지나가는 패널을 고른 것으로 치지 않는다(guard). 처음 자리는 바로, 그 뒤는 미끄러지게 (동작 줄이기면 바로)
  const { track, page } = useSnapPager({
    count: items.length,
    index: selectedIndex,
    enabled: swipe && hydrated,
    behavior: m.reduced ? 'instant' : 'smooth',
    guard: true,
    onPage: (i) => {
      const item = items[i];
      if (item && !item.disabled && item.id !== value) onChange(item.id);
    },
  });

  const move = (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = enabled.findIndex((t) => t.id === value);
    const j = rovingIndex(e.key, i, enabled.length, { orientation: 'horizontal' });
    const next = j === null ? undefined : enabled[j];
    if (!next) return;
    e.preventDefault();
    onChange(next.id);
    listRef.current?.querySelector<HTMLButtonElement>(`#${CSS.escape(ids(next.id).tab)}`)?.focus();
  };

  return (
    <div className={cn('min-w-0', className)} {...rest}>
      <div
        ref={listRef}
        role="tablist"
        aria-label={label}
        className={cn(
          'flex min-w-0 overflow-x-auto overflow-y-hidden [scrollbar-width:none]',
          variant === 'underline' ? 'border-b border-border' : 'gap-1 py-1',
        )}
      >
        {items.map((item) => (
          <Tab
            key={item.id}
            item={item}
            selected={item.id === value}
            variant={variant}
            fill={fill}
            layoutId={`${base}-ind`}
            ids={ids(item.id)}
            onSelect={() => item.id !== value && onChange(item.id)}
            onKeyDown={move}
          />
        ))}
      </div>
      {swipe && (
        // 넘길 때 옆 패널이 보여야 해서 겹치지 않고 가로로 늘어놓는다. 높이는 그대로 가장 큰 패널 (flex 가 늘림).
        // 안쪽 space.1 · 바깥 −space.1 은 포커스 윤곽이 잘리지 않을 자리, 패널 사이 space.2 는 그 자리로 옆 패널이 비치지 않게
        <div
          ref={track}
          className="relative mt-3 -mx-1 -mb-1 flex snap-x snap-mandatory gap-2 overflow-x-auto overflow-y-hidden overscroll-x-contain scroll-px-1 p-1 [scrollbar-width:none]"
        >
          {items.map((item, i) => {
            const on = item.id === value;
            return (
              <div
                key={item.id}
                ref={page(i)}
                data-index={i}
                role="tabpanel"
                id={ids(item.id).panel}
                aria-labelledby={ids(item.id).tab}
                tabIndex={on ? 0 : -1}
                inert={!on}
                hidden={item.disabled}
                className={cn(
                  'min-w-0 shrink-0 basis-full snap-start snap-always rounded-md outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus',
                  // 서버 그림은 스크롤 자리를 옮길 수 없어 고른 패널을 맨 앞에 세운다 — 화면이 뜨면 제자리로 두고 그 자리로 굴린다
                  !hydrated && on && 'order-first',
                )}
              >
                {item.content}
              </div>
            );
          })}
        </div>
      )}
      {hasPanels && !swipe && (
        <div className="grid pt-4">
          {items.map((item) => {
            const on = item.id === value;
            return (
              <div
                key={item.id}
                role="tabpanel"
                id={ids(item.id).panel}
                aria-labelledby={ids(item.id).tab}
                tabIndex={on ? 0 : -1}
                inert={!on}
                className={cn(
                  'min-w-0 [grid-area:1/1] rounded-md outline-offset-2 transition-opacity duration-base ease-standard focus-visible:outline-2 focus-visible:outline-focus',
                  on ? 'opacity-100' : 'invisible opacity-0',
                )}
              >
                {item.content}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
