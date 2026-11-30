import type { ReactNode } from 'react';
import { Link } from '../actions/Link.tsx';
import { cn } from '../lib/cn.ts';
import { toneClass, type ChartTone } from '../lib/chart.ts';
import { formatNumber } from '../lib/format.ts';

export interface BarListItem {
  label: string;
  value: number;
  /** 누르면 갈 곳 (그 어휘의 상세 화면 등) */
  href?: string;
  /** 줄 하나만 다른 색으로 */
  tone?: ChartTone;
  /** 글자 언어 (일본어 낱말이면 'ja') */
  lang?: string;
  /** 같은 이름이 여럿일 때 줄을 가리는 키 (없으면 label) */
  id?: string;
}

export interface RankedBar extends BarListItem {
  rank: number;
  /** 막대 길이 (가장 큰 값 = 1) */
  ratio: number;
}

/** 큰 값부터 순위를 매기고 limit 개만 — 값이 같으면 같은 순위(1 · 2 · 2 · 4). sort=false 면 받은 차례 그대로 */
export function rankBars(items: readonly BarListItem[], { limit = 10, sort = true }: { limit?: number; sort?: boolean } = {}): RankedBar[] {
  const list = sort ? [...items].sort((a, b) => b.value - a.value) : [...items];
  const top = list.slice(0, Math.max(0, limit));
  const max = Math.max(0, ...top.map((x) => x.value));
  let rank = 0;
  return top.map((x, i) => {
    if (!sort || i === 0 || x.value !== top[i - 1]!.value) rank = i + 1;
    return { ...x, rank, ratio: max > 0 ? Math.max(0, x.value) / max : 0 };
  });
}

export interface BarListProps {
  /** 목록 이름 (「많이 틀린 단어 Top 10」) — 읽어 주는 이름 */
  label: string;
  items: BarListItem[];
  /** 보일 줄 수 (기본 10) */
  limit?: number;
  /** 큰 값부터 줄 세우기 (기본 true). false 면 받은 차례 그대로 */
  sort?: boolean;
  /** 수 글자 — 없으면 locale 로 자릿수 쉼표 */
  format?: (n: number) => string;
  /** format 이 없을 때 쓰는 언어 (기본 ko-KR) */
  locale?: string;
  /** 줄 앞 순위 숫자 (기본 true) */
  showRank?: boolean;
  tone?: ChartTone;
  /** 줄이 없을 때 */
  empty?: ReactNode;
  className?: string;
}

/**
 * 순위 막대 목록 — 이름 · 값 · 길이가 값에 비례하는 막대 한 줄씩. 이름에 링크를 걸 수 있다.
 * 순서 있는 목록(ol)이라 읽기 프로그램이 「10개 중 1번째」로 읽고, 값은 글자로 늘 보인다
 */
export function BarList({ label, items, limit = 10, sort = true, format, locale = 'ko-KR', showRank = true, tone = 'accent', empty, className }: BarListProps) {
  const rows = rankBars(items, { limit, sort });
  const num = format ?? ((n: number) => formatNumber(n, { locale, maximumFractionDigits: 1 }));
  if (rows.length === 0) return empty ? <div className={cn('py-4 text-center text-caption text-text-muted', className)}>{empty}</div> : null;
  return (
    <ol aria-label={label} className={cn('flex min-w-0 flex-col gap-3', className)}>
      {rows.map((r) => (
        <li key={r.id ?? r.label} className="flex min-w-0 items-start gap-3">
          {showRank && <span className="w-6 shrink-0 pt-px text-right text-caption font-semibold text-text-subtle tabular-nums">{r.rank}</span>}
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex min-w-0 items-baseline justify-between gap-3 text-label">
              <span lang={r.lang} className="min-w-0 truncate text-text">
                {r.href ? <Link href={r.href}>{r.label}</Link> : r.label}
              </span>
              <span className="shrink-0 font-semibold text-text tabular-nums">{num(r.value)}</span>
            </div>
            <div aria-hidden className="h-2 w-full overflow-hidden rounded-full bg-surface-2">
              <div className={cn('h-full rounded-full', toneClass[r.tone ?? tone].bg)} style={{ width: `${r.ratio * 100}%` }} />
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
