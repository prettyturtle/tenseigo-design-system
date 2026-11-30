import type { HTMLAttributes } from 'react';
import { cn } from '../lib/cn.ts';

export interface DividerProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical';
  /** 가운데 글자 (예: 또는) — 가로일 때만 */
  label?: string;
  /** 앞을 비운다 (목록에서 글자 시작점부터) — 가로일 때만 */
  inset?: boolean;
}

/** 머리카락 같은 구분선 (color.border, 1). 세로는 부모 높이만큼. */
export function Divider({ orientation = 'horizontal', label, inset = false, className, ...rest }: DividerProps) {
  if (orientation === 'vertical') {
    return <div role="separator" aria-orientation="vertical" className={cn('w-px shrink-0 self-stretch bg-border', className)} {...rest} />;
  }
  if (label) {
    return (
      <div role="separator" aria-label={label} className={cn('flex items-center gap-3 text-caption text-text-subtle', inset && 'ml-4', className)} {...rest}>
        <span aria-hidden className="h-px flex-1 bg-border" />
        <span aria-hidden>{label}</span>
        <span aria-hidden className="h-px flex-1 bg-border" />
      </div>
    );
  }
  return <div role="separator" className={cn('h-px w-full shrink-0 bg-border', inset && 'ml-4 w-auto', className)} {...rest} />;
}
