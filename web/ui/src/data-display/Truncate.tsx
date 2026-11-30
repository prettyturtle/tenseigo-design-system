'use client';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useEffect, useId, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { Button } from '../actions/Button.tsx';
import { cn } from '../lib/cn.ts';
import { useControllable } from '../lib/useControllable.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface TruncateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** 긴 글 */
  children: ReactNode;
  /** 접혔을 때 보일 줄 수 (기본 3) */
  lines?: number;
  /** 펼침 — 주면 제어 */
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** 단추 글자 (기본 「더 보기」 · 「접기」) */
  moreLabel?: string;
  lessLabel?: string;
}

/**
 * 긴 글을 N 줄로 자르고 「더 보기 / 접기」 단추를 둔다. 단추는 정말 넘칠 때만 — 화면이 뜬 뒤 재고, 폭이 바뀌면(ResizeObserver) 다시 잰다.
 * 서버와 첫 그림은 단추 없이 잘린 글이라 서로 같다. 잘린 뒷부분도 화면 읽기 프로그램은 끝까지 읽는다.
 */
export function Truncate({ children, lines = 3, expanded: expandedProp, defaultExpanded = false, onExpandedChange, moreLabel, lessLabel, className, style, ...rest }: TruncateProps) {
  const t = useUiText();
  const id = useId();
  const [expanded, setExpanded] = useControllable(expandedProp, defaultExpanded, onExpandedChange);
  const [overflows, setOverflows] = useState(false);
  // 단추 줄이 다 열린 뒤에야 넘침을 풀어 포커스 고리가 잘리지 않게 한다
  const [revealed, setRevealed] = useState(false);
  const text = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = text.current;
    // 펼친 동안은 잘리지 않아 잴 수 없다 — 접힐 때 다시 잰다 (마지막 값을 쓴다)
    if (!el || expanded) return;
    const measure = () => setOverflows(el.scrollHeight - el.clientHeight > 1);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
    // 글이 바뀌어도 다시 잰다 — 잘린 높이는 그대로인 채 넘침만 사라질 수 있어(4줄 → 3줄) ResizeObserver 로는 모른다
  }, [expanded, lines, children]);

  const showToggle = overflows || expanded;
  // hako-debt: 단추 줄은 화면이 뜬 뒤 생겨 아래가 한 줄 밀린다(부드럽게 열려 튀지는 않음) — 밀림이 문제되면 서버가 넘침을 미리 알려 자리를 잡는 속성을 더한다
  return (
    <div className={cn('min-w-0', className)} style={style} {...rest}>
      <div id={id} ref={text} style={{ '--truncate-lines': lines } as CSSProperties} className={cn('wrap-break-word', !expanded && 'line-clamp-(--truncate-lines)')}>
        {children}
      </div>
      <div
        inert={!showToggle}
        onTransitionEnd={(e) => e.target === e.currentTarget && setRevealed(showToggle)}
        className={cn('grid transition-[grid-template-rows,opacity] duration-base ease-standard', showToggle ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}
      >
        <div className={cn('min-h-0', !(revealed && showToggle) && 'overflow-hidden')}>
          {showToggle && (
            <Button
              variant="ghost"
              size="sm"
              aria-expanded={expanded}
              aria-controls={id}
              trailingIcon={expanded ? ChevronUp : ChevronDown}
              onClick={() => setExpanded(!expanded)}
              className="mt-1"
            >
              {expanded ? (lessLabel ?? t.truncateLess) : (moreLabel ?? t.more)}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
