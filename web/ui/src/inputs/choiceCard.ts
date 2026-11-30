import { cn } from '../lib/cn.ts';

/**
 * 선택 카드(RadioGroup · CheckboxGroup 의 variant="card") 겉모양 — 카드 전체가 누르는 곳. 고른 카드는 옅은 강조 바탕 + 강조 고리(Card 의 selected 와 같은 2pt 안쪽 고리).
 * 왼쪽 막대는 쓰지 않는다(DESIGN.md 5장 — 둥근 칸에서 손톱처럼 보인다). 포커스 고리는 숨은 입력이 아니라 카드에 그린다
 */
export function choiceCardClass({ checked, invalid, disabled, column }: { checked: boolean; invalid?: boolean; disabled?: boolean; column?: boolean }): string {
  return cn(
    'pressable flex min-w-0 gap-3 rounded-lg p-4 text-left select-none',
    'transition-[background-color,box-shadow] duration-fast ease-standard',
    'outline-offset-2 has-focus-visible:outline-2 has-focus-visible:outline-focus',
    column ? 'flex-col' : 'items-start',
    checked
      ? 'bg-accent-soft shadow-[inset_0_0_0_2px_var(--color-accent-strong)]'
      : invalid
        ? 'bg-surface shadow-[inset_0_0_0_1px_var(--color-danger)]'
        : cn('bg-surface shadow-[inset_0_0_0_1px_var(--color-border)]', !disabled && 'hover:shadow-[inset_0_0_0_1px_var(--color-border-strong)]'),
    disabled ? 'cursor-not-allowed opacity-(--state-disabled)' : 'cursor-pointer',
  );
}

/** 묶음 안 카드들의 놓임 — 세로는 한 줄에 하나, 가로는 폭에 맞춰 칸 격자(칸 최소 폭 space 40) */
export const choiceCardListClass = (horizontal: boolean) => (horizontal ? 'grid grid-cols-[repeat(auto-fill,minmax(min(100%,calc(var(--spacing)*40)),1fr))] gap-2' : 'flex flex-col gap-2');
