'use client';
import type { MouseEvent, ReactNode } from 'react';
import { cn } from '../lib/cn.ts';
import { focusTarget, type FocusableTarget } from '../lib/focus.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface SkipLinkProps {
  /** 건너뛸 곳의 id (기본 main — <main id="main">) */
  targetId?: string;
  /** 글자. 기본은 사전의 「본문으로 건너뛰기」 */
  children?: ReactNode;
  className?: string;
}

/** 대상으로 포커스를 옮긴다. <main> 처럼 원래 포커스를 못 받는 요소는 tabindex=-1 을 달아 (탭 순서에는 넣지 않고) 받게 한다 */
export function focusSkipTarget(el: FocusableTarget) {
  focusTarget(el);
}

/**
 * 「본문으로 건너뛰기」 — 페이지 맨 앞에 두는 링크. 평소엔 숨어 있고 Tab 으로 포커스가 오면 왼쪽 위에 나타난다.
 * 누르면 주소의 # 를 바꾸지 않고 대상으로 포커스를 옮겨, 다음 Tab 이 본문 안에서 이어진다.
 */
export function SkipLink({ targetId = 'main', children, className }: SkipLinkProps) {
  const t = useUiText();
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById(targetId);
    if (!target) return;
    e.preventDefault();
    focusSkipTarget(target);
  };
  return (
    <a
      href={`#${targetId}`}
      onClick={onClick}
      className={cn('sr-only z-50 rounded-md bg-surface px-3 py-2 outline-offset-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus-visible:outline-2 focus-visible:outline-focus', className)}
    >
      {children ?? t.skipToContent}
    </a>
  );
}
