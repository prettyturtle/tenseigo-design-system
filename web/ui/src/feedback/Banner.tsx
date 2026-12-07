'use client';
import { X, type LucideIcon } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import { IconButton } from '../actions/IconButton.tsx';
import { Icon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { PresenceReset, useMotionTokens } from '../lib/motion.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { alertTones, type AlertTone } from './alertTones.ts';

/*
 * Banner 는 페이지 맨 위에 걸리는 띠 알림이다 — 화면 전체(또는 앱 전체)의 지속되는 상태를 말한다 (오프라인, 점검 예정, 계절 이벤트).
 * 잠깐 알리고 사라질 일은 Toast, 카드·폼 안의 지역 알림은 InlineAlert.
 */

export type BannerTone = AlertTone;

export interface BannerProps {
  /** 열림은 부모 상태. false 가 되면 높이를 접으며 사라진다 */
  open?: boolean;
  tone?: BannerTone;
  /** false 면 아이콘 없이 */
  icon?: LucideIcon | false;
  title?: ReactNode;
  children?: ReactNode;
  /** 오른쪽(좁으면 아래 줄) 버튼 하나 */
  action?: ReactNode;
  /** 주면 닫기(×) 버튼이 생긴다 */
  onDismiss?: () => void;
  className?: string;
}

/** 페이지 맨 위 띠. 위험은 role="alert", 나머지는 role="status". 닫히면 높이를 접어 아래 내용이 한 번에 부드럽게 올라온다. */
export function Banner({ open = true, tone = 'info', icon, title, children, action, onDismiss, className }: BannerProps) {
  const ui = useUiText();
  const m = useMotionTokens();
  const t = alertTones[tone];
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          key="banner"
          initial={m.reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
          animate={m.reduced ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
          exit={m.reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
          transition={m.reduced ? m.fade : { height: { duration: m.duration('base'), ease: m.ease('emphasized') }, opacity: { duration: m.duration('fast'), ease: m.ease('standard') } }}
          className="overflow-hidden"
        >
          <PresenceReset deferred>
            <div role={tone === 'danger' ? 'alert' : 'status'} className={cn('w-full text-text', t.box, className)}>
              <div className="mx-auto flex max-w-screen-xl flex-wrap items-center gap-x-3 gap-y-2 py-2 pr-2 pl-4 sm:pl-5">
                {icon !== false && <Icon icon={icon || t.glyph} size="md" className={t.icon} />}
                <p className="min-w-0 flex-1 basis-48 text-label font-normal">
                  {title && <span className={cn('font-semibold', tone !== 'info' && t.icon)}>{title} </span>}
                  {children}
                </p>
                {(action || onDismiss) && (
                  <div className="flex shrink-0 items-center gap-1">
                    {action}
                    {onDismiss && <IconButton label={ui.dismiss} icon={X} size="sm" onClick={onDismiss} />}
                  </div>
                )}
              </div>
            </div>
          </PresenceReset>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
