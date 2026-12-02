'use client';
import { Check, Copy } from 'lucide-react';
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type MouseEvent } from 'react';
import { Icon } from '../icons/Icon.tsx';
import { useAnnounce } from '../lib/announce.ts';
import { copyText } from '../lib/clipboard.ts';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { Button, type ButtonSize, type ButtonVariant } from './Button.tsx';
import { IconButton, type IconButtonSize, type IconButtonVariant } from './IconButton.tsx';

export { copyText };

/** 버튼에 그대로 넘기는 속성 (id · data-* · aria-* 등) — 이름 · 누름 · 꺼짐은 CopyButton 이 정한다 */
type CopyButtonPassthrough = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'onClick' | 'onCopy' | 'disabled' | 'className' | 'type' | 'aria-label' | 'aria-pressed'>;

interface CopyButtonBase extends CopyButtonPassthrough {
  /** 넣을 글. 함수면 누르는 순간 부른다 (지금 입력칸 값 등) */
  text: string | (() => string);
  /** 버튼 이름 (아이콘 모양에서는 읽어 주는 이름). 기본은 화면 언어의 「복사」 */
  label?: string;
  /** 복사한 뒤 잠깐 보이고 읽어 주는 글. 기본 「복사됨」 */
  copiedLabel?: string;
  /** 둘 다 실패했을 때 읽어 주는 글 */
  failedLabel?: string;
  onCopy?: (text: string) => void;
  onCopyError?: () => void;
  disabled?: boolean;
  className?: string;
}

export type CopyButtonProps = CopyButtonBase &
  (
    | { appearance?: 'icon'; variant?: IconButtonVariant; size?: IconButtonSize }
    | { appearance: 'button'; variant?: ButtonVariant; size?: ButtonSize }
  );

/**
 * 누르면 글을 복사하고 잠깐 체크 + 「복사됨」으로 바뀐다(동작 줄이기와 같은 길이). 결과는 화면 읽기 프로그램에 조용히(polite) 알린다.
 * 아이콘 버튼(IconButton) 또는 글자 버튼(Button) 모양.
 */
export function CopyButton({ text, label, copiedLabel, failedLabel, onCopy, onCopyError, disabled, className, ...look }: CopyButtonProps) {
  const { appearance: _a, variant: _v, size: _s, ...rest } = look;
  const t = useUiText();
  const m = useMotionTokens();
  const [result, setResult] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const announce = useAnnounce();

  const name = label ?? t.copyLabel;
  const done = copiedLabel ?? t.copyDone;
  const copied = result === 'copied';

  const press = async (e: MouseEvent<HTMLElement>) => {
    e.preventDefault();
    const value = typeof text === 'function' ? text() : text;
    const ok = await copyText(value);
    clearTimeout(timer.current);
    setResult(ok ? 'copied' : 'failed');
    announce(ok ? done : (failedLabel ?? t.copyFailed));
    if (ok) {
      haptic('selection');
      onCopy?.(value);
    }
    else onCopyError?.();
    // 토큰에 1.5초 안팎의 시간이 없어 Spinner 의 숨쉬기 한 번과 같은 길이(deliberate × 2)를 쓴다
    timer.current = setTimeout(() => setResult('idle'), m.duration('deliberate') * 2 * 1000);
  };

  if (look.appearance === 'button') {
    return (
      <Button {...rest} variant={look.variant ?? 'secondary'} size={look.size} leadingIcon={copied ? Check : Copy} disabled={disabled} onClick={press} className={className}>
        {/* 두 글을 겹쳐 두고 하나만 보인다 — 「복사됨」으로 바뀌어도 버튼 폭이 그대로다 */}
        <span className="inline-grid">
          <span aria-hidden={copied} className={cn('[grid-area:1/1]', copied && 'invisible')}>
            {name}
          </span>
          <span aria-hidden={!copied} className={cn('[grid-area:1/1]', !copied && 'invisible')}>
            {done}
          </span>
        </span>
      </Button>
    );
  }
  // 채운 바탕(filled · tonal) 위에서는 초록 대비가 모자라 글자색 그대로 둔다
  const tinted = look.variant === undefined || look.variant === 'ghost' || look.variant === 'outline';
  return (
    <IconButton {...rest} label={name} variant={look.variant} size={look.size} disabled={disabled} onClick={press} className={className}>
      <Icon icon={copied ? Check : Copy} size={look.size === 'lg' ? 'lg' : look.size === 'sm' ? 'sm' : 'md'} className={cn(copied && tinted && 'text-success')} />
    </IconButton>
  );
}
