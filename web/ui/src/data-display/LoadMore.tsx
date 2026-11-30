'use client';
import { ChevronDown, RotateCw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '../actions/Button.tsx';
import { Spinner } from '../feedback/Spinner.tsx';
import { cn } from '../lib/cn.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

/** idle 다음 묶음을 기다림 · loading 불러오는 중 · error 실패(다시 시도) · end 더 없음 */
export type LoadMoreStatus = 'idle' | 'loading' | 'error' | 'end';
/** auto 목록 끝이 보이면 부른다(끝없는 목록) · manual 「더 보기」 버튼을 눌러야 부른다 */
export type LoadMoreMode = 'auto' | 'manual';

export interface LoadMoreProps {
  status: LoadMoreStatus;
  /** 다음 묶음을 부른다. 부르고 나면 status 를 loading 으로 바꾼다 — 바꾸기 전에 다시 보여도 두 번 부르지 않는다 */
  onLoadMore: () => void;
  mode?: LoadMoreMode;
  /** 지금까지 불러온 항목 수 — 늘어나면 「N개를 더 불러왔어요」를 조용히 읽어 준다 */
  count?: number;
  /** auto 에서 끝에 닿기 얼마 전부터 부를지 (IntersectionObserver rootMargin). 기본 화면 높이의 절반 앞 */
  rootMargin?: string;
  /** 「더 보기」 버튼 글자 */
  moreLabel?: string;
  /** 실패 안내 · 다시 시도 버튼 · 끝 안내 */
  errorLabel?: string;
  retryLabel?: string;
  endLabel?: string;
  className?: string;
}

/** 지금 불러야 하나 — auto 이고, 기다리는 중이고, 끝이 보이고, 이번 차례에 아직 부르지 않았을 때만 */
export function shouldLoadMore(s: { status: LoadMoreStatus; visible: boolean; requested: boolean; mode: LoadMoreMode }): boolean {
  return s.mode === 'auto' && s.status === 'idle' && s.visible && !s.requested;
}

/** 새로 들어온 항목 수. 처음 · 줄어듦(새로고침으로 목록을 다시 받음)은 0 */
export function addedCount(prev: number | undefined, next: number): number {
  return prev === undefined ? 0 : Math.max(0, next - prev);
}

/**
 * 긴 목록 끝 — 끝이 보이면(auto) 또는 「더 보기」를 누르면(manual) 다음 묶음을 부른다. 불러오는 중 · 실패(다시 시도) · 끝(「모두 봤어요」)을 같은 자리에서 보여 주고,
 * 새로 들어온 개수와 상태를 조용히 읽어 준다. 목록(List · ul) 바로 아래에 둔다.
 */
export function LoadMore({ status, onLoadMore, mode = 'auto', count, rootMargin = '0px 0px 50% 0px', moreLabel, errorLabel, retryLabel, endLabel, className }: LoadMoreProps) {
  const ui = useUiText();
  const sentinel = useRef<HTMLDivElement>(null);
  const visible = useRef(false);
  const requested = useRef(false);
  const prevCount = useRef(count);
  const [added, setAdded] = useState(0);
  const latest = useRef({ status, mode, onLoadMore });
  latest.current = { status, mode, onLoadMore };

  const tryLoad = () => {
    const { status: s, mode: md, onLoadMore: load } = latest.current;
    if (!shouldLoadMore({ status: s, mode: md, visible: visible.current, requested: requested.current })) return;
    requested.current = true;
    load();
  };

  const observer = useRef<IntersectionObserver | null>(null);
  // 상태나 개수가 바뀌면 다음 차례 — 아직 끝이 보이면(첫 묶음이 화면을 못 채움) 바로 한 번 더 부른다.
  // 보임은 새 묶음이 그려진 뒤 다시 잰다(다시 observe 하면 지금 보임을 한 번 알려 준다) — 아까 잰 값으로 부르면 끝에 한 번 닿을 때 두 묶음을 부른다
  useEffect(() => {
    requested.current = false;
    const el = sentinel.current;
    if (observer.current && el) {
      observer.current.unobserve(el);
      observer.current.observe(el);
    } else tryLoad();
  }, [status, count]);

  useEffect(() => {
    const n = addedCount(prevCount.current, count ?? 0);
    prevCount.current = count;
    if (n > 0) setAdded(n);
  }, [count]);
  useEffect(() => {
    if (status === 'loading') setAdded(0);
  }, [status]);

  const watching = mode === 'auto' && status !== 'end';
  useEffect(() => {
    const el = sentinel.current;
    if (!watching || !el) return;
    // hako-debt: root 를 화면(viewport)으로 고정 — 안쪽 굴림 칸의 목록은 rootMargin 미리 부르기가 안 먹고 끝이 실제로 보일 때 부른다. 칸 안 목록이 늘면 scrollRoot 속성으로 root 를 받는다
    const io = new IntersectionObserver(
      (entries) => {
        visible.current = entries.some((e) => e.isIntersecting);
        tryLoad();
      },
      { rootMargin },
    );
    io.observe(el);
    observer.current = io;
    return () => {
      io.disconnect();
      observer.current = null;
      visible.current = false;
    };
  }, [watching, rootMargin]);

  const retry = () => {
    requested.current = true;
    onLoadMore();
  };

  const loadingText = ui.loading;
  return (
    <div className={cn('flex flex-col items-center gap-3 py-4 text-center', className)}>
      {watching && <div ref={sentinel} aria-hidden data-load-more-sentinel className="h-px w-full" />}
      <p role="status" className={cn('text-caption text-text-muted', status === 'idle' || (status === 'loading' && mode === 'manual') ? 'sr-only' : 'flex items-center gap-2')}>
        {status === 'loading' && (
          <>
            {mode === 'auto' && <Spinner size="sm" tone="muted" decorative />}
            {loadingText}
          </>
        )}
        {status === 'error' && (errorLabel ?? ui.loadMoreError)}
        {status === 'end' && (endLabel ?? ui.loadMoreEnd)}
        {status === 'idle' && added > 0 && fill(ui.loadMoreLoaded, { n: added })}
      </p>
      {status === 'error' && (
        <Button variant="secondary" size="sm" leadingIcon={RotateCw} onClick={retry}>
          {retryLabel ?? ui.loadMoreRetry}
        </Button>
      )}
      {mode === 'manual' && (status === 'idle' || status === 'loading') && (
        <Button variant="secondary" trailingIcon={ChevronDown} loading={status === 'loading'} onClick={tryManual(onLoadMore, requested)}>
          {moreLabel ?? ui.more}
        </Button>
      )}
    </div>
  );
}

// 「더 보기」를 빠르게 두 번 눌러도 부모가 loading 으로 바꾸기 전이면 한 번만 부른다
const tryManual = (load: () => void, requested: { current: boolean }) => () => {
  if (requested.current) return;
  requested.current = true;
  load();
};
