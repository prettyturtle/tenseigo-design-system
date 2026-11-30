/* 그래프 도우미 — 라이브러리 없이 SVG 로 그린다 (막대·선·도넛 셋이면 라이브러리 무게가 아깝다). 계산만 두어 서버 부품(BarList · Sparkline)도 가져다 쓴다 — 너비 훅은 lib/useElementWidth */

/** 0 부터 max 를 덮는 보기 좋은 눈금 (1 · 2 · 2.5 · 5 × 10ⁿ 간격) */
export function niceTicks(min: number, max: number, count = 4): number[] {
  const lo = Math.min(0, min);
  const span = Math.max(max - lo, 1e-9);
  const raw = span / Math.max(1, count);
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 2.5, 5, 10].find((s) => s * mag >= raw) ?? 10) * mag;
  const top = Math.ceil(max / step) * step;
  const out: number[] = [];
  for (let v = Math.floor(lo / step) * step; v <= top + step / 2; v += step) out.push(Number(v.toFixed(10)));
  return out;
}

/** 값 목록을 n 개로 — 줄일 때는 구간 최댓값(파형의 봉우리를 잃지 않게), 늘릴 때는 가까운 값 */
export function resample(values: number[], n: number): number[] {
  if (!values.length) return new Array<number>(n).fill(0);
  return Array.from({ length: n }, (_, i) => {
    const from = Math.floor((i * values.length) / n);
    const to = Math.max(from + 1, Math.floor(((i + 1) * values.length) / n));
    return Math.max(...values.slice(from, to));
  });
}

/** 계열 색 — 토큰 색만 쓴다. 상태 그래프는 StatusBadge 와 같은 뜻으로 (배포됨 success · 검수 중 warning · 실패 danger · 초안 neutral) */
export type ChartTone = 'accent' | 'success' | 'warning' | 'danger' | 'neutral';
export const TONE_ORDER: ChartTone[] = ['accent', 'success', 'warning', 'danger', 'neutral'];
export const toneClass: Record<ChartTone, { stroke: string; fill: string; bg: string; text: string }> = {
  accent: { stroke: 'stroke-accent', fill: 'fill-accent', bg: 'bg-accent', text: 'text-accent' },
  success: { stroke: 'stroke-success', fill: 'fill-success', bg: 'bg-success', text: 'text-success' },
  warning: { stroke: 'stroke-warning', fill: 'fill-warning', bg: 'bg-warning', text: 'text-warning' },
  danger: { stroke: 'stroke-danger', fill: 'fill-danger', bg: 'bg-danger', text: 'text-danger' },
  neutral: { stroke: 'stroke-text-subtle', fill: 'fill-text-subtle', bg: 'bg-text-subtle', text: 'text-text-subtle' },
};

/** 작은 추세선(Sparkline)의 색 — 계열 색에서 warning 만 뺀다 */
export type SparklineTone = Exclude<ChartTone, 'warning'>;

/**
 * 그래프 키보드 — → 다음 칸, ← 앞 칸(고른 칸이 없으면 마지막 칸), Home · End 처음 · 끝. axis 'xy' 면 ↓ · ↑ 도 같다.
 * 범위 안으로 자른 칸 번호. 다른 키거나 칸이 없으면 undefined (Escape 는 부르는 쪽이 처리)
 */
export function chartKey(key: string, cur: number | null, n: number, axis: 'x' | 'xy' = 'x'): number | undefined {
  if (n <= 0) return undefined;
  const c = cur ?? -1;
  const next =
    key === 'ArrowRight' || (axis === 'xy' && key === 'ArrowDown')
      ? c + 1
      : key === 'ArrowLeft' || (axis === 'xy' && key === 'ArrowUp')
        ? c < 0
          ? n - 1
          : c - 1
        : key === 'Home'
          ? 0
          : key === 'End'
            ? n - 1
            : undefined;
  return next === undefined ? undefined : Math.min(n - 1, Math.max(0, next));
}

/** 견주는 계열(지난 기간 · 두 번째 계열)의 점선 — RadarChart 의 두 번째 계열과 같은 간격 */
export const SERIES_DASH = '4 3';

/** 쌓은 값 — 계열마다 그 계열까지 더한 값 (out[s][i] = values[0][i] + … + values[s][i]). 빈 칸은 0 */
export function stackValues(values: readonly (readonly number[])[], n: number): number[][] {
  const out: number[][] = [];
  values.forEach((v, s) => out.push(Array.from({ length: n }, (_, i) => (out[s - 1]?.[i] ?? 0) + (v[i] ?? 0))));
  return out;
}
