'use client';
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type MouseEvent, type ReactNode, type Ref } from 'react';
import { Icon, type IconSize, type LucideIcon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { usePress } from '../lib/usePress.ts';
import { useElementAnimate } from '../lib/useElementAnimate.ts';

export type IconButtonVariant = 'filled' | 'tonal' | 'outline' | 'ghost';
export type IconButtonSize = 'sm' | 'md' | 'lg';

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label' | 'aria-pressed'> {
  /** 읽어 주는 이름 — 아이콘만 있으므로 반드시 준다 */
  label: string;
  icon?: LucideIcon;
  /** icon 대신 직접 그릴 내용 (예: 테마 전환의 해·달 겹침) */
  children?: ReactNode;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  /** 주면 켜고 끄는 버튼이 된다 (aria-pressed) — 제어 모드. 부모가 상태를 가진다 */
  pressed?: boolean;
  /** 비제어 토글의 처음 상태. pressed 와 함께 쓰지 않는다 */
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  /** 켜질 때 아이콘 속을 채운다 (하트·별) */
  fillWhenPressed?: boolean;
  /** 켜질 때 아이콘이 bouncy 스프링으로 톡 튀어 오른다 */
  pop?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

// 올림·누름 색은 pressable 의 상태 겹이 맡는다.
const variants: Record<IconButtonVariant, string> = {
  filled: 'bg-primary text-on-primary',
  tonal: 'bg-accent-soft text-accent-strong',
  // 켜진 토글(aria-pressed=true)은 고른 칸 규칙과 같이 옅은 강조 바탕 + 강조 글자 — 꺼진 모양과 구분되게(DESIGN.md 5장)
  outline: 'text-text shadow-[inset_0_0_0_1px_var(--color-border-strong)] aria-pressed:bg-accent-soft aria-pressed:text-accent-strong aria-pressed:shadow-[inset_0_0_0_1px_var(--color-accent-strong)]',
  ghost: 'text-text aria-pressed:bg-accent-soft aria-pressed:text-accent-strong',
};

const sizes: Record<IconButtonSize, { box: string; icon: IconSize }> = {
  sm: { box: 'size-(--icon-button-size-sm)', icon: 'sm' },
  md: { box: 'size-(--icon-button-size-md)', icon: 'md' },
  lg: { box: 'size-(--icon-button-size-lg)', icon: 'lg' },
};

/** 아이콘 하나짜리 버튼. 누르면 0.9배로 눌린다. pressed 를 주면 토글이 된다. */
export function IconButton({
  label,
  icon,
  children,
  variant = 'ghost',
  size = 'md',
  pressed: controlled,
  defaultPressed,
  onPressedChange,
  fillWhenPressed = false,
  pop = false,
  disabled,
  className,
  onClick,
  onPointerDown,
  onKeyDown,
  onKeyUp,
  type = 'button',
  ref,
  ...rest
}: IconButtonProps) {
  const [own, setOwn] = useState(defaultPressed);
  const pressed = controlled ?? own;
  const { pressProps } = usePress<HTMLButtonElement>({ onPointerDown, onKeyDown, onKeyUp, disabled });
  const m = useMotionTokens();
  const [scope, animate] = useElementAnimate<HTMLSpanElement>();
  const was = useRef(pressed);

  // 꺼짐 → 켜짐 순간에만 튄다. 동작 줄이기에서는 크기 대신 투명도로.
  useEffect(() => {
    if (pop && pressed && was.current === false && scope.current) {
      if (m.reduced) animate(scope.current, { opacity: [0.4, 1] }, m.fade);
      else animate(scope.current, { scale: [0.6, 1] }, m.spring('bouncy'));
    }
    was.current = pressed;
  }, [pressed, pop, animate, scope, m]);

  const s = sizes[size];
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      aria-label={label}
      aria-pressed={pressed}
      onClick={(e: MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);
        if (e.defaultPrevented || pressed === undefined) return;
        if (controlled === undefined) setOwn(!pressed);
        onPressedChange?.(!pressed);
      }}
      {...pressProps}
      {...rest}
      className={cn(
        'hit-area pressable disabled-state inline-grid shrink-0 cursor-pointer place-items-center rounded-full select-none [--press-scale:var(--motion-press-scale-icon)]',
        'outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus',
        s.box,
        variants[variant],
        className,
      )}
    >
      <span ref={scope} className="grid place-items-center [grid-area:1/1]">
        {children ??
          (icon && (
            <Icon
              icon={icon}
              size={s.icon}
              fill={fillWhenPressed && pressed ? 'currentColor' : 'none'}
              className="transition-[fill] duration-fast ease-standard"
            />
          ))}
      </span>
    </button>
  );
}
