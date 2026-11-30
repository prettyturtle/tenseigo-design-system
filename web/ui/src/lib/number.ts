// 수 도우미 — 범위 자르기 · 비율 · 칸 맞추기

/** 소수 자릿수 — 0.25 → 2 · 1 → 0 */
export const decimals = (n: number) => (String(n).split('.')[1] ?? '').length;

/** min 아래는 min, max 위는 max */
export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** value 가 min~max 의 어디쯤인지 0–1. 범위가 없거나(max ≤ min) 값이 수가 아니면(NaN · ±Infinity) 0 */
export function clampRatio(value: number, max: number, min = 0): number {
  if (!(max > min) || !Number.isFinite(value)) return 0;
  return clamp((value - min) / (max - min), 0, 1);
}

/** 가장 가까운 칸(min 부터 step 간격)에 맞추고 범위 안으로. 소수 칸도 떠다니는 오차를 남기지 않는다 */
export function snapToStep(v: number, { min, max, step }: { min: number; max: number; step: number }): number {
  const n = Math.round((clamp(v, min, max) - min) / step);
  const snapped = Number((min + n * step).toFixed(Math.max(decimals(step), decimals(min))));
  return clamp(snapped, min, max);
}
