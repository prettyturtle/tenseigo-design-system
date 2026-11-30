'use client';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../lib/cn.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { layers, useEscapeLayer, useMounted } from '../overlays/floating.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { Spinner } from './Spinner.tsx';

export interface LoadingOverlayProps {
  /** 기다리는 중인가 — 켜지는 순간부터 덮은 칸을 누를 수 없다 */
  loading: boolean;
  /** 기다림 표시 아래 보이는 글 (예: 저장 중). 없으면 글 없이 읽어 주는 이름만 화면 언어의 「불러오는 중」 */
  label?: string;
  /** 이 시간(ms)이 지나도 끝나지 않을 때만 보인다 — 금방 끝나는 일에 깜빡이지 않게. 그동안에도 누름은 막는다 */
  delay?: number;
  /** 화면 전체를 덮는다 (최상위 층). 아니면 children 을 감싼 칸만 */
  fullScreen?: boolean;
  /** 덮을 내용 — 기다리는 동안 aria-busy 가 걸린다 */
  children?: ReactNode;
  className?: string;
}

/**
 * 저장·업로드처럼 잠깐 기다리는 동안 칸(또는 화면)을 반투명 막으로 덮고 가운데 기다림 표시를 띄운다.
 * 덮은 칸은 누를 수 없고 aria-busy 가 걸린다. 막은 투명도로만 나타나 동작 줄이기에서도 같다.
 */
export function LoadingOverlay({ loading, label, delay = 0, fullScreen = false, children, className }: LoadingOverlayProps) {
  const t = useUiText();
  const m = useMotionTokens();
  // 서버와 첫 그림: delay 가 없으면 곧바로 보이고, 있으면 타이머(화면이 뜬 뒤)가 켠다
  const [shown, setShown] = useState(loading && delay <= 0);
  useEffect(() => {
    if (!loading) {
      setShown(false);
      return;
    }
    if (delay <= 0) {
      setShown(true);
      return;
    }
    const id = setTimeout(() => setShown(true), delay);
    return () => clearTimeout(id);
  }, [loading, delay]);

  const veil = (
    <div
      aria-hidden={!shown || undefined}
      // 누름을 막는 칸은 loading 이 켜진 순간부터, 보이는 막은 shown 부터
      // hako-debt: 키보드 포커스는 덮은 칸 안으로 여전히 들어간다(inert 는 누른 버튼의 포커스를 잃게 해서 뺌), 덮은 칸에 시작 버튼 말고도 누를 것이 많은 화면이 생기면 포커스를 막 안으로 옮기는 방식으로
      className={cn('grid place-items-center', fullScreen ? 'fixed inset-0' : 'absolute inset-0 z-10 rounded-[inherit]')}
      onPointerDown={(e) => e.preventDefault()}
    >
      <AnimatePresence>
        {shown && (
          <motion.div
            key="veil"
            className="absolute inset-0 grid place-items-center rounded-[inherit] bg-scrim p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: m.duration('base'), ease: m.ease('standard') } }}
            exit={{ opacity: 0, transition: { duration: m.duration('fast'), ease: m.ease('exit') } }}
          >
            <span className="flex max-w-full items-center gap-3 rounded-lg bg-surface-raised px-4 py-3 text-label text-text shadow-2 ring-1 ring-border">
              <Spinner size="md" label={label ?? t.loading} decorative={false} />
              {label && <span aria-hidden className="min-w-0">{label}</span>}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  if (fullScreen) {
    return (
      <>
        {children !== undefined && <div aria-busy={loading || undefined}>{children}</div>}
        {loading && <TopLayer className={className}>{veil}</TopLayer>}
      </>
    );
  }
  return (
    <div aria-busy={loading || undefined} className={cn('relative', className)}>
      {children}
      {loading && veil}
    </div>
  );
}

const ignore = () => {};

/**
 * 화면 전체 막은 최상위 층(popover)에 올려 부모의 overflow·z-index 와 상관없이 맨 위에 둔다 — 화면이 뜬 뒤에만.
 * 띄운 순간 모달(showModal)이 떠 있으면 그 안에 둔다 — 모달 밖은 inert 라, 막이 위에 그려져도 누름은 아래 창으로 지나간다(Toaster 와 같은 까닭).
 * 그 뒤에 열린 대화창(저장 실패 알림 등)은 막 위에 떠서 누를 수 있다. 층 목록에 올라 떠 있는 동안 Esc 로 아래 창이 닫히지 않는다.
 */
function TopLayer({ children, className }: { children: ReactNode; className?: string }) {
  const mounted = useMounted();
  const ref = useRef<HTMLDivElement>(null);
  const [pinned] = useState(() => (typeof document === 'undefined' ? undefined : layers.topModal()));
  // 품은 모달이 먼저 닫히면 문서 아래로 옮긴다
  const host = useSyncExternalStore(
    layers.subscribe,
    () => (pinned && layers.snapshot().some((l) => l.modal === pinned) ? pinned : null),
    () => null,
  );
  useEscapeLayer(mounted, ref, ignore);
  useLayoutEffect(() => {
    const el = ref.current;
    if (el && !el.matches(':popover-open')) el.showPopover();
  }, [mounted, host]);
  if (!mounted) return null;
  return createPortal(
    <div ref={ref} popover="manual" className={cn('fixed inset-0 m-0 size-full max-h-none max-w-none overflow-visible border-0 bg-transparent p-0', className)}>
      {children}
    </div>,
    host ?? document.body,
  );
}
