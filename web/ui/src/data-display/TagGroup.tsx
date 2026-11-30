'use client';
import { useLayoutEffect, useRef, useState } from 'react';
import type { LucideIcon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { fill } from '../lib/uiText.ts';
import { usePress } from '../lib/usePress.ts';
import { Popover, type PopoverTriggerProps } from '../overlays/Popover.tsx';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { Tag, type TagTone } from './Tag.tsx';

export interface TagGroupItem {
  label: string;
  tone?: TagTone;
  icon?: LucideIcon;
  /** 글자 언어 (일본어 태그면 'ja') */
  lang?: string;
}

export interface TagGroupProps {
  /** 글자만 주면 묶음의 tone 을 쓴다 */
  tags: (string | TagGroupItem)[];
  /** 읽어 주는 이름 (기본 '태그') */
  label?: string;
  /** 이 줄 수를 넘는 태그는 「+N」 하나로 줄이고, 누르면 나머지를 띄운다 */
  lines?: number;
  size?: 'sm' | 'md';
  variant?: 'soft' | 'outline';
  tone?: TagTone;
  className?: string;
}

/**
 * 정한 줄 수 안에 남길 태그 수. rects 는 모든 태그를 한꺼번에 늘어놓았을 때의 자리(위 · 오른쪽 끝, 차례대로), width 는 묶음 폭.
 * 넘치면 「+N」(moreWidth) 이 마지막 태그 옆에 들어가거나, 다음 줄로 내려가도 정한 줄 안이면 되는 만큼 남긴다
 */
export function tagGroupFit(rects: { top: number; right: number }[], lines: number, width: number, moreWidth: number, gap: number): number {
  const tops = [...new Set(rects.map((r) => Math.round(r.top)))].sort((a, b) => a - b);
  const lastTop = tops[Math.max(0, Math.min(lines, tops.length) - 1)];
  if (lastTop === undefined) return 0;
  const fit = rects.findIndex((r) => Math.round(r.top) > lastTop);
  if (fit === -1) return rects.length;
  let shown = fit;
  while (shown > 0) {
    const r = rects[shown - 1]!;
    if (r.right + gap + moreWidth <= width || Math.round(r.top) < lastTop) break;
    shown--;
  }
  return shown;
}

const item = (t: string | TagGroupItem): TagGroupItem => (typeof t === 'string' ? { label: t } : t);
// 태그 높이(h-6 · h-8)를 간격 눈금(--spacing)으로 — 재기 전 첫 그림에서 정한 줄 수만큼만 보이게 자른다
const TAG_STEPS = { sm: 6, md: 8 } as const;

/**
 * 태그 묶음 — 정한 줄 수(lines)를 넘으면 「+N」 으로 줄이고, 누르면 나머지 태그를 팝오버로 보인다.
 * 서버와 첫 그림은 태그를 다 그린 채 정한 줄 높이로 잘라 둔다(브라우저 폭을 모르므로). 화면이 뜬 뒤 보이지 않는 줄에서 태그 자리를 재어
 * 「+N」 이 들어갈 만큼만 남기고, 묶음 폭이 바뀌면 다시 잰다. 그래서 첫 그림은 마지막 줄 끝의 「+N」 자리만 다르다.
 */
export function TagGroup({ tags, label, lines = 1, size = 'md', variant = 'soft', tone = 'neutral', className }: TagGroupProps) {
  const t = useUiText();
  const items = tags.map(item);
  const box = useRef<HTMLDivElement>(null);
  const ruler = useRef<HTMLUListElement>(null);
  const [fit, setFit] = useState<number | null>(null);
  const rows = Math.max(1, Math.floor(lines));
  const sig = items.map((i) => `${i.label}\u0001${i.icon ? 1 : 0}`).join('\u0002');

  useLayoutEffect(() => {
    const el = box.current;
    const r = ruler.current;
    if (!el || !r) return;
    const run = () => {
      const cells = [...r.children] as HTMLElement[];
      const more = cells.pop();
      setFit(tagGroupFit(
        cells.map((c) => ({ top: c.offsetTop, right: c.offsetLeft + c.offsetWidth })),
        rows,
        r.clientWidth,
        more?.offsetWidth ?? 0,
        parseFloat(getComputedStyle(r).columnGap) || 0,
      ));
    };
    run();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(run) : null;
    ro?.observe(el);
    // 글꼴이 늦게 와 태그 폭이 바뀌면 재는 줄의 높이도 바뀐다
    ro?.observe(r);
    return () => ro?.disconnect();
  }, [rows, sig, size, variant]);

  const shown = fit === null ? items : items.slice(0, fit);
  const rest = fit === null ? [] : items.slice(fit);
  const tag = (i: TagGroupItem) => (
    <Tag size={size} variant={variant} tone={i.tone ?? tone} icon={i.icon} lang={i.lang}>
      {i.label}
    </Tag>
  );
  const clamp = `calc(var(--spacing) * ${TAG_STEPS[size] * rows} + var(--space-2) * ${rows - 1})`;

  return (
    <div ref={box} className={cn('relative min-w-0', className)}>
      <ul aria-label={label ?? t.tagGroupLabel} className={cn('flex flex-wrap items-center gap-2', fit === null && 'overflow-hidden')} style={fit === null ? { maxHeight: clamp } : undefined}>
        {shown.map((i, k) => (
          <li key={`${i.label}-${k}`} className="flex max-w-full min-w-0">
            {tag(i)}
          </li>
        ))}
        {rest.length > 0 && (
          <li className="flex">
            <Popover
              label={fill(t.tagGroupRest, { n: rest.length })}
              align="start"
              trigger={(p) => <MoreTag {...p} text={fill(t.tagGroupMore, { n: rest.length })} label={fill(t.tagGroupMoreLabel, { n: rest.length })} size={size} />}
            >
              <ul className="flex flex-wrap gap-2">
                {rest.map((i, k) => (
                  <li key={`${i.label}-${k}`} className="flex max-w-full min-w-0">
                    {tag(i)}
                  </li>
                ))}
              </ul>
            </Popover>
          </li>
        )}
      </ul>
      {/* 태그 자리를 재는 보이지 않는 줄 — 모든 태그를 늘어놓고, 마지막은 가장 넓은 「+N」 */}
      <ul ref={ruler} aria-hidden inert className="pointer-events-none invisible absolute inset-x-0 top-0 flex flex-wrap items-center gap-2">
        {items.map((i, k) => (
          <li key={`${i.label}-${k}`} className="flex max-w-full min-w-0">
            {tag(i)}
          </li>
        ))}
        <li className="flex">
          <Tag size={size} variant="outline" className="tabular-nums">
            {fill(t.tagGroupMore, { n: items.length })}
          </Tag>
        </li>
      </ul>
    </div>
  );
}

/** 「+N」 — 겉모양은 Tag(테두리) 그대로, 누를 수 있게 단추로 감싼다 */
function MoreTag({ text, label, size, ...trigger }: PopoverTriggerProps & { text: string; label: string; size: 'sm' | 'md' }) {
  const { pressProps } = usePress<HTMLButtonElement>();
  return (
    <button
      type="button"
      {...trigger}
      {...pressProps}
      aria-label={label}
      className="hit-area pressable cursor-pointer rounded-full outline-offset-2 [--press-scale:var(--motion-press-scale-icon)] focus-visible:outline-2 focus-visible:outline-focus"
    >
      <Tag size={size} variant="outline" className="cursor-pointer tabular-nums">
        {text}
      </Tag>
    </button>
  );
}
