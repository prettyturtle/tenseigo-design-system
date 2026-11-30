'use client';
import { useRef, useState, type HTMLAttributes, type MouseEvent, type PointerEvent } from 'react';
import { Toolbar } from '../actions/Toolbar.tsx';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface IndexBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect' | 'children'> {
  /** 위에서부터 놓을 색인 글자 (あかさたな… · ㄱㄴㄷ… · A–Z). 보이는 글자이자 onSelect 로 돌려주는 값 */
  keys: readonly string[];
  /** 글자를 누르거나 끌어 지나갈 때 — 목록을 그 구역으로 옮긴다 */
  onSelect: (key: string) => void;
  /** 지금 보고 있는 구역의 글자 — 진하게 표시 */
  current?: string;
  /** 항목이 없는 구역 — 흐리게, 고를 수 없음 (끌면 가장 가까운 글자로) */
  disabledKeys?: readonly string[];
  /** 읽어 주는 이름 (기본: 화면 언어 사전의 「색인」) */
  label?: string;
}

/** 막대 높이에서 손가락 자리(0~1)에 놓인 글자 번호. 빈 구역이면 가장 가까운 글자(같으면 위쪽), 고를 것이 없으면 -1 */
export function indexBarPick(ratio: number, keys: readonly string[], disabledKeys: readonly string[] = []): number {
  const n = keys.length;
  const off = new Set(disabledKeys);
  const at = Math.min(n - 1, Math.max(0, Math.floor(ratio * n)));
  for (let d = 0; d < n; d++) {
    if (at - d >= 0 && !off.has(keys[at - d]!)) return at - d;
    if (at + d < n && !off.has(keys[at + d]!)) return at + d;
  }
  return -1;
}

// 끌기를 마친 직후 같은 글자에서 오는 click 은 같은 누름이다 — 키보드 · 보조 기술의 click 만 따로 받는다
const SAME_PRESS_MS = 300;

/**
 * 긴 목록 옆 세로 색인. 글자를 누르거나 막대 위를 끌면 그 구역으로 가고, 끄는 동안 옆에 큰 글자 말풍선이 뜬다.
 * 키보드는 세로 도구 막대(APG Toolbar) — 탭 멈춤 하나, ↑↓ · Home · End 로 글자 사이를 옮기고 Enter · Space 로 간다.
 */
export function IndexBar({ keys, onSelect, current, disabledKeys = [], label, className, ...rest }: IndexBarProps) {
  const t = useUiText();
  const strip = useRef<HTMLDivElement | null>(null);
  const [bubble, setBubble] = useState<number | null>(null);
  const last = useRef(-1);
  const pointer = useRef<number | null>(null);
  const releasedAt = useRef(-Infinity);
  const off = new Set(disabledKeys);

  const go = (i: number) => {
    if (i < 0 || i === last.current) return;
    last.current = i;
    haptic('selection');
    onSelect(keys[i]!);
  };
  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const r = strip.current?.getBoundingClientRect();
    if (!r || r.height <= 0) return;
    const i = indexBarPick((e.clientY - r.top) / r.height, keys, disabledKeys);
    if (i < 0) return;
    setBubble(i);
    go(i);
  };
  const end = (e: PointerEvent<HTMLDivElement>) => {
    if (pointer.current !== e.pointerId) return;
    pointer.current = null;
    releasedAt.current = e.timeStamp;
    setBubble(null);
  };
  const onClick = (e: MouseEvent<HTMLButtonElement>, i: number) => {
    // detail 0 = 키보드 · 보조 기술이 낸 click — 늘 받는다
    if (e.detail > 0 && e.timeStamp - releasedAt.current < SAME_PRESS_MS) return;
    last.current = -1;
    go(i);
  };

  return (
    <Toolbar
      ref={strip}
      label={label ?? t.indexBarLabel}
      orientation="vertical"
      onPointerDown={(e) => {
        if (e.button !== 0 || pointer.current !== null) return;
        pointer.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        last.current = -1;
        pick(e);
      }}
      onPointerMove={(e) => pointer.current === e.pointerId && pick(e)}
      onPointerUp={end}
      onPointerCancel={end}
      {...rest}
      // 끄는 동안 화면이 같이 굴러가지 않게(touch-none). 폭은 누르는 영역 44, 높이는 글자만큼이고 놓인 칸이 낮으면 글자가 고르게 줄어든다
      className={cn('relative max-h-full w-(--size-touch) touch-none py-1 select-none', className)}
    >
      {keys.map((key, i) => (
        <button
          key={key}
          type="button"
          disabled={off.has(key)}
          aria-current={key === current ? 'true' : undefined}
          onClick={(e) => onClick(e, i)}
          className={cn(
            'flex min-h-0 shrink basis-4 cursor-pointer items-center justify-center rounded-sm text-caption font-semibold',
            'outline-offset-0 focus-visible:outline-2 focus-visible:outline-focus disabled-state disabled:pointer-events-none',
            key === current ? 'text-accent-strong' : 'text-text-muted',
          )}
        >
          {key}
        </button>
      ))}
      {bubble !== null && (
        // 보여 주기만 한다 — 읽어 주는 것은 버튼 글자, 옮겨 간 목록이 결과
        <span
          aria-hidden="true"
          data-index-bubble=""
          className="pointer-events-none absolute right-full mr-2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-accent-strong text-title text-on-accent shadow-2"
          style={{ top: `${((bubble + 0.5) / keys.length) * 100}%` }}
        >
          {keys[bubble]}
        </span>
      )}
    </Toolbar>
  );
}
