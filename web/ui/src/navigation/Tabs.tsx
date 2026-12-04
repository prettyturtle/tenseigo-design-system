'use client';
import { animate, motion } from 'motion/react';
import { useEffect, useId, useLayoutEffect, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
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
  /**
   * 패널 자리의 높이. tallest = 가장 큰 패널 (탭을 바꿔도 아래가 들썩이지 않음) · selected = 고른 패널만 (길이 차이가 큰 패널 — 짧은 탭 아래가 비지 않음).
   * selected 는 높이가 스프링으로 바뀐다. swipeable 이면 쓰지 않는다
   */
  panelHeight?: 'tallest' | 'selected';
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
 * 패널은 한 칸에 겹쳐 두고 고른 것만 보여 — 탭을 바꿔도 아래 내용이 들썩이지 않는다 (높이 = 가장 큰 패널, panelHeight='selected' 면 고른 패널).
 */
export function Tabs({
  items,
  value: valueProp,
  defaultValue,
  onChange: onChangeProp,
  variant = 'underline',
  fill = false,
  label,
  swipeable = false,
  panelHeight = 'tallest',
  className,
  ...rest
}: TabsProps) {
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
  const fit = hasPanels && !swipe && panelHeight === 'selected';
  const m = useMotionTokens();
  const hydrated = useHydrated();
  const panelsRef = useRef<HTMLDivElement>(null);
  const lastHeight = useRef(0);
  const shownValue = useRef(value);
  // 값 animate 로 높이를 직접 쓴다 — 요소 animate(el, …) 는 stop() 뒤에도 한 프레임을 더 써서 지운 인라인 높이를 되살리고,
  // useElementAnimate 는 끝난 움직임만 목록에서 지워 도중에 멈춘 것이 쌓인다
  const anim = useRef<{ stop: () => void } | null>(null);
  useEffect(() => () => anim.current?.stop(), []);
  // 패널 안 내용이 자라고 줄어도 「바꾸기 직전 높이」가 맞게 늘 적어 둔다 (움직이는 중의 높이는 도중 값이라 빼고)
  useEffect(() => {
    const el = panelsRef.current;
    if (!fit || !el) return;
    const ro = new ResizeObserver(() => {
      if (!anim.current) lastHeight.current = el.offsetHeight;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [fit]);
  // selected: 탭을 바꾸면 직전 높이 → 새 패널 높이로 스프링 (동작 줄이기면 바로). 그리기 전에 시작 높이를 건다 — 새 높이가 한 프레임 번쩍이지 않게
  useLayoutEffect(() => {
    const el = panelsRef.current;
    const changed = shownValue.current !== value;
    shownValue.current = value;
    // 도중 값은 계산된 높이로 읽는다 — getBoundingClientRect 는 확대 · 축소된 조상 안에서 배율이 곱해져 튄다
    const start = anim.current && el ? parseFloat(getComputedStyle(el).height) : lastHeight.current;
    anim.current?.stop();
    anim.current = null;
    if (el) {
      el.style.height = '';
      el.style.overflowY = '';
    }
    if (!fit || !el) {
      lastHeight.current = 0;
      return;
    }
    const to = el.offsetHeight;
    lastHeight.current = to;
    // 탭이 실제로 바뀐 때만 — selected 를 도중에 켠 것만으로는 움직이지 않는다
    if (!changed || m.reduced || start <= 0 || Math.abs(start - to) <= 0.5) return;
    // 자라는 동안 새 패널이 아래로 비어져 나오지 않게 움직이는 동안만 세로로 자른다 — 좌우는 두어 카드 그림자 · 포커스 테두리가 잘리지 않게
    el.style.overflowY = 'clip';
    el.style.height = `${start}px`;
    let live = true;
    const c = animate(start, to, {
      ...m.spring('gentle'),
      onUpdate: (v) => {
        if (live) el.style.height = `${v}px`;
      },
    });
    anim.current = {
      stop: () => {
        live = false;
        c.stop();
      },
    };
    void c.then(() => {
      if (!live) return;
      live = false;
      anim.current = null;
      el.style.height = '';
      el.style.overflowY = '';
      lastHeight.current = el.offsetHeight;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 탭이 바뀔 때만 움직인다 (내용이 자라는 것은 ResizeObserver 가 적는다)
  }, [value, fit]);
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
        <div ref={panelsRef} className="grid pt-4">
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
                  // selected: 고르지 않은 패널은 높이 0 으로 접어 자리를 내준다. display none(hidden)이 아니라서 안쪽 부품의 크기 재기 · scrollTo 가 그대로 돈다
                  on ? 'opacity-100' : cn('invisible opacity-0', fit && 'h-0 overflow-hidden'),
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
