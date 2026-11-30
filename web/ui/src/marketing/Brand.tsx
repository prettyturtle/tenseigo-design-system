import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn.ts';

export type BrandSize = 'sm' | 'md';

const marks: Record<BrandSize, string> = { sm: 'size-(--brand-mark-sm) text-caption', md: 'size-(--brand-mark-md) text-label' };
const words: Record<BrandSize, string> = { sm: 'text-body font-bold', md: 'text-headline' };

export interface BrandMarkProps {
  /** 로고 칸 한 글자 (기본 転) */
  mark?: string;
  size?: BrandSize;
  className?: string;
}

/**
 * 로고 칸 (시안 C) — primary 바탕의 둥근 칸에 굵은 글자 한 자(일본어 · 영어 · 한국어 중 그 앱에 맞는 것), 오른쪽 아래 모서리로 계절 포인트 색 점이 비어져 나온다.
 * 모양은 이 디자인 시스템을 쓰는 모든 앱이 같고 한 글자(mark)만 앱마다 다르다. 꾸밈이라 읽지 않는다 (이름은 옆 글자나 감싼 링크가 읽힌다)
 */
export function BrandMark({ mark = '転', size = 'md', className }: BrandMarkProps) {
  return (
    <span aria-hidden className={cn('relative grid shrink-0 place-items-center overflow-hidden rounded-sm bg-primary font-jp font-bold text-on-primary', marks[size], className)}>
      {mark}
      <span className="absolute right-(--brand-dot-offset) bottom-(--brand-dot-offset) size-(--brand-dot) rounded-full bg-accent" />
    </span>
  );
}

export interface BrandProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** 이름 (기본 Tenseigo) */
  brand?: string;
  /** 로고 칸 한 글자 (기본 転) */
  mark?: string;
  /** md: 사이트 · 문서 사이트 머리 · 바닥 (로고 칸 28) · sm: 앱 · 백오피스 머리 (로고 칸 24) */
  size?: BrandSize;
  /**
   * 이름 글자를 보인다 (기본 true). 끄면 로고 칸만 보이고 이름은 읽어 주기만 한다.
   * responsive 면 좁은 칸(가장 가까운 @container 가 sm 미만)에서 이름을 숨긴다 — SiteHeader 의 좁은 화면.
   * 그때는 읽어 주는 이름도 없으니 감싼 링크가 aria-label 로 이름을 준다
   */
  wordmark?: boolean | 'responsive';
  /** 이름 뒤 작은 글 — 「백오피스」 · 「디자인 시스템」 처럼 어느 화면인지 */
  suffix?: ReactNode;
}

/**
 * 로고 칸 + 이름 한 덩어리. 로고 모양은 이것 하나 — 메인 사이트 머리(SiteHeader) · 바닥(Footer), 백오피스 · 문서 사이트 머리가 모두 이것을 그리고,
 * 둥근 칸 안 한 글자(mark)만 앱마다 자기 것을 넘긴다.
 * 누르면 홈으로 가게 하려면 부르는 쪽이 링크로 감싼다 (링크 이름은 링크가 정한다).
 */
export function Brand({ brand = 'Tenseigo', mark, size = 'md', wordmark = true, suffix, className, ...rest }: BrandProps) {
  return (
    <span className={cn('flex items-center gap-2', words[size], 'text-text', className)} {...rest}>
      <BrandMark mark={mark} size={size} />
      {wordmark === 'responsive' ? <span className="hidden @sm:inline">{brand}</span> : wordmark ? brand : <span className="sr-only">{brand}</span>}
      {suffix && <small className="text-caption font-medium text-text-muted">{suffix}</small>}
    </span>
  );
}
