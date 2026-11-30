'use client';
import { Chip } from '../inputs/Chip.tsx';
import { SERIES_DASH, toneClass, type ChartTone } from '../lib/chart.ts';
import { cn } from '../lib/cn.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface ChartLegendItem {
  name: string;
  tone: ChartTone;
  /** 선 계열은 짧은 선, 막대 계열은 점 (DonutChart 범례와 같다) */
  kind: 'line' | 'bar';
  dashed?: boolean;
}

function Swatch({ item }: { item: ChartLegendItem }) {
  if (item.kind === 'bar') return <span className={cn('size-2.5 shrink-0 rounded-full', toneClass[item.tone].bg)} />;
  if (item.dashed)
    return (
      <svg width="12" height="2" className="shrink-0 overflow-visible">
        <line x1="0" x2="12" y1="1" y2="1" strokeWidth={2} strokeDasharray={SERIES_DASH} className={toneClass[item.tone].stroke} />
      </svg>
    );
  return <span className={cn('h-0.5 w-3 rounded-full', toneClass[item.tone].bg)} />;
}

/**
 * 그래프 범례 — 기본은 보이기만 하고(값은 아래 숨은 표가 읽어 준다), hidden 을 넘기면 계열마다 켜고 끄는 칩(Chip)이 된다.
 * 켠 계열이 하나 남으면 그 칩은 끌 수 없다
 */
export function ChartLegend({ label, items, hidden, onHiddenChange }: { label: string; items: ChartLegendItem[]; hidden?: string[]; onHiddenChange?: (names: string[]) => void }) {
  const t = useUiText();
  if (!hidden || !onHiddenChange)
    return (
      <ul className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-caption text-text-muted" aria-hidden>
        {items.map((s) => (
          <li key={s.name} className="inline-flex items-center gap-1.5">
            <Swatch item={s} />
            {s.name}
          </li>
        ))}
      </ul>
    );
  const shown = items.filter((s) => !hidden.includes(s.name));
  return (
    <div role="group" aria-label={fill(t.legendOf, { label })} className="mb-2 flex flex-wrap gap-1.5">
      {items.map((s) => {
        const on = !hidden.includes(s.name);
        return (
          <Chip
            key={s.name}
            size="sm"
            selected={on}
            disabled={on && shown.length === 1}
            onSelectedChange={(next) => onHiddenChange(next ? hidden.filter((n) => n !== s.name) : [...hidden, s.name])}
          >
            <span className="inline-flex items-center gap-1.5">
              <Swatch item={s} />
              {s.name}
            </span>
          </Chip>
        );
      })}
    </div>
  );
}
