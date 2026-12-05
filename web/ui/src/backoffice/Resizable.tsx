'use client';
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { useControllable } from '../inputs/hooks.ts';
import { cn } from '../lib/cn.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface ResizablePanel {
  id: string;
  content: ReactNode;
  /** 가장 작은 크기 (%) — 기본 10. Enter 로 접으면 이 크기가 된다 */
  minSize?: number;
  /** 가장 큰 크기 (%) — 기본 90 */
  maxSize?: number;
  /** 패널의 읽어 주는 이름 (예: 장면 목록) */
  label?: string;
  /**
   * stackBelow 로 위아래로 쌓였을 때의 높이 (숫자는 px, 문자열은 CSS 길이 — 예: '70dvh'). 주면 그 높이에 맞추고 안에서 스크롤한다.
   * 칸 높이에 맞춰 채우거나 안에서 스크롤하는 내용(맨 아래로 스크롤하는 ChatThread · 보이는 행만 그리는 표 · h-full 로 채우는 내용)에 준다 — 없으면 쌓였을 때 높이가 내용 길이라 무너지거나 행을 다 그린다. 없으면 첫 패널은 화면 높이의 40% 까지, 나머지는 내용 길이대로
   */
  stackedHeight?: number | string;
}

export interface ResizableProps {
  panels: ResizablePanel[];
  /** horizontal = 좌우로 나란히 (목록 | 상세) · vertical = 위아래 */
  direction?: 'horizontal' | 'vertical';
  /** 패널 크기(%, 합 100) — 제어 */
  sizes?: number[];
  /** 처음 크기. 기본은 똑같이 나눔. 서버 첫 화면도 이 값으로 그린다 */
  defaultSizes?: number[];
  onSizesChange?: (sizes: number[]) => void;
  /** 주면 크기를 브라우저에 저장했다가 다음에 연다 (화면이 뜬 뒤에 적용) */
  storageKey?: string;
  /** 가르는 손잡이의 읽어 주는 이름 */
  handleLabel?: string;
  /**
   * 좌우 배치(horizontal)를, 가장 가까운 @container 칸(AdminShell 의 틀 등)의 폭이 이 breakpoint 보다 좁으면 위아래로 쌓는다.
   * 쌓이면 손잡이를 숨기고(Tab · 읽어 주기에서도 빠짐), 첫 패널은 높이를 묶어 안에서 스크롤, 나머지는 내용 길이대로 이어진다. 크기(%)는 그대로 두었다가 넓어지면 돌아온다.
   * 없으면 쌓지 않는다. 위에 @container 칸이 없으면 쌓이지 않고, 사이에 다른 @container 칸(FormSection · DataTable 등)이 있으면 그 칸 폭으로 잰다
   */
  stackBelow?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const MIN = 10;
const MAX = 90;
const STEP = 2;
const BIG_STEP = 10;

// 기준 폭은 breakpoint 토큰 값 — px 라 글자 크기 설정과 무관하게 AdminShell(@min-[1024px]) 과 같은 폭에서 바뀐다.
// Tailwind 가 소스에서 클래스를 찾으므로 폭마다 글자 그대로 적는다. !important 는 className 의 높이와 패널의 inline flex 를 이기기 위해서다.
// min-h-auto 는 flex-1 로 놓인 틀(기본 min-h-0)이 남은 높이로 줄어 쌓인 패널이 틀 밖으로 넘치지 않게 한다
const STACK = {
  sm: { root: '@max-[640px]:h-auto! @max-[640px]:min-h-auto @max-[640px]:flex-col', handle: '@max-[640px]:hidden', panel: '@max-[640px]:flex-none!', first: '@max-[640px]:max-h-[40dvh]', fixed: '@max-[640px]:h-(--stacked-height)', rest: '@max-[640px]:border-t @max-[640px]:border-border' },
  md: { root: '@max-[768px]:h-auto! @max-[768px]:min-h-auto @max-[768px]:flex-col', handle: '@max-[768px]:hidden', panel: '@max-[768px]:flex-none!', first: '@max-[768px]:max-h-[40dvh]', fixed: '@max-[768px]:h-(--stacked-height)', rest: '@max-[768px]:border-t @max-[768px]:border-border' },
  lg: { root: '@max-[1024px]:h-auto! @max-[1024px]:min-h-auto @max-[1024px]:flex-col', handle: '@max-[1024px]:hidden', panel: '@max-[1024px]:flex-none!', first: '@max-[1024px]:max-h-[40dvh]', fixed: '@max-[1024px]:h-(--stacked-height)', rest: '@max-[1024px]:border-t @max-[1024px]:border-border' },
  xl: { root: '@max-[1280px]:h-auto! @max-[1280px]:min-h-auto @max-[1280px]:flex-col', handle: '@max-[1280px]:hidden', panel: '@max-[1280px]:flex-none!', first: '@max-[1280px]:max-h-[40dvh]', fixed: '@max-[1280px]:h-(--stacked-height)', rest: '@max-[1280px]:border-t @max-[1280px]:border-border' },
} as const;

const bounds = (p: ResizablePanel | undefined) => ({ min: p?.minSize ?? MIN, max: p?.maxSize ?? MAX });
const round = (n: number) => Math.round(n * 100) / 100;

/** 손잡이 index(앞 패널 index) 를 delta(%) 만큼 옮긴 크기 — 앞뒤 두 패널만 바뀌고, 둘 다 최소·최대 안에 머문다 */
export function resizePair(sizes: readonly number[], index: number, delta: number, panels: readonly Pick<ResizablePanel, 'minSize' | 'maxSize'>[] = []): number[] {
  const a = sizes[index];
  const b = sizes[index + 1];
  if (a === undefined || b === undefined) return sizes.slice();
  const pa = bounds(panels[index] as ResizablePanel);
  const pb = bounds(panels[index + 1] as ResizablePanel);
  const total = a + b;
  const lo = Math.max(pa.min, total - pb.max);
  const hi = Math.min(pa.max, total - pb.min);
  const next = Math.min(hi, Math.max(lo, a + delta));
  const out = sizes.slice();
  out[index] = round(next);
  out[index + 1] = round(total - next);
  return out;
}

/** 저장해 둔 크기를 믿을 수 있으면 돌려준다 — 개수가 같고, 숫자이고, 합이 100 근처일 때만 */
export function parseSizes(raw: string | null, count: number): number[] | null {
  if (!raw) return null;
  try {
    const v: unknown = JSON.parse(raw);
    if (!Array.isArray(v) || v.length !== count || !v.every((n) => typeof n === 'number' && Number.isFinite(n) && n >= 0)) return null;
    const sum = (v as number[]).reduce((s, n) => s + n, 0);
    return Math.abs(sum - 100) < 0.5 ? (v as number[]) : null;
  } catch {
    return null;
  }
}

/** 키 하나로 바뀌는 앞 패널 크기의 차이(%). 방향에 맞지 않는 화살표·다른 키면 null. Home·End 는 최소·최대까지 */
export function keyDelta(key: string, shift: boolean, direction: 'horizontal' | 'vertical'): number | 'min' | 'max' | null {
  const step = shift ? BIG_STEP : STEP;
  const [less, more] = direction === 'horizontal' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
  if (key === less) return -step;
  if (key === more) return step;
  if (key === 'Home') return 'min';
  if (key === 'End') return 'max';
  return null;
}

/**
 * 끌 수 있는 손잡이로 나눈 패널 (목록 | 상세). 크기는 %, 패널마다 최소·최대가 있다.
 * 손잡이는 WAI-ARIA 창 나누기(window splitter): 화살표로 조절, Home·End 로 끝까지, Enter 로 앞 패널을 접고 다시 편다.
 */
export function Resizable({ panels, direction = 'horizontal', sizes: sizesProp, defaultSizes, onSizesChange, storageKey, handleLabel, stackBelow, className }: ResizableProps) {
  const t = useUiText();
  const id = useId();
  const even = panels.map(() => round(100 / panels.length));
  const [sizes, setSizes] = useControllable(sizesProp, defaultSizes ?? even, onSizesChange);
  const root = useRef<HTMLDivElement>(null);
  const drag = useRef<{ index: number; start: number; startSizes: number[]; length: number; pointer: number; last?: number[] } | null>(null);
  const restore = useRef(new Map<number, number>());
  const horizontal = direction === 'horizontal';
  // 쌓기는 CSS 로만 — 손잡이가 display:none 이라 쌓인 동안은 누를 수도 없고 크기(storageKey)도 바뀌지 않는다
  const stack = horizontal && stackBelow ? STACK[stackBelow] : undefined;
  // 지금 쌓였는지는 컨테이너 쿼리가 정해서 화면이 뜬 뒤에야 안다 — 서버와 첫 그림은 나란히(false)로 같게 두고, 틀의 flex 방향을 읽어 맞춘다
  const [stacked, setStacked] = useState(false);
  useEffect(() => {
    const el = root.current;
    if (!stack || !el) return;
    const check = () => setStacked(getComputedStyle(el).flexDirection === 'column');
    check();
    // ResizeObserver 가 없는 곳(jsdom 테스트 등)에서는 첫 판정만 하고 따라가지 않는다
    if (typeof ResizeObserver !== 'function') return;
    const ro = new ResizeObserver(check);
    ro.observe(el);
    // 쿼리가 재는 칸(가장 가까운 @container)도 본다 — 틀 폭이 고정이면 틀만 봐서는 넘어가는 순간을 놓친다
    let box = el.parentElement;
    while (box && !/size/.test(getComputedStyle(box).containerType)) box = box.parentElement;
    if (box) ro.observe(box);
    return () => ro.disconnect();
  }, [stack]);

  // 저장한 크기는 화면이 뜬 뒤에만 읽는다 — 서버와 첫 그림은 defaultSizes 로 같다
  useEffect(() => {
    if (!storageKey) return;
    let saved: number[] | null = null;
    try {
      saved = parseSizes(localStorage.getItem(storageKey), panels.length);
    } catch {
      /* 저장소를 막은 브라우저 — 기본 크기 그대로 */
    }
    if (saved) setSizes(saved);
    // 처음 한 번만
  }, [storageKey]);
  const save = (next: number[]) => {
    if (!storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* 저장하지 못해도 크기 조절은 된다 */
    }
  };
  const persist = (next: number[]) => {
    setSizes(next);
    save(next);
  };
  // 끄는 동안은 그리기만 하고, 손을 뗄 때 한 번 저장한다 (움직일 때마다 저장소에 쓰지 않게)
  const endDrag = () => {
    const d = drag.current;
    drag.current = null;
    if (d?.last) save(d.last);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>, index: number) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const box = root.current!.getBoundingClientRect();
    const handles = [...root.current!.querySelectorAll<HTMLElement>(':scope > [role="separator"]')].reduce((s, h) => s + (horizontal ? h.offsetWidth : h.offsetHeight), 0);
    drag.current = { index, start: horizontal ? e.clientX : e.clientY, startSizes: sizes.slice(), length: (horizontal ? box.width : box.height) - handles, pointer: e.pointerId };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.pointer !== e.pointerId || d.length <= 0) return;
    const delta = (((horizontal ? e.clientX : e.clientY) - d.start) / d.length) * 100;
    d.last = resizePair(d.startSizes, d.index, delta, panels);
    setSizes(d.last);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>, index: number) => {
    const cur = sizes[index]!;
    const { min, max } = bounds(panels[index]);
    if (e.key === 'Enter') {
      e.preventDefault();
      const back = restore.current.get(index);
      if (cur > min) {
        restore.current.set(index, cur);
        persist(resizePair(sizes, index, min - cur, panels));
      } else if (back !== undefined) {
        restore.current.delete(index);
        persist(resizePair(sizes, index, back - cur, panels));
      }
      return;
    }
    const d = keyDelta(e.key, e.shiftKey, direction);
    if (d === null) return;
    e.preventDefault();
    persist(resizePair(sizes, index, d === 'min' ? min - cur : d === 'max' ? max - cur : d, panels));
  };

  return (
    <div ref={root} className={cn('flex min-h-0 min-w-0', horizontal ? 'flex-row' : 'flex-col', stack?.root, className)}>
      {panels.map((p, i) => {
        const panelId = `${id}-${i}`;
        const flex = `${sizes[i] ?? 0} 1 0%`;
        const fixed = stack && p.stackedHeight !== undefined;
        // 쌓였을 때 높이를 묶어 스크롤하는 칸은 키보드로도 스크롤하게 포커스를 받는다 (Safari 는 스크롤 칸을 저절로 포커스 대상으로 만들지 않는다).
        // 나란히 놓였을 때는 Tab 이 멈추지 않게 -1 — 속성을 아예 빼면 그 칸에 포커스가 있던 채로 넓어질 때 Safari 가 포커스를 body 로 떨군다
        const bounded = stack && (fixed || (i === 0 && panels.length > 1));
        const scrollStop = stacked && bounded;
        return [
          i > 0 && (
            <div
              key={`${p.id}-handle`}
              role="separator"
              tabIndex={0}
              aria-label={handleLabel ?? t.resizeHandle}
              aria-controls={`${id}-${i - 1}`}
              // 창 나누기의 값은 앞 패널 크기 — 좌우 배치면 손잡이 선은 세로다
              aria-orientation={horizontal ? 'vertical' : 'horizontal'}
              aria-valuenow={Math.round(sizes[i - 1] ?? 0)}
              aria-valuemin={bounds(panels[i - 1]).min}
              aria-valuemax={bounds(panels[i - 1]).max}
              onPointerDown={(e) => onPointerDown(e, i - 1)}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onKeyDown={(e) => onKeyDown(e, i - 1)}
              className={cn(
                'group relative z-10 flex shrink-0 touch-none items-center justify-center outline-none select-none',
                horizontal ? 'w-2 cursor-col-resize self-stretch' : 'h-2 cursor-row-resize',
                stack?.handle,
              )}
            >
              <span
                aria-hidden
                className={cn(
                  'rounded-full bg-border transition-colors duration-fast ease-standard group-hover:bg-border-strong group-focus-visible:bg-focus group-active:bg-accent-strong',
                  'group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-focus',
                  horizontal ? 'h-full w-px' : 'h-px w-full',
                )}
              />
            </div>
          ),
          <section
            key={p.id}
            id={panelId}
            aria-label={p.label}
            style={fixed ? ({ flex, '--stacked-height': typeof p.stackedHeight === 'number' ? `${p.stackedHeight}px` : p.stackedHeight } as CSSProperties) : { flex }}
            tabIndex={bounded ? (scrollStop ? 0 : -1) : undefined}
            className={cn(
              'min-h-0 min-w-0 overflow-auto',
              scrollStop && 'focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-focus',
              stack?.panel,
              fixed ? stack?.fixed : i === 0 && panels.length > 1 && stack?.first,
              i > 0 && stack?.rest,
            )}
          >
            {p.content}
          </section>,
        ];
      })}
    </div>
  );
}
