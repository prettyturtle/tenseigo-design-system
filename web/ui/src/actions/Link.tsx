'use client';
import { ArrowUpRight, ChevronRight } from 'lucide-react';
import type { AnchorHTMLAttributes, ReactNode, Ref } from 'react';
import { Icon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { linkRel, opensNewWindow } from '../lib/url.ts';
import { usePress } from '../lib/usePress.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export type LinkVariant = 'inline' | 'standalone' | 'subtle';

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  children: ReactNode;
  /** inline = 문장 속 링크 (늘 밑줄) · standalone = 혼자 서는 링크 (› 붙음, 누르는 영역 44) · subtle = 바닥 줄 · 약관 줄의 흐린 링크 (꾸밈 없음, 높이 44, 글자 크기는 둘레를 따른다) */
  variant?: LinkVariant;
  /** 바깥 사이트 — 새 창으로 열고 ↗ 표시, "새 창" 을 읽어 준다 */
  external?: boolean;
  ref?: Ref<HTMLAnchorElement>;
}

/**
 * 글자 링크. subtle 은 사이트 바닥처럼 링크가 모여 있는 줄에서 — 흐린 글자 · 밑줄 없음 · 누르는 높이 44.
 * 그 밖에는 색만으로 링크임을 알리지 않도록 문장 속 링크는 늘 밑줄이 있고, 마우스를 올리면 밑줄이 굵어진다(장식).
 * 혼자 서는 링크는 버튼처럼 눌리는 모양이 있다. 색은 accentStrong (계절마다 바뀌고 바탕과 4.5:1 이상).
 */
export function Link({ href, children, variant = 'inline', external = false, className, onPointerDown, onKeyDown, onKeyUp, target, rel, ref, ...rest }: LinkProps) {
  const { pressProps } = usePress<HTMLAnchorElement>({ onPointerDown, onKeyDown, onKeyUp });
  const t = useUiText();
  const standalone = variant === 'standalone';
  const subtle = variant === 'subtle';
  return (
    <a
      ref={ref}
      href={href}
      target={external ? '_blank' : target}
      rel={linkRel(rel, external ? '_blank' : target)}
      {...(standalone || subtle ? pressProps : { onPointerDown, onKeyDown, onKeyUp })}
      {...rest}
      className={cn(
        'rounded-sm',
        subtle ? 'text-text-muted' : 'text-accent-strong',
        'outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus',
        standalone
          ? 'hit-area pressable inline-flex items-center gap-1 text-label hover:underline hover:underline-offset-4'
          : subtle
            ? 'hit-area pressable inline-flex min-h-(--size-touch) items-center px-1'
            : 'underline decoration-1 underline-offset-4 transition-[text-decoration-thickness] duration-fast ease-standard hover:decoration-2',
        className,
      )}
    >
      {children}
      {external ? (
        <>
          <Icon icon={ArrowUpRight} size={16} className={cn('shrink-0', !standalone && 'ml-1', variant === 'inline' && 'inline align-text-bottom')} />
          <span className="sr-only">{t.newWindow}</span>
        </>
      ) : (
        <>
          {standalone && <Icon icon={ChevronRight} size={16} className="shrink-0" />}
          {/* external 없이 target 으로 다른 창을 열어도 「새 창」 은 읽는다 (모양은 그대로) */}
          {opensNewWindow(target) && <span className="sr-only">{t.newWindow}</span>}
        </>
      )}
    </a>
  );
}
