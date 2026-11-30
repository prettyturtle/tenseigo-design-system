'use client';
import { useEffect, useState, type MouseEvent } from 'react';
import { cn } from '../lib/cn.ts';
import { focusTarget } from '../lib/focus.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface TocItem {
  /** 제목 요소의 id — 링크가 #id 로 간다 */
  id: string;
  label: string;
  /** 제목 단계 (2 = h2, 3 = h3). 3 이상은 한 칸 들여 쓴다. 기본 2 */
  level?: number;
}

/** 훑어 모은 제목 요소 → 목차 항목. id 가 없는 제목은 링크를 걸 수 없어 뺀다 */
export function headingsToItems(list: readonly { id: string; tagName: string; textContent: string | null }[]): TocItem[] {
  return list
    .filter((el) => el.id)
    .map((el) => ({ id: el.id, label: (el.textContent ?? '').trim(), level: Number(/^H(\d)$/i.exec(el.tagName)?.[1] ?? 2) }));
}

/** 지금 위치 — 띠 안에 보이는 제목 중 문서에서 가장 앞의 것. 하나도 안 보이면(긴 절의 가운데) fallback */
export function pickActive(order: readonly string[], visible: ReadonlySet<string>, fallback: string | null): string | null {
  return order.find((id) => visible.has(id)) ?? fallback;
}

export type TableOfContentsVariant = 'sidebar' | 'inline';

export interface TableOfContentsProps {
  /** 목차 항목. 주지 않으면 container 안의 제목을 화면이 뜬 뒤 훑어 모은다 */
  items?: TocItem[];
  /** 훑을 영역의 id */
  container?: string;
  /** 훑을 제목 (기본 h2 · h3) */
  selector?: string;
  /** sidebar: 옆에 붙어 따라오는 목록 · inline: 글 맨 앞의 상자 */
  variant?: TableOfContentsVariant;
  /** 위에 붙은 막대 높이 (px) — 그 아래부터를 화면으로 보고 지금 위치를 고른다. sidebar 는 그만큼 띄워 붙는다 */
  offset?: number;
  /** 목차 이름. 기본은 사전의 「목차」 */
  label?: string;
  className?: string;
}

/**
 * 글의 제목 목록. 읽고 있는 절을 accentStrong 막대로 표시하고(IntersectionObserver), 누르면 그 제목으로 부드럽게 옮겨 가 포커스를 준다.
 * 동작 줄이기에서는 바로 건너뛴다. 제목에는 위 막대 높이만큼 scroll-margin-top 을 주어 가려지지 않게 한다.
 */
export function TableOfContents({ items, container, selector = 'h2, h3', variant = 'sidebar', offset = 0, label: labelProp, className }: TableOfContentsProps) {
  const t = useUiText();
  const m = useMotionTokens();
  const label = labelProp ?? t.tocLabel;
  const [scanned, setScanned] = useState<TocItem[] | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const list = items ?? scanned ?? [];
  const ids = list.map((i) => i.id).join(' ');

  // hako-debt: 처음 한 번(과 container · selector 가 바뀔 때)만 훑는다, 글이 뒤늦게 바뀌는 화면이 생기면 MutationObserver 로
  useEffect(() => {
    if (items || !container) return;
    const root = document.getElementById(container);
    setScanned(root ? headingsToItems([...root.querySelectorAll<HTMLElement>(selector)]) : []);
  }, [items, container, selector]);

  useEffect(() => {
    const order = ids ? ids.split(' ') : [];
    const els = order.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    if (!els.length) return;
    const visible = new Set<string>();
    // 위 막대 아래부터 화면 위쪽 절반을 "읽는 중" 띠로 본다
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target.id);
          else visible.delete(e.target.id);
        }
        // 띠에 제목이 없으면 띠 위로 지나간 마지막 제목의 절을 읽는 중이다
        const above = els.filter((el) => el.getBoundingClientRect().top < offset).at(-1)?.id ?? null;
        setActive((prev) => pickActive(order, visible, above ?? prev));
      },
      { rootMargin: `${-offset}px 0px -50% 0px` },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids, offset]);

  if (!list.length) return null;

  const go = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    // 주소의 # 를 바꾸지 않는다 — 앱 라우터를 건드리지 않게 (SkipLink 와 같음)
    e.preventDefault();
    focusTarget(el, { scrollIntoView: true, reduced: m.reduced });
    setActive(id);
  };

  return (
    <nav
      aria-label={label}
      className={cn(variant === 'sidebar' ? 'sticky self-start' : 'rounded-lg bg-surface-2 p-4', className)}
      style={variant === 'sidebar' ? { top: offset } : undefined}
    >
      <p aria-hidden className="mb-2 text-caption font-semibold text-text-muted">
        {label}
      </p>
      <ul className="flex flex-col">
        {list.map((item) => {
          const current = item.id === active;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={current ? 'location' : undefined}
                onClick={(e) => go(e, item.id)}
                // 지금 절은 Sidebar 와 같은 옅은 강조 바탕, 굵기는 그대로(글자 폭이 안 바뀌게) — 둥근 칸을 따라 휘는 왼쪽 막대는 쓰지 않는다(DESIGN.md 5장)
                className={cn(
                  'flex min-h-(--size-touch) items-center rounded-md pr-2 text-caption outline-offset-2 transition-colors duration-fast ease-standard focus-visible:outline-2 focus-visible:outline-focus',
                  (item.level ?? 2) > 2 ? 'pl-6' : 'pl-3',
                  current ? 'bg-accent-soft text-accent-strong' : 'text-text-muted hover:bg-surface-2 hover:text-text',
                )}
              >
                {item.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
