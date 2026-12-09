'use client';
import type { ButtonHTMLAttributes, MouseEvent, Ref } from 'react';
import { Spinner } from '../feedback/Spinner.tsx';
import { Icon, type IconSize, type LucideIcon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { usePress } from '../lib/usePress.ts';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** 로딩 중에도 너비는 그대로다 — 라벨은 자리만 지키고 Spinner(sm · 글자색)가 그 위 가운데에 겹친다 */
  loading?: boolean;
  leadingIcon?: LucideIcon;
  trailingIcon?: LucideIcon;
  /** 부모 너비를 꽉 채운다. 가로 줄(flex) 안에 다른 요소와 함께 두면 그 요소 몫을 뺀 남은 폭만 채운다(줄어든다) */
  block?: boolean;
  /** 주면 같은 모양의 링크(<a>)가 된다 — 다른 화면으로 옮기는 버튼. 꺼져 있으면 주소를 떼어 누를 수 없다 */
  href?: string;
  /** 그려진 요소 — href 가 있으면 <a>, 없으면 <button> */
  ref?: Ref<HTMLButtonElement | HTMLAnchorElement>;
}

// 올림·누름 색은 pressable 의 상태 겹(state.hover · state.pressed)이 맡는다 — 종류마다 따로 정하지 않는다.
const variants: Record<ButtonVariant, string> = {
  primary: 'bg-(--button-primary-bg) text-(--button-primary-fg)',
  secondary: 'bg-(--button-secondary-bg) text-(--button-secondary-fg) shadow-[inset_0_0_0_1px_var(--button-secondary-border)]',
  ghost: 'text-(--button-ghost-fg)',
  danger: 'bg-(--button-danger-bg) text-(--button-danger-fg)',
};

// 높이는 최소값이다 — 큰 글자 설정에서 글이 커지면 버튼도 같이 커지고 글을 자르지 않는다.
const sizes: Record<ButtonSize, { box: string; icon: IconSize }> = {
  sm: { box: 'min-h-(--button-height-sm) px-3 gap-2 rounded-sm text-caption font-semibold', icon: 'sm' },
  md: { box: 'min-h-(--button-height-md) px-4 gap-2 rounded-md text-label', icon: 'md' },
  lg: { box: 'min-h-(--button-height-lg) px-6 gap-2 rounded-lg text-body font-semibold', icon: 'md' },
};

/** 주요·보조·투명·위험 버튼. 누르면 0.97배로 눌렸다가 snappy 스프링으로 돌아온다. */
export function Button({ variant = 'primary', size = 'md', leadingIcon, trailingIcon, children, ...rest }: ButtonProps) {
  const s = sizes[size];
  return (
    <ButtonShell {...rest} look={cn(s.box, variants[variant])}>
      {leadingIcon && <Icon icon={leadingIcon} size={s.icon} />}
      {children}
      {trailingIcon && <Icon icon={trailingIcon} size={s.icon} />}
    </ButtonShell>
  );
}

export interface ButtonShellProps extends Omit<ButtonProps, 'variant' | 'size' | 'leadingIcon' | 'trailingIcon'> {
  /** 크기 · 색 · 모서리 — 껍데기를 쓰는 부품의 몫 */
  look: string;
}

/**
 * Button · SocialButton 이 함께 쓰는 껍데기 — 누름 · 꺼짐 · 로딩(라벨은 자리만 지키고 Spinner 가 겹침) · 링크 모양. 겉모양은 look 으로 받는다.
 * 앱에서 직접 쓰지 않는다 — 새 모양이 필요하면 Button 에 종류를 더한다.
 */
export function ButtonShell({
  look,
  loading = false,
  block = false,
  disabled,
  className,
  children,
  onClick,
  onPointerDown,
  onKeyDown,
  onKeyUp,
  type = 'button',
  href,
  ref,
  ...rest
}: ButtonShellProps) {
  const inert = disabled || loading;
  const link = href !== undefined;
  const { pressProps } = usePress<HTMLButtonElement>({ onPointerDown, onKeyDown, onKeyUp, disabled: inert, keys: link ? ['Enter'] : undefined });
  const base = cn(
    // block 은 줄 옆에 다른 버튼이 있으면 남은 폭만 채운다(shrink) — 줄지 않으면 옆 버튼이 칸 밖으로 밀린다
    `hit-area pressable disabled-state inline-flex ${block ? 'shrink' : 'shrink-0'} cursor-pointer items-center justify-center py-1 whitespace-nowrap select-none`,
    'outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus',
    loading && 'cursor-progress',
    block && 'w-full',
    look,
  );
  const content = (
    <>
      <span className={cn('inline-flex items-center gap-[inherit] transition-opacity duration-fast ease-standard', loading && 'opacity-0')}>{children}</span>
      {loading && <Spinner size="sm" tone="current" decorative className="absolute inset-0 m-auto" />}
    </>
  );
  if (link) {
    return (
      <a
        ref={ref as Ref<HTMLAnchorElement>}
        href={inert ? undefined : href}
        aria-disabled={inert || undefined}
        onClick={(e: MouseEvent<HTMLAnchorElement>) => {
          if (inert) e.preventDefault();
          else (onClick as ((e: MouseEvent<HTMLAnchorElement>) => void) | undefined)?.(e);
        }}
        {...(pressProps as object)}
        {...(rest as object)}
        className={cn(base, inert && 'pointer-events-none opacity-(--state-disabled)', className)}
      >
        {content}
      </a>
    );
  }
  return (
    <button
      ref={ref as Ref<HTMLButtonElement>}
      type={type}
      disabled={disabled}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      onClick={(e: MouseEvent<HTMLButtonElement>) => {
        if (loading) {
          e.preventDefault();
          return;
        }
        onClick?.(e);
      }}
      {...pressProps}
      {...rest}
      className={cn(base, className)}
    >
      {content}
    </button>
  );
}
