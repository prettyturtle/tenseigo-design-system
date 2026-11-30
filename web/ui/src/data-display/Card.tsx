'use client';
import type { AnchorHTMLAttributes, HTMLAttributes, MouseEvent, ReactNode } from 'react';
import { cn } from '../lib/cn.ts';
import { linkRel, opensNewWindow } from '../lib/url.ts';
import { usePress } from '../lib/usePress.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export type CardVariant = 'outline' | 'elevated' | 'filled' | 'accent';

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  variant?: CardVariant;
  /** 위쪽 그림 칸 — 가장자리까지 꽉 찬다 */
  media?: ReactNode;
  /** 머리 앞 칸 (아바타 · 아이콘) */
  leading?: ReactNode;
  title?: string;
  description?: string;
  /** 머리 오른쪽 칸 (배지 · 태그) */
  trailing?: ReactNode;
  /** 아래 칸 (메타 정보). 눌리는 카드 안에는 버튼을 두지 않는다 */
  footer?: ReactNode;
  /** 안쪽 여백 16 · 20 · 24. none 은 표·목록을 가장자리까지 채울 때 (머리·내용의 여백을 안에서 직접 둔다) */
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /** 주면 카드 전체가 하나의 버튼이 된다 */
  onPress?: (e: MouseEvent<HTMLElement>) => void;
  /** 주면 카드 전체가 하나의 링크가 된다 */
  href?: string;
  /** href 링크를 열 곳 — 다른 창(_blank · 이름 붙인 창, 대소문자 무관)이면 「새 창」 을 읽어 주고 rel 에 noopener noreferrer 를 늘 더한다 */
  target?: AnchorHTMLAttributes<HTMLAnchorElement>['target'];
  /** href 링크의 관계 (nofollow · sponsored …). 사용자가 넣은 주소면 href 를 lib/url 의 safeHref 로 거른다 */
  rel?: string;
  /** 고르는 카드면 true/false 를 준다 (aria-pressed). 굵은 테두리 대신 안쪽 고리라 크기가 그대로다 */
  selected?: boolean;
  disabled?: boolean;
  /**
   * 머리 줄을 선으로 나누고 내용은 가장자리까지 채운다 — 백오피스의 표·목록 카드.
   * 머리 줄은 leading · title · trailing 을 한 줄로 두고, 내용(children)에는 여백을 주지 않는다
   */
  divided?: boolean;
  /** 제목 요소 — 문서 구조에 맞춰 (기본 span) */
  titleAs?: 'span' | 'h2' | 'h3';
}

const variants: Record<CardVariant, string> = {
  outline: 'bg-surface shadow-[inset_0_0_0_1px_var(--color-border)]',
  elevated: 'bg-surface-raised shadow-2',
  filled: 'bg-surface-2',
  accent: 'bg-accent-soft',
};

const pad = { none: '', sm: 'p-4', md: 'p-5', lg: 'p-6' };

/** 내용을 한 덩어리로 묶는 면. 눌리는 카드는 0.97배로 눌렸다 snappy 로 돌아온다. */
export function Card({
  variant = 'outline',
  media,
  leading,
  title,
  description,
  trailing,
  footer,
  padding = 'md',
  onPress,
  href,
  target,
  rel,
  selected,
  disabled = false,
  divided = false,
  titleAs: Title = 'span',
  className,
  children,
  ...rest
}: CardProps) {
  const t = useUiText();
  const interactive = !!(onPress || href);
  const { pressProps } = usePress<HTMLElement>({ disabled: disabled || !interactive });
  const head = (title || leading || trailing) && (
    <div className="flex items-start gap-3">
      {leading && <div className="shrink-0">{leading}</div>}
      <div className="min-w-0 flex-1">
        {title && <Title className="block text-headline">{title}</Title>}
        {description && <span className="mt-1 block text-body text-text-muted">{description}</span>}
      </div>
      {trailing && <div className="shrink-0">{trailing}</div>}
    </div>
  );
  const body = divided ? (
    <>
      {media && <div className="overflow-hidden">{media}</div>}
      {(title || leading || trailing) && (
        <div className="flex min-h-12 items-center gap-2 border-b border-border px-4 py-3">
          {leading && <div className="shrink-0">{leading}</div>}
          <div className="flex min-w-0 flex-1 items-baseline gap-2">
            {title && <Title className="truncate text-body font-bold">{title}</Title>}
            {description && <span className="truncate text-caption text-text-subtle">{description}</span>}
          </div>
          {trailing && <div className="shrink-0">{trailing}</div>}
        </div>
      )}
      {children}
      {footer && <div className="border-t border-border px-4 py-3 text-caption text-text-muted">{footer}</div>}
    </>
  ) : (
    <>
      {media && <div className="overflow-hidden">{media}</div>}
      {(head || children || footer) && (
        <div className={cn('flex flex-col', padding === 'none' ? 'gap-0' : 'gap-3', pad[padding])}>
          {head}
          {children}
          {footer && <div className="text-caption text-text-muted">{footer}</div>}
        </div>
      )}
    </>
  );
  const cls = cn(
    'relative block w-full min-w-0 overflow-hidden rounded-lg text-left text-text',
    variants[variant],
    selected && 'shadow-[inset_0_0_0_2px_var(--color-accent-strong)]',
    interactive && 'pressable cursor-pointer outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus',
    interactive && variant === 'outline' && !selected && 'hover:shadow-[inset_0_0_0_1px_var(--color-border-strong)]',
    disabled && 'pointer-events-none opacity-38',
    className,
  );
  if (href) {
    return (
      <a
        href={disabled ? undefined : href}
        target={target}
        rel={linkRel(rel, target)}
        aria-disabled={disabled || undefined}
        onClick={onPress}
        {...pressProps}
        {...rest}
        className={cls}
      >
        {body}
        {opensNewWindow(target) && <span className="sr-only">{t.newWindow}</span>}
      </a>
    );
  }
  if (onPress) {
    return (
      <button type="button" aria-pressed={selected} disabled={disabled} onClick={onPress} {...pressProps} {...(rest as HTMLAttributes<HTMLButtonElement>)} className={cls}>
        {body}
      </button>
    );
  }
  return (
    <div {...rest} className={cls}>
      {body}
    </div>
  );
}
