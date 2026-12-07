'use client';
import { AnimatePresence, motion, useIsPresent, type Variants } from 'motion/react';
import { createContext, useContext, useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../lib/cn.ts';
import { PresenceReset, useMotionTokens } from '../lib/motion.ts';

export interface StackScreen {
  /** 화면마다 다른 값 (주소 · 화면 ID) — 같은 key 는 같은 화면으로 남아 스크롤 자리와 입력을 지킨다 */
  key: string;
  /** 화면 — 보통 AppScreen */
  node: ReactNode;
}

export interface ScreenStackProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** 아래에서 위로 쌓인 화면. 맨 끝이 지금 화면이다 — 끝에 더하면 앞으로, 끝을 빼면 뒤로 */
  screens: readonly StackScreen[];
}

export type StackChange = 'push' | 'pop' | 'none';

/** 쌓인 화면이 어떻게 바뀌었나 — 맨 위가 그대로면 none, 아래에 있던 화면이 맨 위로 오면 pop, 그 밖(새 화면 · 바꿔 끼움)은 push */
export function stackChange(prev: readonly string[], next: readonly string[]): StackChange {
  const top = next.at(-1);
  if (top === prev.at(-1)) return 'none';
  const at = top === undefined ? -1 : prev.indexOf(top);
  return at >= 0 && at < prev.length - 1 ? 'pop' : 'push';
}

const InStack = createContext(false);
/** ScreenStack 안에 놓였나 — AppScreen 이 스스로 굴러가는 칸이 된다 */
export const useInScreenStack = () => useContext(InStack);

// 「화면 전환 (앞으로)」 — 새 화면은 오른쪽에서, 이전 화면은 살짝 왼쪽으로. 뒤로는 거꾸로. 숨김(visibility)은 움직임이 끝난 뒤에 걸린다
const slide: Variants = {
  enter: { x: '100%' },
  top: { x: 0, visibility: 'visible' },
  under: { x: '-25%', visibility: 'hidden' },
  exit: (kind: StackChange) => (kind === 'pop' ? { x: '100%' } : { x: '-25%', visibility: 'hidden' }),
};
// 동작 줄이기 — 자리 이동 없이 투명도만
const fade: Variants = {
  enter: { opacity: 0 },
  top: { opacity: 1, visibility: 'visible' },
  under: { opacity: 0, visibility: 'hidden' },
  exit: { opacity: 0 },
};

function Layer({ screen, top, index, kind, register }: { screen: StackScreen; top: boolean; index: number; kind: StackChange; register: (key: string, el: HTMLDivElement | null) => void }) {
  const m = useMotionTokens();
  // 나가는 중인 화면은 이미 지난 화면 — 누르기 · 읽기에서 뺀다
  const present = useIsPresent();
  return (
    <motion.div
      ref={(el: HTMLDivElement | null) => register(screen.key, el)}
      data-screen={screen.key}
      custom={kind}
      variants={m.reduced ? fade : slide}
      initial="enter"
      animate={top ? 'top' : 'under'}
      exit="exit"
      transition={m.reduced ? m.fade : { duration: m.duration('slow'), ease: m.ease('emphasized') }}
      inert={!top || !present}
      tabIndex={-1}
      className="absolute inset-0 overflow-hidden bg-bg outline-none"
      style={{ zIndex: index + 1 }}
    >
      <PresenceReset deferred>{screen.node}</PresenceReset>
    </motion.div>
  );
}

/**
 * 화면을 쌓아 앞으로 · 뒤로 옮긴다. 아래 화면은 지우지 않고 숨겨 두어 돌아오면 스크롤 자리와 입력이 그대로다.
 * 앞으로 가면 새 화면에 포커스를, 뒤로 오면 그 화면에서 마지막으로 머물던 곳에 포커스를 돌려준다.
 * hako-debt: 왼쪽 가장자리를 밀어 뒤로 가기는 없다 — iOS Safari 가 같은 손짓을 브라우저 뒤로 가기로 쓴다, 홈 화면 앱(standalone)으로 낼 때 더한다
 */
export function ScreenStack({ screens, className, onFocus, ...rest }: ScreenStackProps) {
  const keys = screens.map((s) => s.key);
  const sig = keys.join('\n');
  const [seen, setSeen] = useState({ sig, keys, kind: 'none' as StackChange });
  // 바뀐 방향은 그리는 중에 정한다 — 나가는 화면이 새 방향(custom)으로 나가야 한다
  let kind = seen.kind;
  if (seen.sig !== sig) {
    const change = stackChange(seen.keys, keys);
    kind = change === 'none' ? seen.kind : change;
    setSeen({ sig, keys, kind });
  }

  const layers = useRef(new Map<string, HTMLDivElement>());
  const lastFocus = useRef(new Map<string, HTMLElement>());
  const register = (key: string, el: HTMLDivElement | null) => {
    if (el) layers.current.set(key, el);
    else layers.current.delete(key);
  };
  const topKey = keys.at(-1);
  const shown = useRef(topKey);
  useEffect(() => {
    if (shown.current === topKey) return;
    shown.current = topKey;
    for (const k of lastFocus.current.keys()) if (!keys.includes(k)) lastFocus.current.delete(k);
    if (topKey === undefined) return;
    const saved = lastFocus.current.get(topKey);
    const to = kind === 'pop' && saved?.isConnected ? saved : layers.current.get(topKey);
    if (!to) return;
    // 돌아온 화면은 움직임이 시작하는 다음 그림에서야 숨김이 풀린다 — 숨긴 칸 안은 포커스를 받지 못해 받을 때까지 몇 번 더 해 본다
    let tries = 0;
    let frame = 0;
    const attempt = () => {
      to.focus({ preventScroll: true });
      if (document.activeElement !== to && ++tries < 5) frame = requestAnimationFrame(attempt);
    };
    attempt();
    return () => cancelAnimationFrame(frame);
    // 맨 위 화면이 바뀔 때만 — 방향(kind)과 목록(keys)은 같은 그림에서 함께 정해진다
  }, [topKey]);

  return (
    <InStack value>
      <div
        {...rest}
        className={cn('relative isolate h-dvh overflow-hidden bg-bg', className)}
        onFocus={(e) => {
          onFocus?.(e);
          const layer = (e.target as HTMLElement).closest<HTMLElement>('[data-screen]');
          if (layer?.dataset.screen && e.target !== layer) lastFocus.current.set(layer.dataset.screen, e.target as HTMLElement);
        }}
      >
        <AnimatePresence initial={false} custom={kind}>
          {screens.map((s, i) => (
            <Layer key={s.key} screen={s} top={i === screens.length - 1} index={i} kind={kind} register={register} />
          ))}
        </AnimatePresence>
      </div>
    </InStack>
  );
}
