'use client';
import { X, type LucideIcon } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { IconButton } from '../actions/IconButton.tsx';
import { Icon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { PresenceReset, useMotionTokens } from '../lib/motion.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { alertTones, type AlertTone } from './alertTones.ts';

/*
 * InlineAlert 는 지역 알림이다 — 카드·시트·폼 "안"에서 그 자리의 내용에 대해 말한다 (예: 이 장면의 음성이 아직 없어요).
 * 화면 전체에 대해 잠깐 알리는 일(저장됨, 실행 취소)은 전역 Toast 를 쓴다.
 */

export type InlineAlertTone = Exclude<AlertTone, 'accent'>;

export interface InlineAlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: InlineAlertTone;
  title?: ReactNode;
  /** false 면 아이콘 없이 */
  icon?: LucideIcon | false;
  /** 오른쪽 아래(좁으면 아래 줄)에 놓을 버튼 */
  action?: ReactNode;
  /** 주면 제어 모드 — 보임 여부는 부모 상태. false 가 되면 접히며 사라진다 */
  open?: boolean;
  /** 비제어 시작값. 비제어에서는 닫기 버튼을 누르면 스스로 접힌다 */
  defaultOpen?: boolean;
  /** 주면 닫기 버튼이 생긴다 */
  onDismiss?: () => void;
  /** 열린 채로 내용이 다시 바뀌었을 때(예: 다시 검사해도 오류) 이 값을 바꾸면 주의 움직임을 한 번 더 한다 */
  pulseKey?: string | number;
}

/** 그 자리에 머무는 알림. 위험은 role="alert" 로 바로 읽히고, 나머지는 role="status" 로 차분히 읽힌다. */
// 알림은 "스르륵" 이 아니라 "툭" 나와야 한다 — 자리는 빠르게 열고, 상자는 튕기며 앉고, 아이콘이 성격대로 한 번 주의를 끈다
const cue: Record<InlineAlertTone, Record<string, number[]>> = {
  danger: { x: [0, -5, 5, -3, 3, 0] },
  warning: { rotate: [0, -14, 12, -8, 5, 0] },
  success: { scale: [0.5, 1.2, 1] },
  info: { scale: [0.7, 1.1, 1] },
};
const cueHaptic: Partial<Record<InlineAlertTone, 'error' | 'success'>> = { danger: 'error', success: 'success' };

export function InlineAlert({
  tone = 'info',
  title,
  icon,
  action,
  open: openProp,
  defaultOpen = true,
  onDismiss,
  pulseKey,
  className,
  children,
  ...rest
}: InlineAlertProps) {
  const ui = useUiText();
  const t = alertTones[tone];
  const m = useMotionTokens();
  const [inner, setInner] = useState(defaultOpen);
  const open = openProp ?? inner;
  const dismiss = onDismiss
    ? () => {
        if (openProp === undefined) setInner(false);
        onDismiss();
      }
    : undefined;

  // 처음부터 열려 있던 알림은 조용히, 닫혀 있다가 열리거나 열린 채 pulseKey 가 바뀌면 주의 움직임 + 진동.
  // 직전 값과 비교하므로 개발 모드에서 효과가 두 번 돌아도 한 번만 일어난다.
  const [cueRun, setCueRun] = useState(0);
  const prev = useRef({ open, pulseKey });
  useEffect(() => {
    const was = prev.current;
    prev.current = { open, pulseKey };
    const opened = open && !was.open;
    const pulsed = open && was.open && pulseKey !== was.pulseKey;
    if (!opened && !pulsed) return;
    setCueRun((n) => n + 1);
    const h = cueHaptic[tone];
    if (h) haptic(h);
  }, [open, pulseKey, tone]);

  const iconCue = cueRun > 0 && !m.reduced ? cue[tone] : undefined;
  // 제목·행동·닫기 없이 설명만 있으면 아이콘을 설명 첫 줄 가운데에 둔다 — 아이콘(icon.size.md)이 설명 줄 높이(type.caption)보다 커서
  // 위에 붙이면 아래로 처져 보인다. 칸 높이를 그 줄 높이로 두면 밀도마다 바뀌는 줄 높이를 따라가고, 여러 줄이어도 첫 줄에 맞는다
  const plain = !title && !action && !dismiss;

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          key="inline-alert"
          className="overflow-hidden"
          initial={m.reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
          animate={m.reduced ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
          exit={
            m.reduced
              ? { opacity: 0, transition: m.fade }
              : { height: 0, opacity: 0, transition: { duration: m.duration('fast'), ease: m.ease('exit') } }
          }
          transition={m.reduced ? m.fade : { ...m.spring('snappy'), opacity: { duration: m.duration('instant') } }}
        >
          <motion.div
            role={tone === 'danger' ? 'alert' : 'status'}
            {...(rest as object)}
            initial={m.reduced ? false : { scale: 0.94 }}
            animate={{ scale: 1 }}
            transition={m.spring('bouncy')}
            className={cn('flex items-start gap-3 rounded-lg p-4 text-text', t.box, className)}
          >
            {icon !== false && (
              <motion.span
                key={cueRun}
                className={cn('flex shrink-0', plain && 'h-(--text-caption--line-height) items-center')}
                initial={false}
                animate={iconCue ?? {}}
                transition={{ duration: m.duration('slow'), ease: m.ease('standard') }}
              >
                <Icon icon={icon ?? t.glyph} className={t.icon} />
              </motion.span>
            )}
            <div className="min-w-0 flex-1">
              <PresenceReset deferred>
                {title && <p className={cn('text-label', tone !== 'info' && t.icon)}>{title}</p>}
                {children && <div className={cn('text-caption', title ? 'mt-1' : undefined)}>{children}</div>}
                {action && <div className="mt-3 flex flex-wrap gap-2">{action}</div>}
              </PresenceReset>
            </div>
            {dismiss && <IconButton label={ui.dismiss} icon={X} size="sm" onClick={dismiss} className="-my-1 -mr-1" />}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
