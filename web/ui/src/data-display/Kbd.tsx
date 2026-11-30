import type { HTMLAttributes } from 'react';
import { cn } from '../lib/cn.ts';

export interface KbdProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** 함께 누르는 키 (예: ['⌘', 'K']). 하나면 문자열 */
  keys: string | string[];
  /** 읽어 주는 이름 (예: Command K) — 기호만 있을 때 */
  label?: string;
  size?: 'sm' | 'md';
}

/** 키보드 단축키 표시. 하드웨어 키보드가 있는 화면(웹 · iPad · Chromebook)에서만 보인다. */
export function Kbd({ keys, label, size = 'md', className, ...rest }: KbdProps) {
  const list = Array.isArray(keys) ? keys : [keys];
  return (
    <kbd className={cn('inline-flex items-center gap-1 align-middle font-sans', className)} {...rest}>
      {label && <span className="sr-only">{label}</span>}
      {list.map((k, i) => (
        <kbd
          key={`${k}-${i}`}
          aria-hidden={label ? true : undefined}
          className={cn(
            'inline-grid place-items-center rounded-sm bg-surface font-mono text-text-muted shadow-[inset_0_0_0_1px_var(--color-border-strong),inset_0_-1px_0_var(--color-border-strong)]',
            size === 'sm' ? 'h-5 min-w-5 px-1 text-caption' : 'h-6 min-w-6 px-2 text-caption',
          )}
        >
          {k}
        </kbd>
      ))}
    </kbd>
  );
}
