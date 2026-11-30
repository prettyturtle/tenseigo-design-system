'use client';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, type HTMLAttributes } from 'react';
import { IconButton } from '../actions/IconButton.tsx';
import { cn } from '../lib/cn.ts';
import { usePress } from '../lib/usePress.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { fill } from '../lib/uiText.ts';

export type PageSlot = number | 'start' | 'end';

/**
 * 보여 줄 쪽 번호 칸. 쪽이 많으면 처음 · 끝은 늘 두고 가운데를 「…」 로 줄이되, 칸 수는 언제나 `siblings * 2 + 5` 로 같다.
 * 그래서 번호를 옮겨도 이전 · 다음 버튼과 칸들이 제자리에 있다.
 */
export function paginationRange(page: number, count: number, siblings = 1): PageSlot[] {
  const slots = siblings * 2 + 5;
  const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  if (count <= slots) return range(1, count);
  const p = Math.min(Math.max(1, page), count);
  const edge = siblings * 2 + 3;
  if (p <= edge - siblings) return [...range(1, edge), 'end', count];
  if (p > count - edge + siblings + 1) return [1, 'start', ...range(count - edge + 1, count)];
  return [1, 'start', ...range(p - siblings, p + siblings), 'end', count];
}

export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  /** 지금 쪽 (1부터, 제어) */
  page?: number;
  /** 처음 쪽 (비제어) */
  defaultPage?: number;
  pageCount: number;
  onChange?: (page: number) => void;
  /** 지금 쪽 양옆에 보일 번호 수 */
  siblings?: number;
  /** pages = 번호 버튼 · compact = 「3 / 12」 (좁은 화면) */
  variant?: 'pages' | 'compact';
  /** 읽어 주는 이름 */
  label?: string;
}

function PageButton({ n, current, onChange }: { n: number; current: boolean; onChange: (page: number) => void }) {
  const { pressProps } = usePress<HTMLButtonElement>();
  const t = useUiText();
  return (
    <button
      type="button"
      aria-current={current ? 'page' : undefined}
      aria-label={fill(t.pageN, { n })}
      onClick={() => !current && onChange(n)}
      {...pressProps}
      className={cn(
        'hit-area pressable inline-grid h-(--pagination-item) min-w-(--pagination-item) shrink-0 cursor-pointer place-items-center rounded-md px-1 text-label tabular-nums select-none',
        'outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus',
        current ? 'bg-primary text-on-primary' : 'text-text hover:bg-surface-2',
      )}
    >
      {n}
    </button>
  );
}

/** 쪽 넘기기. 칸 수가 고정이라 쪽을 옮겨도 이웃 칸이 움직이지 않는다. */
export function Pagination({ page, defaultPage = 1, pageCount, onChange, siblings = 1, variant = 'pages', label, className, ...rest }: PaginationProps) {
  const t = useUiText();
  const [inner, setInner] = useState(defaultPage);
  const count = Math.max(1, pageCount);
  const p = Math.min(Math.max(1, page ?? inner), count);
  const go = (n: number) => {
    const next = Math.min(Math.max(1, n), count);
    if (page === undefined) setInner(next);
    onChange?.(next);
  };
  // 아주 좁은 칸에서는 번호 줄만 가로로 밀리고 이전·다음은 늘 보인다 (좁은 화면은 compact 를 권장)
  return (
    <nav aria-label={label ?? t.pageNav} className={cn('flex max-w-full items-center gap-1', className)} {...rest}>
      <IconButton label={t.prevPage} icon={ChevronLeft} disabled={p <= 1} onClick={() => go(p - 1)} />
      {variant === 'compact' ? (
        <span className="min-w-16 px-2 text-center text-label tabular-nums" aria-live="polite">
          {p} <span className="text-text-subtle">/ {count}</span>
        </span>
      ) : (
        <ul className="flex min-w-0 items-center gap-1 overflow-x-auto overflow-y-hidden py-1 [scrollbar-width:none]">
          {/* 칸 순서(i)로 key — 쪽을 옮겨도 칸 요소는 제자리에 있고 숫자만 바뀐다 */}
          {paginationRange(p, count, siblings).map((slot, i) =>
            typeof slot === 'number' ? (
              <li key={i}>
                <PageButton n={slot} current={slot === p} onChange={go} />
              </li>
            ) : (
              <li key={i} aria-hidden className="inline-grid h-(--pagination-item) min-w-(--pagination-item) place-items-center text-label text-text-subtle select-none">
                …
              </li>
            ),
          )}
        </ul>
      )}
      <IconButton label={t.nextPage} icon={ChevronRight} disabled={p >= count} onClick={() => go(p + 1)} />
    </nav>
  );
}
