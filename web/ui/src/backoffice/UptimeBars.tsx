'use client';
import { useState, type KeyboardEvent } from 'react';
import { chartKey, toneClass } from '../lib/chart.ts';
import { cn } from '../lib/cn.ts';
import { formatPercent } from '../lib/format.ts';
import { fill, type UiText } from '../lib/uiText.ts';
import { useElementWidth } from '../lib/useElementWidth.ts';
import { useUiLocaleTag, useUiText } from '../theme/UiTextProvider.tsx';
import { ChartTooltip } from './ChartTooltip.tsx';

/** 하루 상태 — 정상 · 성능 저하 · 장애 · 기록 없음 */
export type UptimeStatus = 'ok' | 'degraded' | 'down' | 'none';

export interface UptimeDay {
  /** YYYY-MM-DD */
  date: string;
  status: UptimeStatus;
  /** 그날 가동률 0–1 — 주면 전체 가동률을 셈한다 */
  uptime?: number;
  /** 말풍선 · 숨은 표에 덧붙일 한 줄 (예: 음성 생성 지연) */
  note?: string;
}

// 상태 색은 그래프 계열 색과 같은 토큰 — 정상 success · 성능 저하 warning · 장애 danger, 기록 없음은 옅은 면
const statusClass: Record<UptimeStatus, string> = {
  ok: toneClass.success.bg,
  degraded: toneClass.warning.bg,
  down: toneClass.danger.bg,
  none: 'bg-surface-2',
};
const statusName = (t: UiText, s: UptimeStatus) => ({ ok: t.uptimeOk, degraded: t.uptimeDegraded, down: t.uptimeDown, none: t.uptimeNone })[s];

/** 상태별 날 수 */
export function uptimeCounts(days: readonly UptimeDay[]): Record<UptimeStatus, number> {
  const out: Record<UptimeStatus, number> = { ok: 0, degraded: 0, down: 0, none: 0 };
  for (const d of days) out[d.status]++;
  return out;
}

/** 가동률 평균 0–1 — 가동률이 있는 날만 센다. 하루도 없으면 null */
export function uptimeRateOf(days: readonly UptimeDay[]): number | null {
  const known = days.filter((d) => typeof d.uptime === 'number' && Number.isFinite(d.uptime));
  return known.length ? known.reduce((a, d) => a + d.uptime!, 0) / known.length : null;
}

export interface UptimeBarsProps {
  /** 서비스 이름 (예: 예약 앱) — 요약 문장 · 숨은 표의 제목이 된다 */
  label: string;
  /** 오래된 날부터 차례로 (보통 90일) */
  days: UptimeDay[];
  className?: string;
}

/**
 * 가동 막대 — 날마다 가는 막대 하나로 서비스 상태(정상 · 성능 저하 · 장애)를 늘어놓는다. 막대를 가리키거나 ←→ 키로 고르면 그날 상태가 뜨고,
 * 읽기 프로그램에는 「최근 90일 — 정상 88일 …」 요약과 날마다 상태를 표로 준다. 색만으로 알리지 않게 상태 이름을 말풍선 · 표에 적는다
 */
export function UptimeBars({ label, days, className }: UptimeBarsProps) {
  const t = useUiText();
  const locale = useUiLocaleTag();
  const [ref, w] = useElementWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const counts = uptimeCounts(days);
  const rate = uptimeRateOf(days);
  const rateText = rate === null ? null : fill(t.uptimeRate, { rate: formatPercent(rate, { locale, maximumFractionDigits: 2 }) });
  const summary = fill(t.uptimeSummary, { label, n: days.length, ok: counts.ok, degraded: counts.degraded, down: counts.down });
  const dayText = (date: string) => {
    const [y, m, d] = date.split('-').map(Number) as [number, number, number];
    return fill(t.dateYmd, { y, m, d });
  };
  const statusText = (d: UptimeDay) => (d.note ? `${statusName(t, d.status)} · ${d.note}` : statusName(t, d.status));
  const n = days.length;
  const cur = active !== null ? days[active] : undefined;

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') return setActive(null);
    const next = chartKey(e.key, active, n);
    if (next === undefined) return;
    e.preventDefault();
    setActive(next);
  };

  return (
    <div className={cn('min-w-0', className)}>
      <div className="mb-2 flex items-baseline justify-between gap-3 text-caption">
        <span className="font-semibold text-text">{label}</span>
        {rateText && <span className="text-text-muted tabular-nums">{rateText}</span>}
      </div>
      <div
        ref={ref}
        role="img"
        aria-label={`${summary}${rateText ? `, ${rateText}` : ''}. ${fill(t.uptimeHint, { label })}`}
        tabIndex={0}
        onKeyDown={onKey}
        onBlur={() => setActive(null)}
        onPointerLeave={() => setActive(null)}
        className="relative flex h-8 gap-0.5 rounded-sm outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus"
      >
        {days.map((d, i) => (
          <span
            key={d.date}
            data-day
            aria-hidden
            onPointerEnter={() => setActive(i)}
            className={cn('min-w-0 flex-1 rounded-full transition-opacity duration-fast ease-standard', statusClass[d.status], active !== null && active !== i && 'opacity-60')}
          />
        ))}
        {cur && w > 0 && (
          <ChartTooltip x={((active! + 0.5) / n) * w} y={36} above={-4} width={w} title={dayText(cur.date)}>
            <span className="flex items-center gap-1.5">
              <span className={cn('size-2 shrink-0 rounded-full', statusClass[cur.status])} />
              <span className="font-semibold">{statusName(t, cur.status)}</span>
              {cur.uptime !== undefined && <span className="ml-auto pl-3 text-text-muted tabular-nums">{formatPercent(cur.uptime, { locale, maximumFractionDigits: 2 })}</span>}
            </span>
            {cur.note && <span className="text-text-muted">{cur.note}</span>}
          </ChartTooltip>
        )}
      </div>
      {n > 0 && (
        <div aria-hidden className="mt-1.5 flex justify-between text-caption text-text-subtle tabular-nums">
          <span>{dayText(days[0]!.date)}</span>
          <span>{dayText(days[n - 1]!.date)}</span>
        </div>
      )}
      <div className="sr-only">
        <table>
          <caption>{summary}</caption>
          <thead>
            <tr>
              <th scope="col">{t.uptimeDate}</th>
              <th scope="col">{t.uptimeStatus}</th>
            </tr>
          </thead>
          <tbody>
            {days.map((d) => (
              <tr key={d.date}>
                <th scope="row">{dayText(d.date)}</th>
                <td>{statusText(d)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
