'use client';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { announce } from '../lib/announce.ts';
import { cn } from '../lib/cn.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

/** 기다리는 동안 막대가 올라갈 수 있는 끝 — 끝났다는 소식(done) 없이는 꽉 차지 않는다 */
export const TRICKLE_CAP = 0.9;

/** 막대를 한 번 조금 올린다. 남은 거리의 일정 몫만 가므로 갈수록 느려지고 TRICKLE_CAP 에는 닿지 않는다 */
export const trickle = (p: number): number => p + (TRICKLE_CAP - Math.min(p, TRICKLE_CAP)) * 0.15;

// ───── 저장소: 화면 이동을 시작·끝낸 곳(라우터 이벤트 등)에서 부른다. 겹친 이동은 짝으로 센다 ─────
let running = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

/** 화면 이동 진행 막대를 React 밖에서 켜고 끈다. <TopProgress /> 는 active 를 주지 않으면 이것을 따른다 */
export const topProgress = {
  start() {
    running++;
    emit();
  },
  done() {
    running = Math.max(0, running - 1);
    emit();
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => void listeners.delete(l);
  },
  getSnapshot: (): boolean => running > 0,
};
const serverSnapshot = () => false;

export interface TopProgressProps {
  /** 주면 이 값이 이긴다(제어). 주지 않으면 topProgress.start() · done() 을 따른다 */
  active?: boolean;
  /** 이만큼(ms) 지나도 끝나지 않으면 「불러오는 중」을 한 번 읽어 준다. 주지 않으면 읽지 않는다 (막대는 읽기 프로그램에서 숨김) */
  announceAfter?: number;
  className?: string;
}

type Phase = 'idle' | 'running' | 'finishing' | 'fading';

/**
 * 화면 이동 중 맨 위에 붙는 가는 막대. 조금씩 차오르다(trickle) 끝나면 끝까지 채우고 사라진다.
 * 동작 줄이기에서는 움직이지 않는 꽉 찬 막대가 투명도로만 나타났다 사라진다. 앱 루트에 하나만 둔다.
 */
export function TopProgress({ active, announceAfter, className }: TopProgressProps) {
  const t = useUiText();
  const m = useMotionTokens();
  const stored = useSyncExternalStore(topProgress.subscribe, topProgress.getSnapshot, serverSnapshot);
  const on = active ?? stored;
  // 서버 그림과 첫 그림은 늘 숨은 빈 막대 — 켜짐은 화면이 뜬 뒤 효과에서 반영한다
  const [phase, setPhase] = useState<Phase>('idle');
  const [p, setP] = useState(0);
  const was = useRef(false);

  useEffect(() => {
    const prev = was.current;
    was.current = on;
    if (on) {
      setPhase('running');
      if (m.reduced) {
        setP(1);
        return;
      }
      setP((v) => (v > 0 && v < 1 ? v : trickle(0)));
      const id = setInterval(() => setP(trickle), m.duration('slow') * 1000);
      return () => clearInterval(id);
    }
    if (!prev) return;
    setPhase('finishing');
    setP(1);
    const fade = setTimeout(() => setPhase('fading'), m.duration('fast') * 1000);
    const reset = setTimeout(
      () => {
        setPhase('idle');
        setP(0);
      },
      (m.duration('fast') + m.duration('base')) * 1000,
    );
    return () => {
      clearTimeout(fade);
      clearTimeout(reset);
    };
  }, [on, m]);

  useEffect(() => {
    if (!on || announceAfter === undefined) return;
    const id = setTimeout(() => announce(t.loading), announceAfter);
    return () => clearTimeout(id);
  }, [on, announceAfter, t.loading]);

  const visible = phase === 'running' || phase === 'finishing';
  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none fixed inset-x-0 top-0 z-100 h-1 transition-opacity duration-base ease-standard',
        visible ? 'opacity-100' : 'opacity-0',
        className,
      )}
    >
      <div
        className={cn(
          'h-full origin-left bg-accent-strong',
          // 비울 때(idle)는 거꾸로 줄어드는 모습이 보이지 않게 전환 없이
          phase === 'idle' ? 'transition-none' : cn('transition-transform', phase === 'finishing' ? 'duration-fast ease-standard' : 'duration-slow ease-standard'),
        )}
        style={{ transform: `scaleX(${p})` }}
      />
    </div>
  );
}
