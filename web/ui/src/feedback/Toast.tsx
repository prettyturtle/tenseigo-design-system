'use client';
import { Check, CircleAlert, Info, type LucideIcon } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { isValidElement, useCallback, useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { PresenceReset, useMotionTokens } from '../lib/motion.ts';
import { usePress } from '../lib/usePress.ts';
import { cssMs, layers, useMounted } from '../overlays/floating.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

/*
 * Toast 는 화면 단위(전역) 알림이다. 어느 부품에서든 toast() 를 부르면 앱 루트의 <Toaster /> 하나가 화면 아래 가운데에 쌓아 보여 준다.
 * 카드·시트 "안"에 붙는 지역 알림은 InlineAlert 를 쓴다.
 */

export type ToastTone = 'neutral' | 'success' | 'danger';

export interface ToastOptions {
  message: ReactNode;
  tone?: ToastTone;
  /** 기본은 tone 에 맞는 아이콘 */
  icon?: LucideIcon;
  /** 예: 실행 취소. 누르면 실행하고 토스트를 닫는다 */
  action?: { label: string; onClick: () => void };
  /** 자동으로 닫히기까지 ms. 기본 4000 (component.toast.duration). Infinity 면 직접 닫을 때까지 */
  duration?: number;
  /** 같은 id 로 다시 부르면 새로 쌓지 않고 내용을 바꾼다 */
  id?: string;
}

interface ToastItem extends ToastOptions {
  id: string;
  createdAt: number;
}

// ───── 저장소: 모듈 하나에 하나. React 밖(이벤트 처리기·비동기 작업)에서도 부를 수 있다 ─────
let items: ToastItem[] = [];
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
let seq = 0;

const isOptions = (v: unknown): v is ToastOptions => typeof v === 'object' && v !== null && 'message' in v && !isValidElement(v);

/** toast('저장했어요') 또는 toast({ message, action, … }) */
function show(input: ReactNode | ToastOptions, more: Omit<ToastOptions, 'message'> = {}): string {
  const options: ToastOptions = isOptions(input) ? input : { ...more, message: input };
  const id = options.id ?? `t${++seq}`;
  const next: ToastItem = { ...options, id, createdAt: Date.now() };
  items = items.some((t) => t.id === id) ? items.map((t) => (t.id === id ? next : t)) : [...items, next];
  emit();
  return id;
}

// 남은 시간은 부품 밖에 둔다 — 모달이 열리고 닫혀 토스트가 다른 곳으로 옮겨 다시 붙어도 처음부터 세지 않는다
const remaining = new Map<string, { createdAt: number; left: number }>();

function dismiss(id?: string) {
  items = id === undefined ? [] : items.filter((t) => t.id !== id);
  if (id === undefined) remaining.clear();
  else remaining.delete(id);
  emit();
}

/** 전역 토스트를 띄운다. 돌려준 id 로 toast.dismiss(id) 할 수 있다. */
export const toast = Object.assign(show, {
  success: (message: ReactNode, o: Omit<ToastOptions, 'message' | 'tone'> = {}) => show({ ...o, message, tone: 'success' }),
  error: (message: ReactNode, o: Omit<ToastOptions, 'message' | 'tone'> = {}) => show({ ...o, message, tone: 'danger' }),
  dismiss,
});

export const toastStore = {
  subscribe(l: () => void) {
    listeners.add(l);
    return () => void listeners.delete(l);
  },
  getSnapshot: () => items,
};

/** component.toast.duration 토큰(--toast-duration)을 읽고, 못 읽으면 그 값(4초) */
const defaultDuration = () => cssMs('--toast-duration', 4000);

const toneIcon: Record<ToastTone, LucideIcon> = { neutral: Info, success: Check, danger: CircleAlert };
const toneDot: Record<ToastTone, string> = { neutral: 'bg-(--toast-icon)', success: 'bg-success', danger: 'bg-danger' };

export interface ToasterProps {
  /** 한 번에 보이는 최대 개수. 넘치면 가장 오래된 것부터 닫는다 */
  max?: number;
  /** 화면 아래에서 띄우는 거리 (px). 앱 하단 탭바가 있으면 그 높이만큼 */
  offset?: number;
}

/**
 * 앱 루트에 한 번만 둔다. 화면(viewport) 기준으로 아래 가운데에 쌓이고, 새 것이 맨 아래에 온다.
 * 마우스를 올리거나 키보드 포커스가 들어오면 자동 닫힘이 멈춘다 (읽을 시간 보장).
 */
export function Toaster({ max = 3, offset = 16 }: ToasterProps) {
  const t = useUiText();
  const list = useSyncExternalStore(toastStore.subscribe, toastStore.getSnapshot, () => items);
  // 모달(showModal) 이 떠 있으면 그 밖은 inert 라 눌리지 않는다 — 맨 위 모달 안으로 옮겨 그린다
  const host = useSyncExternalStore(layers.subscribe, layers.topModal, () => undefined);
  const sectionRef = useRef<HTMLElement>(null);
  const hovered = useRef(false);
  // 포커스는 그때그때 본다 — 포커스가 든 토스트가 사라지면 focusout 이 오지 않아(Chromium) 멈춤이 풀리지 않았다
  const paused = useCallback(() => hovered.current || !!sectionRef.current?.contains(document.activeElement), []);
  const m = useMotionTokens();

  useEffect(() => {
    if (list.length > max) list.slice(0, list.length - max).forEach((t) => dismiss(t.id));
  }, [list, max]);

  // 서버에서 그리는 앱(Next)에서는 서버와 첫 그림이 같아야 한다 — 문서 아래로 옮겨 그리는 것은 화면이 뜬 뒤에
  const mounted = useMounted();
  if (!mounted) return null;
  return createPortal(
    <section
      ref={sectionRef}
      aria-label={t.notifications}
      // 맨 위 모달 안으로 옮겨 그려도 그 모달이 이 안의 누름·Esc 를 제 것으로 받지 않게 하는 표시 (floating.ts TOASTER_ATTR)
      data-toaster=""
      className="pointer-events-none fixed inset-x-0 z-100 flex justify-center px-4"
      style={{ bottom: `calc(${offset}px + env(safe-area-inset-bottom))` }}
      onPointerEnter={() => (hovered.current = true)}
      onPointerLeave={() => (hovered.current = false)}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !list.length) return;
        // 모달 안으로 옮겨 떠 있을 때 Esc 가 그 모달(dialog 의 cancel)까지 닫지 않게 한다
        e.preventDefault();
        dismiss(list[list.length - 1]!.id);
      }}
    >
      {/* 알림 영역은 늘 있어야 새로 끼운 토스트를 읽어 준다 — 한 장씩 단 role=status 는 내용과 함께 끼워져 안 읽힐 수 있다 */}
      <ol aria-live="polite" className="flex w-full max-w-(--toast-max-width) flex-col items-center gap-2">
        <AnimatePresence initial={false}>
          {list.slice(-max).map((t) => (
            <motion.li
              key={t.id}
              layout={!m.reduced}
              initial={m.reduced ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.96 }}
              animate={m.reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
              exit={
                m.reduced
                  ? { opacity: 0, transition: m.fade }
                  : { opacity: 0, y: 8, transition: { duration: m.duration('fast'), ease: m.ease('exit') } }
              }
              transition={m.reduced ? m.fade : { ...m.spring('gentle'), opacity: { duration: m.duration('base'), ease: m.ease('standard') } }}
              className="pointer-events-auto max-w-full"
            >
              <PresenceReset deferred>
                <TimedToast item={t} paused={paused} />
              </PresenceReset>
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>
    </section>,
    host ?? document.body,
  );
}

/** 토스트가 화면에 머무는 동안 남은 시간을 재고, 끝나면 닫는다. 멈춤(올림·포커스) 동안은 줄이지 않는다. */
function TimedToast({ item, paused }: { item: ToastItem; paused: () => boolean }) {
  useEffect(() => {
    const duration = item.duration ?? defaultDuration();
    if (!Number.isFinite(duration)) return;
    // 같은 id 로 다시 띄웠으면(createdAt 이 바뀜) 처음부터, 옮겨 다시 붙었을 뿐이면 남은 만큼만
    let clock = remaining.get(item.id);
    if (!clock || clock.createdAt !== item.createdAt) remaining.set(item.id, (clock = { createdAt: item.createdAt, left: duration }));
    const c = clock;
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      if (!paused()) c.left -= now - last;
      last = now;
      if (c.left <= 0) dismiss(item.id);
    }, 100);
    return () => clearInterval(id);
  }, [item.id, item.createdAt, item.duration, paused]);
  return <Toast {...item} onActionDone={() => dismiss(item.id)} />;
}

export interface ToastProps extends Pick<ToastOptions, 'message' | 'tone' | 'icon' | 'action'> {
  /** 행동 버튼을 누른 뒤 (Toaster 는 여기서 닫는다) */
  onActionDone?: () => void;
}

/** 토스트 한 장의 모양. 보통은 toast() 로 띄우고, 이 부품을 직접 쓰는 일은 문서·미리보기 정도다. */
export function Toast({ message, tone = 'neutral', icon, action, onActionDone }: ToastProps) {
  return (
    <div
      // 위험만 끼우는 즉시 끊고 읽는 alert (alert 는 끼워 넣을 때 읽도록 정해진 역할). 나머지는 Toaster 의 알림 영역(polite)이 읽는다
      role={tone === 'danger' ? 'alert' : undefined}
      className="flex min-h-(--size-touch) max-w-full items-center gap-2 rounded-xl bg-(--toast-bg) py-2 pr-2 pl-2 text-label font-medium text-(--toast-fg) shadow-3"
    >
      <span className={cn('grid size-6 shrink-0 place-items-center rounded-full text-(--toast-bg)', toneDot[tone])}>
        <Icon icon={icon ?? toneIcon[tone]} size="sm" />
      </span>
      <span className={cn('min-w-0 py-1', !action && 'pr-2')}>{message}</span>
      {action && <ToastAction action={action} onDone={() => onActionDone?.()} />}
    </div>
  );
}

function ToastAction({ action, onDone }: { action: NonNullable<ToastOptions['action']>; onDone: () => void }) {
  const { pressProps } = usePress<HTMLButtonElement>();
  return (
    <button
      type="button"
      {...pressProps}
      onClick={() => {
        action.onClick();
        onDone();
      }}
      className="hit-area pressable tint-current ml-1 min-h-8 shrink-0 cursor-pointer rounded-full px-3 text-caption font-semibold whitespace-nowrap outline-offset-2 focus-visible:outline-2 focus-visible:outline-(--toast-fg)"
    >
      {action.label}
    </button>
  );
}
