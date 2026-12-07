'use client';
import { RefreshCw } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useId, type ReactNode } from 'react';
import { Button } from '../actions/Button.tsx';
import { Avatar } from '../data-display/Avatar.tsx';
import { Banner } from '../feedback/Banner.tsx';
import { cn } from '../lib/cn.ts';
import { PresenceReset, useMotionTokens } from '../lib/motion.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface EditLockHolder {
  /** 편집 중인 사람 이름 */
  name: string;
  /** 얼굴 그림 주소 (없으면 머리글자) */
  src?: string;
}

export interface SaveBarProps {
  /** 저장하지 않은 변경이 있는가 — true 인 동안만 막대가 보인다 */
  dirty: boolean;
  onSave: () => void;
  /** 변경 버리기. 없으면 「취소」 버튼이 없다 */
  onCancel?: () => void;
  /** 저장 중 — 저장 버튼에 로딩, 취소는 막는다 */
  saving?: boolean;
  /** 아직 저장할 수 없는 변경(검사에 걸린 칸 등) — 막대 · 취소는 그대로 두고 저장 버튼만 끈다. 까닭은 message 로 보인다 */
  saveDisabled?: boolean;
  /** 막대 글 (기본: 저장하지 않은 변경이 있어요 · saveDisabled 면 아직 저장할 수 없어요. 오류가 있는 칸을 수정해 주세요.) */
  message?: ReactNode;
  saveLabel?: string;
  cancelLabel?: string;
  /** 변경이 남은 채 탭을 닫거나 다른 사이트로 가려 하면 브라우저가 한 번 묻게 한다 */
  guardUnload?: boolean;
  /** 남이 편집 중이면 그 사람 — 저장 막대 대신 「○○ 님이 편집 중이에요 · 읽기 전용」 띠가 보인다 */
  lockedBy?: EditLockHolder | null;
  /** 잠금 띠의 「새로고침」 */
  onReload?: () => void;
  /** 붙는 쪽 (기본 bottom — 화면 아래에 붙어 따라온다) */
  edge?: 'top' | 'bottom';
  className?: string;
}

/** beforeunload 처리기 — 브라우저가 「사이트에서 나갈까요?」를 묻게 한다(문구는 브라우저가 정한다) */
export function blockUnload(e: { preventDefault: () => void; returnValue?: unknown }) {
  e.preventDefault();
  // 예전 Chrome · Safari 는 returnValue 를 채워야 묻는다
  e.returnValue = '';
}

/**
 * 저장하지 않은 변경 막대 — 변경이 생기면 화면 아래(또는 위)에 붙어 「저장 · 취소」를 내민다. 자동 저장 화면이면 이 막대 대신 SaveStatus 만 쓴다.
 * lockedBy 를 주면 같은 자리에 편집 잠금 띠(Banner + Avatar)를 보인다 — 읽기 전용이라 저장 막대는 나오지 않는다.
 */
export function SaveBar({ dirty, onSave, onCancel, saving = false, saveDisabled = false, message, saveLabel, cancelLabel, guardUnload = false, lockedBy, onReload, edge = 'bottom', className }: SaveBarProps) {
  const t = useUiText();
  const m = useMotionTokens();
  const messageId = useId();
  const locked = !!lockedBy;
  const guarding = guardUnload && dirty && !locked;
  useEffect(() => {
    if (!guarding) return;
    window.addEventListener('beforeunload', blockUnload);
    return () => window.removeEventListener('beforeunload', blockUnload);
  }, [guarding]);

  const stick = cn('sticky z-10', edge === 'bottom' ? 'bottom-0 py-3' : 'top-0 py-3', className);
  if (lockedBy) {
    return (
      <div className={stick}>
        <Banner
          tone="warning"
          icon={false}
          title={
            <span className="inline-flex items-center gap-2 align-middle">
              <Avatar name={lockedBy.name} src={lockedBy.src} size="sm" decorative />
              {fill(t.editLockTitle, { name: lockedBy.name })}
            </span>
          }
          action={
            onReload && (
              <Button size="sm" variant="secondary" leadingIcon={RefreshCw} onClick={onReload}>
                {t.saveReload}
              </Button>
            )
          }
          className="rounded-md"
        >
          {t.editLockBody}
        </Banner>
      </div>
    );
  }

  const from = edge === 'bottom' ? 8 : -8;
  return (
    <AnimatePresence initial={false}>
      {dirty && (
        <motion.div
          key="save-bar"
          role="region"
          aria-label={t.saveBarLabel}
          initial={m.reduced ? { opacity: 0 } : { opacity: 0, y: from }}
          animate={m.reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={m.reduced ? { opacity: 0 } : { opacity: 0, y: from }}
          transition={m.reduced ? m.fade : { duration: m.duration('base'), ease: m.ease('enter') }}
          className={stick}
        >
          <PresenceReset deferred>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-md bg-surface-raised py-2 pr-3 pl-4 shadow-2 ring-1 ring-border">
              <p id={saveDisabled ? messageId : undefined} className="min-w-0 flex-1 basis-48 text-label font-normal text-text">
                {message ?? (saveDisabled ? t.saveBlocked : t.saveDirty)}
              </p>
              <div className="flex shrink-0 items-center gap-2">
                {onCancel && (
                  <Button size="sm" variant="ghost" disabled={saving} onClick={onCancel}>
                    {cancelLabel ?? t.cancel}
                  </Button>
                )}
                {/* 꺼진 까닭은 막대 글이 말한다 — 다른 부품처럼 disabled 로 끄고 설명으로 잇는다 */}
                <Button size="sm" loading={saving} disabled={saveDisabled || undefined} aria-describedby={saveDisabled ? messageId : undefined} onClick={onSave}>
                  {saveLabel ?? t.save}
                </Button>
              </div>
            </div>
          </PresenceReset>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
