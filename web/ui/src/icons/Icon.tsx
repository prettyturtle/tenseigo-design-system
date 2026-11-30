import type { LucideIcon, LucideProps } from 'lucide-react';
import { cn } from '../lib/cn.ts';

export type { LucideIcon };

export type IconSize = 'sm' | 'md' | 'lg';

export interface IconProps extends Omit<LucideProps, 'ref' | 'size' | 'strokeWidth'> {
  /** lucide-react 아이콘 컴포넌트 (`import { Heart } from 'lucide-react'`) 또는 icons/ 의 자체 아이콘 */
  icon: LucideIcon;
  /** icon.size 토큰 — sm 16 · md 20 · lg 24 (숫자 16 · 20 · 24 도 같은 토큰으로 받는다. 그 밖의 크기는 없다) */
  size?: IconSize | 16 | 20 | 24;
  /** 주면 읽어 주는 그림(role="img")이 되고, 없으면 장식으로 숨긴다 */
  label?: string;
}

const px: Record<IconSize, number> = { sm: 16, md: 20, lg: 24 };
const cls: Record<IconSize, string> = { sm: 'size-(--icon-size-sm)', md: 'size-(--icon-size-md)', lg: 'size-(--icon-size-lg)' };

/**
 * 한 벌의 선 아이콘. 크기는 icon.size, 선 굵기는 icon.stroke(1.75) 토큰을 따른다 (SVG 속성 값은 CSS 가 덮는다).
 * 레지스트리 없이 아이콘 컴포넌트를 직접 넘긴다 — 쓰는 아이콘만 번들에 들어간다.
 */
const byPx = { 16: 'sm', 20: 'md', 24: 'lg' } as const;

export function Icon({ icon: Glyph, size: given = 'md', label, className, ...rest }: IconProps) {
  const size: IconSize = typeof given === 'number' ? byPx[given] : given;
  return (
    <Glyph
      size={px[size]}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
      focusable="false"
      {...rest}
      className={cn('shrink-0 [stroke-width:var(--icon-stroke)]', cls[size], className)}
    />
  );
}
