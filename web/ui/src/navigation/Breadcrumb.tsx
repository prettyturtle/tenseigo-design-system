'use client';
import { ChevronRight } from 'lucide-react';
import { useState, type HTMLAttributes, type MouseEvent } from 'react';
import { Icon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface BreadcrumbItem {
  label: string;
  /** 주면 링크(<a>) */
  href?: string;
}

export interface BreadcrumbProps extends HTMLAttributes<HTMLElement> {
  /** 위에서부터 지금 화면까지. 마지막이 지금 화면 */
  items: BreadcrumbItem[];
  /** 위 단계를 누를 때 (index = items 순서) */
  onNavigate?: (index: number, e: MouseEvent<HTMLElement>) => void;
  /** 이보다 많으면 가운데를 「…」 로 줄인다 (처음 1개 + 끝 maxItems-1 개) */
  maxItems?: number;
  /** 줄인 가운데를 펼쳤는지 — 주면 제어, 없으면 안에서 기억 */
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** 읽어 주는 이름 */
  label?: string;
}

const link =
  'hit-area rounded-sm text-text-muted underline-offset-4 transition-colors duration-fast ease-standard hover:text-text hover:underline outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus';

/** 지금 위치까지의 길. 마지막(지금 화면)은 누를 수 없고 aria-current="page". */
export function Breadcrumb({ items, onNavigate, maxItems = 0, expanded: expandedProp, onExpandedChange, label: labelProp, className, ...rest }: BreadcrumbProps) {
  const t = useUiText();
  const label = labelProp ?? t.breadcrumb;
  const [expandedState, setExpandedState] = useState(false);
  const expanded = expandedProp ?? expandedState;
  const collapse = maxItems > 1 && items.length > maxItems && !expanded;
  const shown = items.map((item, index) => ({ item, index })).filter(({ index }) => !collapse || index === 0 || index >= items.length - (maxItems - 1));

  return (
    <nav aria-label={label} className={className} {...rest}>
      <ol className="flex flex-wrap items-center gap-x-1 gap-y-1 text-label font-normal">
        {shown.map(({ item, index }, i) => {
          const last = index === items.length - 1;
          return (
            <li key={index} className="inline-flex min-w-0 items-center gap-1">
              {i > 0 && <Icon icon={ChevronRight} size={16} className="shrink-0 text-text-subtle" />}
              {collapse && i === 1 && (
                <>
                  <button
                    type="button"
                    aria-label={fill(t.breadcrumbExpand, { n: items.length - maxItems })}
                    aria-expanded={false}
                    onClick={() => {
                      setExpandedState(true);
                      onExpandedChange?.(true);
                    }}
                    className={cn(link, 'cursor-pointer px-1')}
                  >
                    …
                  </button>
                  <Icon icon={ChevronRight} size={16} className="shrink-0 text-text-subtle" />
                </>
              )}
              {last ? (
                <span aria-current="page" className="font-semibold text-text">
                  {item.label}
                </span>
              ) : item.href ? (
                <a href={item.href} onClick={(e) => onNavigate?.(index, e)} className={link}>
                  {item.label}
                </a>
              ) : (
                <button type="button" onClick={(e) => onNavigate?.(index, e)} className={cn(link, 'cursor-pointer')}>
                  {item.label}
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
