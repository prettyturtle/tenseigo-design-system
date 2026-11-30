'use client';
import { ArrowUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { IconButton } from '../actions/IconButton.tsx';
import { cn } from '../lib/cn.ts';
import { focusTarget } from '../lib/focus.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

/** 문턱(px)보다 더 내려왔을 때만 보인다 */
export const backToTopVisible = (scrollY: number, threshold: number): boolean => scrollY > threshold;

export interface BackToTopProps {
  /** 이만큼(px) 내려오면 나타난다. 기본은 화면 높이 하나 (화면이 뜬 뒤에 잰다) */
  threshold?: number;
  /** 다 올라간 뒤 포커스를 줄 요소의 id (기본 main — SkipLink 와 같은 곳) */
  targetId?: string;
  /** 화면 아래에서 띄우는 거리 (px). 하단 탭바 · BottomCTA 가 있으면 그 높이만큼 */
  offset?: number;
  /** 읽어 주는 이름. 기본은 사전의 「맨 위로」 */
  label?: string;
  className?: string;
}

/**
 * 긴 화면을 내려가면 오른쪽 아래에 떠오르는 「맨 위로」 버튼. 누르면 맨 위로 부드럽게 올라가고(동작 줄이기에서는 바로) 포커스를 맨 위 대상에 준다.
 * 서버 그림과 첫 그림은 숨은 상태 — 스크롤 위치는 화면이 뜬 뒤에 본다. 숨어 있는 동안은 inert 라 Tab 이 닿지 않는다.
 */
export function BackToTop({ threshold, targetId = 'main', offset = 16, label, className }: BackToTopProps) {
  const t = useUiText();
  const m = useMotionTokens();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const check = () => setShown(backToTopVisible(window.scrollY, threshold ?? window.innerHeight));
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, [threshold]);

  const toTop = () => {
    window.scrollTo({ top: 0, behavior: m.reduced ? 'auto' : 'smooth' });
    // 버튼은 곧 숨으므로 포커스를 맨 위로 옮겨 둔다 — 다음 Tab 이 화면 처음부터 이어진다
    const target = document.getElementById(targetId);
    if (!target) return;
    focusTarget(target, { preventScroll: true });
  };

  return (
    <div
      inert={!shown}
      className={cn(
        'fixed right-4 z-50 transition-[opacity,translate] duration-base reduced:translate-y-0',
        shown ? 'translate-y-0 opacity-100 ease-enter' : 'pointer-events-none translate-y-2 opacity-0 ease-exit',
        className,
      )}
      style={{ bottom: `calc(${offset}px + env(safe-area-inset-bottom))` }}
    >
      <IconButton label={label ?? t.backToTop} icon={ArrowUp} variant="outline" onClick={toTop} className="bg-surface-raised shadow-2" />
    </div>
  );
}
