'use client';
import { cn } from '../lib/cn.ts';
import { useUiLocale, useUiLocaleTag, useUiText } from '../theme/UiTextProvider.tsx';

export type AppStoreName = 'appStore' | 'googlePlay';
export type AppStoreBadgeSize = 'md' | 'lg';

export interface AppStoreBadge {
  store: AppStoreName;
  /** 스토어의 앱 주소 */
  href: string;
  /**
   * 각 회사 마케팅 페이지에서 받은 공식 배지 그림. 언어별로 주면 화면 언어(UiTextProvider)에 맞는 것을 고른다
   * ('ko-KR' → 'ko' → 'en' → 처음 것). 그림을 고치거나 다시 그리지 않는다
   */
  src: string | Record<string, string>;
  /** 대체 글 — 그림 속 글과 같게. 기본은 화면 언어의 「App Store에서 다운로드」 · 「Google Play에서 다운로드」 */
  alt?: string;
}

export interface AppStoreBadgesProps {
  badges: AppStoreBadge[];
  /** 배지 높이 — md 40(Apple 화면 최소) · lg 48 */
  size?: AppStoreBadgeSize;
  /** 묶음의 읽어 주는 이름. 기본 「앱 다운로드」 */
  label?: string;
  className?: string;
}

/** 화면 언어에 맞는 배지 그림 — 정확한 태그 → 기본 언어 → 영어 → 처음 것 */
export function pickBadgeSrc(src: AppStoreBadge['src'], localeTag: string, builtin: string): string {
  if (typeof src === 'string') return src;
  const base = localeTag.split('-')[0] ?? localeTag;
  return src[localeTag] ?? src[base] ?? src[builtin] ?? src.en ?? Object.values(src)[0] ?? '';
}

const heights: Record<AppStoreBadgeSize, string> = { md: 'h-10', lg: 'h-12' };

/**
 * App Store · Google Play 배지 링크. 그림은 부르는 쪽이 각 회사에서 받은 공식 파일을 넘기고, 이 부품은 지침을 지킨다 —
 * 두 배지를 같은 높이로, 사이에 높이의 1/4 이상 빈 곳, 그림 비율 그대로, 화면 언어에 맞는 그림과 대체 글.
 */
export function AppStoreBadges({ badges, size = 'md', label, className }: AppStoreBadgesProps) {
  const t = useUiText();
  const tag = useUiLocaleTag();
  const builtin = useUiLocale();
  const alts: Record<AppStoreName, string> = { appStore: t.appStoreAlt, googlePlay: t.googlePlayAlt };
  return (
    // 사이 12 — 40 높이 배지의 1/4(10) 이상 · 48 의 1/4(12)
    <ul aria-label={label ?? t.appBadges} className={cn('flex flex-wrap items-center gap-3', className)}>
      {badges.map((b) => (
        <li key={b.store} className="flex">
          <a href={b.href} className="hit-area relative inline-flex rounded-sm outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus">
            {/* 높이만 정하고 폭은 그림 비율 그대로 — 늘리거나 자르지 않는다 */}
            <img src={pickBadgeSrc(b.src, tag, builtin)} alt={b.alt ?? alts[b.store]} className={cn('block w-auto max-w-none', heights[size])} decoding="async" />
          </a>
        </li>
      ))}
    </ul>
  );
}
