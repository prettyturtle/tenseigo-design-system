import { Accordion } from '@tenseigo/ui/data-display/Accordion';
import { Badge } from '@tenseigo/ui/feedback/Badge';
import { TextField } from '@tenseigo/ui/inputs/TextField';
import { cn } from '@tenseigo/ui/lib/cn';
import { Link, useRouterState } from '@tanstack/react-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { groupPages } from '../kit/groups.ts';
import { pagesByCategory } from '../kit/pages.ts';
import { StatusBadge } from '../kit/StatusBadge.tsx';

const COLLAPSE_KEY = 'tenseigo.docs.collapsed';

/** 왼쪽 내비게이터 — 검색 + 분류별 접히는 목록. 페이지는 src/pages 에서 자동으로 모인다. */
export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const [q, setQ] = useState('');
  const [collapsed, setCollapsed] = useState<Set<string>>(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem(COLLAPSE_KEY) ?? '[]') as string[]);
    } catch {
      return new Set();
    }
  });
  const path = useRouterState({ select: (s) => s.location.pathname });
  const input = useRef<HTMLInputElement>(null);
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    localStorage.setItem(COLLAPSE_KEY, JSON.stringify([...collapsed]));
  }, [collapsed]);

  // "/" 를 누르면 검색칸으로
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key !== '/' || e.metaKey || e.ctrlKey || el.closest('input, textarea, [contenteditable]')) return;
      if (!input.current?.offsetParent) return;
      e.preventDefault();
      input.current.focus();
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  // 현재 페이지가 보이게 스크롤
  useEffect(() => {
    nav.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' });
  }, [path]);

  const query = q.trim().toLowerCase();
  const groups = useMemo(
    () =>
      pagesByCategory
        .map((c) => ({
          ...c,
          pages: query
            ? c.pages.filter((p) => `${p.meta.title} ${p.meta.description} ${c.label} ${c.ko}`.toLowerCase().includes(query))
            : c.pages,
        }))
        .filter((c) => c.pages.length > 0),
    [query],
  );

  // 찾는 중에는 맞는 묶음을 모두 펼쳐 둔다 — 그때 접고 펴기는 기억하지 않는다
  const openIds = groups.filter((c) => query !== '' || !collapsed.has(c.id)).map((c) => c.id);
  const onOpenChange = (next: string[]) => {
    if (query) return;
    setCollapsed((s) => {
      const n = new Set(s);
      for (const c of groups) {
        if (next.includes(c.id)) n.delete(c.id);
        else n.add(c.id);
      }
      return n;
    });
  };

  return (
    <nav ref={nav} aria-label="부품 목록" className="flex flex-col gap-1 px-3 pt-4 pb-10">
      <TextField
        ref={input}
        variant="search"
        label="부품 찾기"
        hideLabel
        placeholder="부품 찾기"
        value={q}
        onValueChange={setQ}
        reserveHelp={false}
        className="mb-2"
      />

      <Link
        to="/"
        onClick={onNavigate}
        activeOptions={{ exact: true }}
        className="flex h-9 items-center rounded-md px-3 text-[14px] font-semibold text-text-muted hover:bg-surface-2 hover:text-text aria-[current=page]:bg-accent-soft aria-[current=page]:text-accent-strong aria-[current=page]:hover:bg-accent-soft aria-[current=page]:hover:text-accent-strong"
      >
        개요 · 토큰 보드
      </Link>
      <Link
        to="/changelog"
        onClick={onNavigate}
        className="flex h-9 items-center rounded-md px-3 text-[14px] font-semibold text-text-muted hover:bg-surface-2 hover:text-text aria-[current=page]:bg-accent-soft aria-[current=page]:text-accent-strong aria-[current=page]:hover:bg-accent-soft aria-[current=page]:hover:text-accent-strong"
      >
        변경 기록
      </Link>

      {groups.length === 0 && <p className="px-3 py-6 text-[13px] text-text-subtle">「{q}」에 맞는 부품이 없어요.</p>}

      <Accordion
        type="multiple"
        variant="flush"
        headingLevel={2}
        value={openIds}
        onValueChange={onOpenChange}
        className="mt-2"
        items={groups.map((c) => ({
          id: c.id,
          title: `${c.label} (${c.pages.length})`,
          content: groupPages(c.id, c.pages).map((g) => (
            <div key={g.label ?? c.id} className="mt-0.5">
              {g.label && <p className="pt-2 pb-1 pl-[26px] text-[11px] font-semibold text-text-subtle">{g.label}</p>}
              <ul className="flex flex-col">
                {g.pages.map((p) => (
                  <li key={p.path}>
                    <Link
                      to="/$category/$slug"
                      params={{ category: p.meta.category, slug: p.slug }}
                      onClick={onNavigate}
                      className="group flex h-9 items-center gap-2 rounded-md pr-2 pl-[26px] text-[14px] text-text-muted hover:bg-surface-2 hover:text-text aria-[current=page]:bg-accent-soft aria-[current=page]:font-semibold aria-[current=page]:text-accent-strong aria-[current=page]:hover:bg-accent-soft aria-[current=page]:hover:text-accent-strong"
                    >
                      <span className="min-w-0 truncate">{p.meta.title}</span>
                      {p.meta.isNew && <Badge tone="accent" size="sm" className="ml-auto">NEW</Badge>}
                      {/* 지금 페이지 줄은 바탕이 베타 알약과 같은 색이라, 그 줄에서만 알약 바탕을 면 색으로 바꿔 모양을 살린다 */}
                      {p.meta.status !== 'stable' && <StatusBadge status={p.meta.status} className={cn('group-aria-[current=page]:bg-surface', !p.meta.isNew && 'ml-auto')} />}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )),
        }))}
      />
    </nav>
  );
}
