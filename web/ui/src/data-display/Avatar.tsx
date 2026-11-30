'use client';
import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../lib/cn.ts';
import { imageState } from './Image.tsx';

export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';
export type AvatarTone = 'accent' | 'neutral';

const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;

/** 이름에서 머리글자를 뽑는다. 한자·가나·한글은 첫 글자 하나, 로마자는 앞 두 낱말의 첫 글자 (대문자). */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = words[0];
  if (!first) return '';
  const head = [...first][0]!;
  if (CJK.test(head)) return head;
  return words
    .slice(0, 2)
    .map((w) => [...w][0]!.toUpperCase())
    .join('');
}

export interface AvatarProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** 읽어 주는 이름이자 머리글자의 원본 */
  name: string;
  /** 인물 그림 주소. 못 불러오면 머리글자로 돌아간다 */
  src?: string;
  /** 그림 칸 — 3D 캐릭터 얼굴처럼 직접 그릴 때 (src 보다 우선) */
  image?: ReactNode;
  /** 머리글자를 직접 정한다 (기본은 이름에서 뽑음) */
  initials?: string;
  size?: AvatarSize;
  /** accent = 계절 포인트 옅은 바탕 · neutral = 회색 바탕 */
  tone?: AvatarTone;
  /** 옆에 이름이 글자로 있으면 true — 읽기에서 뺀다 */
  decorative?: boolean;
}

const sizes: Record<AvatarSize, string> = {
  sm: 'size-(--avatar-size-sm) text-caption font-bold',
  md: 'size-(--avatar-size-md) text-headline font-bold',
  lg: 'size-(--avatar-size-lg) text-title',
  xl: 'size-(--avatar-size-xl) text-display',
};

const tones: Record<AvatarTone, string> = {
  accent: 'bg-accent-soft text-accent-strong shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-accent-strong)_20%,transparent)]',
  neutral: 'bg-surface-2 text-text',
};

/** 인물 얼굴. 그림 칸(캐릭터 그림)이 없거나 못 불러오면 머리글자를 보인다. */
export function Avatar({ name, src, image, initials, size = 'md', tone = 'accent', decorative = false, className, ...rest }: AvatarProps) {
  // 불러오기 실패는 사용자가 바꾸는 상태가 아니라 그림 칸의 결과다 (SwiftUI AsyncImage 의 phase 와 같음)
  const [failed, setFailed] = useState<string | undefined>(undefined);
  const text = initials ?? initialsOf(name);
  const showImg = !image && src && failed !== src;
  const img = useRef<HTMLImageElement>(null);
  // 하이드레이션 전에 이미 깨진 그림은 error 이벤트를 다시 내지 않는다 — 뜬 뒤 한 번 상태를 읽어 맞춘다 (Image 와 같음)
  useEffect(() => {
    if (img.current && imageState(img.current) === 'error') setFailed(src);
  }, [src]);
  return (
    <span
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : name}
      aria-hidden={decorative || undefined}
      className={cn('relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full leading-none select-none', sizes[size], tones[tone], className)}
      {...rest}
    >
      {image ?? (showImg ? (
        <img ref={img} src={src} alt="" draggable={false} onError={() => setFailed(src)} className="size-full object-cover" />
      ) : (
        <span aria-hidden className={cn(CJK.test(text) && 'jp')}>
          {text}
        </span>
      ))}
    </span>
  );
}
