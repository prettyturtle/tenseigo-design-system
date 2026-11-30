// 알약 모양 표시(Badge · Tag · StatusBadge)의 색 — 같은 뜻은 같은 칠. 클래스 글자는 각 부품에 있던 것 그대로다

export type PillTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'wrong';

/** 옅은 바탕 + 진한 글자 (Tag soft · StatusBadge · Badge soft/neutral/success/warning) */
export const pillSoft: Record<PillTone, string> = {
  neutral: 'bg-surface-2 text-text-muted',
  accent: 'bg-accent-soft text-accent-strong',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  wrong: 'bg-wrong-soft text-wrong',
};

/** 바탕 없이 테두리 + 글자 (Tag outline) */
export const pillOutline: Record<PillTone, string> = {
  neutral: 'text-text-muted shadow-[inset_0_0_0_1px_var(--color-border-strong)]',
  accent: 'text-accent-strong shadow-[inset_0_0_0_1px_var(--color-accent)]',
  success: 'text-success shadow-[inset_0_0_0_1px_var(--color-success)]',
  warning: 'text-warning shadow-[inset_0_0_0_1px_var(--color-warning)]',
  danger: 'text-danger shadow-[inset_0_0_0_1px_var(--color-danger)]',
  wrong: 'text-wrong shadow-[inset_0_0_0_1px_var(--color-wrong)]',
};

/** 진한 바탕 (Badge accent · danger — 숫자 · 점 배지가 눈에 띄어야 할 때) */
export const pillSolid: Record<'accent' | 'danger', string> = {
  accent: 'bg-accent-strong text-on-accent',
  danger: 'bg-danger text-on-danger',
};
