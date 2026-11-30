import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn.ts';

export type ProseSize = 'sm' | 'md';

export interface ProseProps extends HTMLAttributes<HTMLDivElement> {
  /** md(기본) — 약관 · 개인정보 처리방침 · 도움말 문서 · sm — 시트 · 팝오버 안의 짧은 설명 · 문법 메모 */
  size?: ProseSize;
  /** 한 줄 길이를 읽기 좋은 폭(약 65글자 폭)으로 묶는다. 기본 true — 표 · 코드가 넓게 필요하면 false */
  measure?: boolean;
  /** h1–h4 · p · ul/ol · blockquote · code/pre · a · hr · table · strong/em · mark 같은 그냥 HTML */
  children: ReactNode;
}

// 두 크기 공통 — 글자 색 · 목록 · 인용 · 코드 · 링크(Link 와 같은 모양) · 표(Table 과 같은 선) · 강조
const base = [
  'text-text',
  '[&>:first-child]:mt-0 [&>:last-child]:mb-0',
  '[&_h1]:font-bold [&_h2]:font-bold [&_h3]:font-semibold [&_h4]:font-semibold [&_:is(h1,h2,h3,h4)]:text-balance',
  '[&_ul]:list-disc [&_ol]:list-decimal [&_:is(ul,ol)]:ps-6 [&_li]:mt-1 [&_li>:is(ul,ol)]:mt-1 [&_li::marker]:text-text-subtle',
  '[&_blockquote]:border-s-2 [&_blockquote]:border-border-strong [&_blockquote]:ps-4 [&_blockquote]:text-text-muted',
  '[&_code]:rounded-sm [&_code]:bg-surface-2 [&_code]:px-1 [&_code]:font-mono',
  '[&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-surface-2 [&_pre]:p-4 [&_pre]:font-mono [&_pre]:text-caption [&_pre_code]:bg-transparent [&_pre_code]:p-0',
  '[&_a]:rounded-sm [&_a]:text-accent-strong [&_a]:underline [&_a]:decoration-1 [&_a]:underline-offset-4 [&_a]:outline-offset-2 [&_a:hover]:decoration-2 [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-focus',
  '[&_hr]:border-border',
  '[&_table]:w-full [&_table]:border-separate [&_table]:border-spacing-0 [&_th]:border-b [&_th]:border-border [&_th]:px-3 [&_th]:py-2 [&_th]:text-start [&_th]:align-bottom [&_th]:text-caption [&_th]:font-semibold [&_th]:text-text-subtle [&_td]:border-b [&_td]:border-border [&_td]:px-3 [&_td]:py-2 [&_td]:align-top',
  '[&_strong]:font-bold [&_em]:not-italic [&_em]:font-semibold',
  '[&_mark]:rounded-sm [&_mark]:bg-accent-soft [&_mark]:px-1 [&_mark]:text-text',
].join(' ');

const sizes: Record<ProseSize, string> = {
  md: [
    'text-body',
    '[&_h1]:mt-10 [&_h1]:mb-4 [&_h1]:text-title',
    '[&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:text-headline',
    '[&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-body',
    '[&_h4]:mt-6 [&_h4]:mb-2 [&_h4]:text-label',
    '[&_:is(p,ul,ol,blockquote,pre,table)]:my-4 [&_hr]:my-8',
  ].join(' '),
  sm: [
    'text-body',
    '[&_h1]:mt-6 [&_h1]:mb-3 [&_h1]:text-headline',
    '[&_h2]:mt-6 [&_h2]:mb-2 [&_h2]:text-body',
    '[&_h3]:mt-4 [&_h3]:mb-1 [&_h3]:text-label',
    '[&_h4]:mt-4 [&_h4]:mb-1 [&_h4]:text-caption',
    '[&_:is(p,ul,ol,blockquote,pre,table)]:my-3 [&_hr]:my-6',
  ].join(' '),
};

/**
 * 긴 글 상자 — 약관 · 개인정보 처리방침 · 도움말 · 문법 메모처럼 그냥 HTML 로 쓴 글에 글자 · 간격 토큰을 입힌다.
 * 안의 요소에 클래스를 달 필요가 없다. 기울임은 한국어 · 일본어 글꼴에서 비뚤게 합성되므로 em 은 기울이지 않고 굵기로 강조한다.
 */
export function Prose({ size = 'md', measure = true, className, children, ...rest }: ProseProps) {
  // word-break · line-break 는 정하지 않는다 — styles.css 의 lang 규칙(한국어 keep-all · 일본어 strict)을 물려받아야 안의 lang="ja" 글이 제대로 꺾인다
  return (
    <div {...rest} className={cn('min-w-0 text-pretty wrap-break-word', measure && 'max-w-prose', base, sizes[size], className)}>
      {children}
    </div>
  );
}
