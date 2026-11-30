'use client';
import type { HTMLAttributes } from 'react';
import { cn } from '../lib/cn.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { Avatar, type AvatarSize, type AvatarTone } from './Avatar.tsx';

export interface AvatarGroupMember {
  name: string;
  src?: string;
  tone?: AvatarTone;
}

export interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement> {
  members: AvatarGroupMember[];
  /** 이보다 많으면 나머지는 「+N」 하나로 */
  max?: number;
  size?: Exclude<AvatarSize, 'xl'>;
  /** 읽어 주는 이름 앞부분 (예: 출연) */
  label?: string;
}

const overlap: Record<Exclude<AvatarSize, 'xl'>, string> = { sm: '-ml-2', md: '-ml-3', lg: '-ml-4' };

/** 겹쳐 놓은 얼굴들 (장면 출연진, 함께 공부하는 친구). 얼굴 사이는 면 색 고리로 끊는다. */
export function AvatarGroup({ members, max = 4, size = 'md', label, className, ...rest }: AvatarGroupProps) {
  const t = useUiText();
  const cap = Math.max(1, max);
  const shown = members.length > cap ? members.slice(0, cap - 1) : members;
  const more = members.length - shown.length;
  const names = members.map((m) => m.name).join(', ');
  return (
    <div role="img" aria-label={fill(t.peopleOf, { label: label ?? t.people, n: members.length, names })} className={cn('inline-flex items-center', className)} {...rest}>
      {shown.map((m, i) => (
        <Avatar
          key={`${m.name}-${i}`}
          name={m.name}
          src={m.src}
          tone={m.tone}
          size={size}
          decorative
          className={cn('ring-2 ring-surface', i > 0 && overlap[size])}
        />
      ))}
      {more > 0 && <Avatar name={`+${more}`} initials={`+${more}`} tone="neutral" size={size} decorative className={cn('ring-2 ring-surface tabular-nums', overlap[size])} />}
    </div>
  );
}
