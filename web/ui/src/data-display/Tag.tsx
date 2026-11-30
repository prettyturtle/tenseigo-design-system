'use client';
import { X } from 'lucide-react';
import type { HTMLAttributes } from 'react';
import { Icon, type LucideIcon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { pillOutline, pillSoft, type PillTone } from '../lib/tones.ts';
import { usePress } from '../lib/usePress.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

/** 모든 조합이 글자 대비 4.5 이상 (다크 × 4계절 검사) */
export type TagTone = PillTone;

export interface TagProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  children: string;
  /** 정답(correct) 빨강은 도장 전용이라 태그에는 없다 */
  tone?: TagTone;
  /** soft = 옅은 바탕 · outline = 선만 */
  variant?: 'soft' | 'outline';
  size?: 'sm' | 'md';
  icon?: LucideIcon;
  /** 주면 뒤에 × 버튼 (필터 지우기 등) */
  onRemove?: () => void;
  removeLabel?: string;
}


/** 분류 이름표 (문형, 계절 이벤트, 배구부). 고르는 것은 Chip, 상태 숫자는 Badge. */
export function Tag({ children, tone = 'neutral', variant = 'soft', size = 'md', icon, onRemove, removeLabel, className, ...rest }: TagProps) {
  const { pressProps } = usePress<HTMLButtonElement>();
  const t = useUiText();
  return (
    <span
      className={cn(
        'inline-flex max-w-full shrink-0 items-center gap-1 rounded-full text-caption font-semibold whitespace-nowrap',
        size === 'sm' ? 'h-6 px-2' : 'h-8 px-3',
        onRemove && 'pr-1',
        (variant === 'soft' ? pillSoft : pillOutline)[tone],
        className,
      )}
      {...rest}
    >
      {icon && <Icon icon={icon} size={16} />}
      <span className="min-w-0 truncate">{children}</span>
      {onRemove && (
        <button
          type="button"
          aria-label={removeLabel ?? fill(t.removeTag, { label: children })}
          onClick={onRemove}
          {...pressProps}
          className={cn(
            'hit-area pressable grid shrink-0 cursor-pointer place-items-center rounded-full [--press-scale:var(--motion-press-scale-icon)]',
            'hover:bg-[color-mix(in_srgb,currentColor_12%,transparent)] outline-offset-1 focus-visible:outline-2 focus-visible:outline-focus',
            size === 'sm' ? 'size-4' : 'size-5',
          )}
        >
          <Icon icon={X} size={16} />
        </button>
      )}
    </span>
  );
}
