'use client';
import { motion} from 'motion/react';
import { useEffect, useId, useRef, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Button, type ButtonVariant } from '../actions/Button.tsx';
import { hanamaru, Stamp } from '../learning/Stamp.tsx';
import { cn } from '../lib/cn.ts';
import { PresenceReset, useMotionTokens } from '../lib/motion.ts';
import { useTheme } from '../theme/ThemeProvider.tsx';
import { isComposingKey } from '../inputs/hooks.ts';
import { focusables } from './floating.ts';
import { modalHandlers, useModalDialog, usePresence } from './modal.ts';
import { burstParticles } from './particles.ts';
import { useElementAnimate } from '../lib/useElementAnimate.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import type { UiText } from '../lib/uiText.ts';

export type DialogVariant = 'alert' | 'confirm' | 'danger' | 'stacked' | 'input' | 'celebration';
export type DialogActionRole = 'cancel' | 'confirm' | 'destructive';

export interface DialogAction {
  /** onRequestClose 로 돌려받는 값 */
  value: string;
  label: string;
  /** cancel 은 가로 배치에서 왼쪽, 세로 배치에서 맨 아래. 없으면 보조 버튼 */
  role?: DialogActionRole;
  disabled?: boolean;
  loading?: boolean;
}

/** DESIGN.md 「변형 목록 — Dialog」 표 그대로. 세 플랫폼이 같은 표를 쓴다 */
export const DIALOG_VARIANTS = {
  alert: { closeOnOutside: true, initialFocus: 'confirm', layout: 'row' },
  confirm: { closeOnOutside: true, initialFocus: 'confirm', layout: 'row' },
  danger: { closeOnOutside: false, initialFocus: 'cancel', layout: 'row' },
  stacked: { closeOnOutside: false, initialFocus: 'confirm', layout: 'column' },
  input: { closeOnOutside: false, initialFocus: 'field', layout: 'row' },
  celebration: { closeOnOutside: true, initialFocus: 'confirm', layout: 'row' },
} as const satisfies Record<DialogVariant, { closeOnOutside: boolean; initialFocus: 'confirm' | 'cancel' | 'field'; layout: 'row' | 'column' }>;

/** 버튼 순서는 세 플랫폼 모두 "취소 왼쪽, 확인 오른쪽". 세로로 쌓을 때는 취소가 맨 아래 */
export function orderDialogActions(actions: DialogAction[], layout: 'row' | 'column'): DialogAction[] {
  const cancel = actions.filter((a) => a.role === 'cancel');
  const rest = actions.filter((a) => a.role !== 'cancel');
  return layout === 'row' ? [...cancel, ...rest] : [...rest, ...cancel];
}

/** 변형마다 기본 버튼 — 글자는 화면 언어(UiTextProvider)를 따른다 */
function defaultActions(variant: DialogVariant, t: UiText): DialogAction[] {
  const cancel: DialogAction = { value: 'cancel', label: t.cancel, role: 'cancel' };
  switch (variant) {
    case 'alert':
      return [{ value: 'confirm', label: t.ok, role: 'confirm' }];
    case 'confirm':
      return [cancel, { value: 'confirm', label: t.ok, role: 'confirm' }];
    case 'danger':
      return [cancel, { value: 'confirm', label: t.delete, role: 'destructive' }];
    case 'stacked':
      return [cancel];
    case 'input':
      return [cancel, { value: 'confirm', label: t.save, role: 'confirm' }];
    case 'celebration':
      return [{ value: 'confirm', label: t.continue, role: 'confirm' }];
  }
}

export interface DialogProps {
  /** 주면 제어 모드 — 열림은 부모 상태 */
  open?: boolean;
  /** 비제어 시작값. 비제어에서는 닫기 요청이 오면 스스로 닫힌다 */
  defaultOpen?: boolean;
  /** 닫아 달라는 요청 — 누른 버튼의 value, 'outside'(바깥 누름), 'escape'(Esc·뒤로 가기). 제어 모드에서는 부모가 open 을 false 로 바꿔 닫는다 */
  onRequestClose?: (reason: string) => void;
  variant?: DialogVariant;
  title: ReactNode;
  description?: ReactNode;
  /** 설명 아래 내용 자리 (입력 변형의 입력칸 등) */
  children?: ReactNode;
  /** 넘긴 순서와 상관없이 cancel 은 왼쪽(세로면 맨 아래)에 놓인다. 없으면 변형의 기본 버튼 */
  actions?: DialogAction[];
  /** 입력 변형: 확인 버튼·Enter 로 제출. 검사 후 부모가 닫는다. 없으면 onRequestClose(확인 value) */
  onSubmit?: () => void;
  /** 축하 변형 위쪽 그림. 기본은 하나마루 도장 */
  art?: ReactNode;
  /** 축하 변형: 계절 조각을 한 번 흩날린다 */
  particles?: boolean;
  /** 바깥 눌러 닫기. 기본은 변형 표를 따른다. 닫지 않는 창은 바깥을 누르면 살짝 튄다 */
  closeOnOutside?: boolean;
  /** 닫힘 움직임이 끝난 뒤 */
  onClosed?: () => void;
}

/**
 * 화면 가운데 확인 창 — 여섯 변형(알림 · 확인 · 위험 · 세로 버튼 · 입력 · 축하). 열리면 뒤를 막고(포커스 가둠), Esc 로 닫히며,
 * 닫히면 연 버튼으로 포커스가 돌아간다. 0.94배에서 gentle 스프링으로 떠오르고, 0.97배로 빠르게 사라진다.
 */
export function Dialog({ open: openProp, defaultOpen = false, onRequestClose, ...props }: DialogProps) {
  const presence = usePresence(openProp, defaultOpen, onRequestClose, props.onClosed);
  if (!presence.shown) return null;
  return createPortal(
    <PresenceReset>
      <DialogSurface {...props} open={presence.open} onRequestClose={presence.requestClose} onExited={presence.exited} />
    </PresenceReset>,
    document.body,
  );
}

const roleButton = (role: DialogActionRole | undefined, layout: 'row' | 'column'): ButtonVariant =>
  role === 'confirm' ? 'primary' : role === 'destructive' ? 'danger' : role === 'cancel' && layout === 'column' ? 'ghost' : 'secondary';

function DialogSurface({
  open,
  onRequestClose,
  variant = 'confirm',
  title,
  description,
  children,
  actions,
  onSubmit,
  art,
  particles = true,
  closeOnOutside,
  onExited,
}: Omit<DialogProps, 'open' | 'onRequestClose' | 'defaultOpen'> & { open: boolean; onRequestClose: (reason: string) => void; onExited: () => void }) {
  const spec = DIALOG_VARIANTS[variant];
  const outsideCloses = closeOnOutside ?? spec.closeOnOutside;
  const m = useMotionTokens();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const [nudgeScope, animate] = useElementAnimate<HTMLDivElement>();
  const id = useId();
  const t = useUiText();
  const list = orderDialogActions(actions ?? defaultActions(variant, t), spec.layout);
  const celebration = variant === 'celebration';
  const isForm = variant === 'input';

  // 열기: 연 요소를 기억하고, 최상위 층에 띄운 뒤 변형이 정한 곳으로 포커스. 닫힌 뒤엔 연 요소로 돌려준다
  useModalDialog(dialogRef, open, {
    initialFocus: (d) => {
      const pick =
        spec.initialFocus === 'field'
          ? d.querySelector<HTMLElement>('input:not([type=hidden]), textarea, select')
          : d.querySelector<HTMLElement>(`[data-dialog-role="${spec.initialFocus}"]`);
      return d.querySelector<HTMLElement>('[data-autofocus]') ?? pick ?? d.querySelector<HTMLElement>('[data-dialog-role]') ?? focusables(d)[0] ?? d;
    },
  });

  const nudge = () => {
    if (!nudgeScope.current) return;
    const t = { duration: m.duration('base'), ease: m.ease('standard') };
    if (m.reduced) animate(nudgeScope.current, { opacity: [1, 0.7, 1] }, t);
    else animate(nudgeScope.current, { scale: [1, 1.025, 1] }, t);
  };

  const press = (a: DialogAction) => {
    if (isForm && a.role === 'confirm') return; // 제출 버튼 — form 의 onSubmit 이 받는다
    onRequestClose(a.value);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!open) return;
    const confirm = list.find((a) => a.role === 'confirm');
    if (onSubmit) onSubmit();
    else if (confirm) onRequestClose(confirm.value);
  };

  const cardMotion = m.reduced
    ? { initial: { opacity: 0 }, variants: { in: { opacity: 1, transition: m.fade }, out: { opacity: 0, transition: { ...m.fade, duration: m.duration('fast') } } } }
    : {
        initial: { opacity: 0, scale: 0.94, y: 8 },
        variants: {
          in: { opacity: 1, scale: 1, y: 0, transition: { ...m.spring('gentle'), opacity: { duration: m.duration('base'), ease: m.ease('standard') } } },
          out: { opacity: 0, scale: 0.97, y: 0, transition: { duration: m.duration('fast'), ease: m.ease('exit') } },
        },
      };

  const body = (
    <>
      {celebration && <CelebrationArt art={art} particles={particles} />}
      <div className={cn(celebration && 'px-6 pt-1 pb-6')}>
        <h2 id={`${id}-t`} className={cn('text-headline text-text', celebration && 'mt-1')}>
          {title}
        </h2>
        {description && (
          <p id={`${id}-d`} className="mt-2 text-label font-normal text-text-muted">
            {description}
          </p>
        )}
        {children && <div className="mt-4 text-left">{children}</div>}
        <div className={cn('mt-5 gap-2', spec.layout === 'row' ? 'flex flex-wrap-reverse' : 'flex flex-col')}>
          {list.map((a) => (
            <Button
              key={a.value}
              type={isForm && a.role === 'confirm' ? 'submit' : 'button'}
              variant={roleButton(a.role, spec.layout)}
              disabled={a.disabled}
              loading={a.loading}
              data-dialog-role={a.role ?? 'option'}
              className={spec.layout === 'row' ? 'flex-1' : 'w-full'}
              onClick={() => press(a)}
            >
              {a.label}
            </Button>
          ))}
        </div>
      </div>
    </>
  );

  const cardClass = cn(
    'max-w-full rounded-xl bg-surface-raised text-text shadow-3 ring-1 ring-border',
    celebration ? 'w-(--dialog-width-wide) overflow-hidden p-0 text-center' : 'w-(--dialog-width) p-6 text-left',
  );

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={`${id}-t`}
      aria-describedby={description ? `${id}-d` : undefined}
      role={variant === 'danger' ? 'alertdialog' : undefined}
      // 전역 리셋(* { margin: 0 })이 dialog 의 margin:auto 를 지우므로, 화면 전체를 덮고 안에서 grid 로 가운데 놓는다
      className={cn(
        'fixed inset-0 m-0 size-full max-h-none max-w-none overflow-y-auto overscroll-contain border-0 bg-transparent p-0 text-text outline-none backdrop:bg-transparent',
        !open && 'pointer-events-none',
      )}
      // 이 창 것이 아닌 이벤트(안에서 연 다른 창 · 옮겨 온 토스트 · 안쪽 부품이 이미 쓴 키)는 거른다. 닫지 않는 창은 바깥을 누르면 살짝 튄다
      {...modalHandlers({
        open,
        onEscape: () => onRequestClose('escape'),
        onOutside: () => (outsideCloses ? onRequestClose('outside') : nudge()),
        panelRef: cardRef,
      })}
    >
      <motion.div
        aria-hidden
        className="fixed inset-0 bg-scrim"
        initial={{ opacity: 0 }}
        animate={{ opacity: open ? 1 : 0 }}
        transition={{ duration: m.duration(open ? 'base' : 'fast'), ease: m.ease(open ? 'standard' : 'exit') }}
      />
      {/* 열 하나를 화면 폭(− 여백)으로 묶어 둔다 — 그냥 grid 면 열이 카드 폭만큼 커져 320 폭에서 카드가 화면 밖으로 나간다 */}
      <div className="relative grid min-h-full grid-cols-[minmax(0,1fr)] place-items-center p-4 pt-[max(var(--space-4),env(safe-area-inset-top))] pb-[max(var(--space-4),env(safe-area-inset-bottom))]">
        <div ref={nudgeScope} className="max-w-full">
          <motion.div
            initial={cardMotion.initial}
            animate={open ? 'in' : 'out'}
            variants={cardMotion.variants}
            onAnimationComplete={(def) => {
              if (def === 'out') onExited();
            }}
            className="max-w-full"
          >
            {isForm ? (
              <form
                ref={(el) => {
                  cardRef.current = el;
                }}
                noValidate
                onSubmit={submit}
                // 일본어 입력기 변환 중의 Enter 는 제출이 아니다
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && isComposingKey(e)) e.preventDefault();
                }}
                className={cardClass}
              >
                {body}
              </form>
            ) : (
              <div
                ref={(el) => {
                  cardRef.current = el;
                }}
                className={cardClass}
              >
                {body}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </dialog>
  );
}

function CelebrationArt({ art, particles }: { art: ReactNode; particles: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { season } = useTheme();
  const m = useMotionTokens();
  // 도장이 내려앉은 뒤 한 번만 흩날린다 (계속 반복하지 않음). 동작 줄이기에서는 조각 없이 도장만
  useEffect(() => {
    if (!particles || m.reduced) return;
    let stop = () => {};
    const t = setTimeout(() => {
      if (canvasRef.current) stop = burstParticles(canvasRef.current, { season });
    }, 900);
    return () => {
      clearTimeout(t);
      stop();
    };
  }, []);
  return (
    <div className="relative grid place-items-center py-10 bg-linear-to-b from-wash to-surface-raised">
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 size-full" />
      {art ?? <Stamp stamp={hanamaru} size={112} delay={240} decorative />}
    </div>
  );
}
