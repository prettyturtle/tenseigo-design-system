'use client';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { cn } from '../lib/cn.ts';
import { useReveal } from './reveal.ts';

export interface HeroProps {
  /** 제목 위 작은 알약 — 계절 점과 함께 (예: 봄 · 入学と花見) */
  eyebrow?: string;
  /** 큰 제목. 강조할 말은 <em> 으로 감싸면 계절 포인트 색이 된다 */
  title: ReactNode;
  description?: string;
  /** 버튼 자리 (주요 + 보조) */
  actions?: ReactNode;
  /** 버튼 아래 믿음 한 줄 (예: 카드 등록 없이 시작) */
  trust?: string[];
  /** 오른쪽(좁으면 아래) 그림 자리 */
  visual?: ReactNode;
  /** 페이지의 첫 제목이면 1 (기본), 문서 안 예시처럼 이미 h1 이 있으면 2 */
  headingLevel?: 1 | 2;
  className?: string;
}

/**
 * 메인 사이트 첫 화면 — 글 쪽(알약 · 제목 · 설명 · 버튼 · 믿음 줄)과 그림 쪽. 넓으면 두 칸, 좁으면 위아래.
 * 제목 · 설명 · 버튼은 서버가 그린 첫 화면부터 보인다 (등장 효과 없음 — 느린 회선에서도 안 가리고 LCP 를 미루지 않는다). 알약 · 믿음 줄 · 그림만 떠오른다.
 * 칸 나눔은 화면이 아니라 자기 폭(컨테이너)을 본다 — 어디에 놓여도 같은 구도.
 */
export function Hero({ eyebrow, title, description, actions, trust, visual, headingLevel = 1, className }: HeroProps) {
  const H = headingLevel === 1 ? 'h1' : 'h2';
  const r = [useReveal(0), useReveal(4), useReveal(2)] as const;
  // 떠오르는 요소는 relative 로 둔다 — 움직이는 동안만 transform 이 붙어 안쪽 요소의 기준 상자(offsetParent)가 끝날 때 바뀌지 않게 (자리 · 모양은 그대로)
  return (
    <section className={cn('@container relative isolate w-full overflow-hidden bg-bg', className)}>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(70%_90%_at_78%_20%,var(--color-wash),transparent_70%)]" />
      <div className="grid items-center gap-10 px-6 py-12 @3xl:grid-cols-2 @3xl:gap-12 @3xl:px-12 @3xl:py-16 @5xl:px-16">
        <div className="min-w-0">
          {eyebrow && (
            <motion.span {...r[0]} className="relative inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1 text-caption font-semibold text-accent-strong shadow-1">
              <i aria-hidden className="size-2 rounded-full bg-accent" />
              {eyebrow}
            </motion.span>
          )}
          <H className="mt-5 text-title text-balance text-text @xl:text-display [&_em]:text-accent-strong [&_em]:not-italic">
            {title}
          </H>
          {description && (
            <p className="mt-5 max-w-prose text-body text-text-muted">
              {description}
            </p>
          )}
          {actions && (
            <div className="mt-8 flex flex-wrap gap-3">
              {actions}
            </div>
          )}
          {trust && trust.length > 0 && (
            <motion.ul {...r[1]} className="relative mt-6 flex flex-wrap gap-x-4 gap-y-1 text-caption text-text-subtle">
              {trust.map((t) => (
                <li key={t} className="flex items-center gap-2 not-first:before:size-1 not-first:before:rounded-full not-first:before:bg-border-strong not-first:before:content-['']">
                  {t}
                </li>
              ))}
            </motion.ul>
          )}
        </div>
        {visual && (
          <motion.div {...r[2]} className="relative flex w-full min-w-0 justify-center">
            {visual}
          </motion.div>
        )}
      </div>
    </section>
  );
}
