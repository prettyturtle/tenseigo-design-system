'use client';
import { useState, type ReactNode } from 'react';
import { Chip } from '../inputs/Chip.tsx';
import { TextField } from '../inputs/TextField.tsx';
import { cn } from '../lib/cn.ts';
import { formatNumber } from '../lib/format.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface FilterOption {
  value: string;
  label: string;
  /** 칩 옆 개수 */
  count?: number;
}

export interface FilterBarProps {
  /** 하나만 고르는 필터 칩 (예: 상태) */
  filters?: FilterOption[];
  filter?: string;
  onFilterChange?: (value: string) => void;
  /** 칩 묶음의 읽어 주는 이름 */
  filterLabel?: string;
  /** 검색어. 일본어 입력기 변환이 끝난 값으로만 onQueryChange 를 부른다 */
  query?: string;
  onQueryChange?: (query: string) => void;
  searchLabel?: string;
  placeholder?: string;
  /** 오른쪽 끝에 붙일 컨트롤 (DateRangePicker, Select …) */
  children?: ReactNode;
  className?: string;
}

/**
 * 표 위 필터 막대 — 상태 칩(Chip filter · sm) + 검색 + 덧붙일 컨트롤. 칩은 색만 바뀌고 폭이 변하지 않는다.
 * 좁아지면 줄을 바꾼다. 검색은 입력기 변환 중에는 표를 거르지 않는다.
 */
export function FilterBar({ filters, filter, onFilterChange, filterLabel: filterLabelProp, query, onQueryChange, searchLabel: searchLabelProp, placeholder: placeholderProp, children, className }: FilterBarProps) {
  const t = useUiText();
  const filterLabel = filterLabelProp ?? t.filterLabel;
  const searchLabel = searchLabelProp ?? t.search;
  const placeholder = placeholderProp ?? t.search;
  // 입력칸은 직접 들고 있되, 부모가 query 를 바꾸면(예: 필터 초기화) 그 값으로 맞춘다
  const [text, setText] = useState(query ?? '');
  const [seen, setSeen] = useState(query);
  if (query !== seen) {
    setSeen(query);
    setText(query ?? '');
  }
  return (
    <div className={cn('flex w-full min-w-0 flex-wrap items-center gap-2', className)}>
      {filters && (
        <div role="group" aria-label={filterLabel} className="flex flex-wrap items-center gap-1.5">
          {filters.map((o) => (
            // 백오피스는 한국어 화면만 — 개수의 자리 구분도 ko-KR 로 고정
            <Chip
              key={o.value}
              variant="filter"
              size="sm"
              selected={o.value === filter}
              count={o.count === undefined ? undefined : formatNumber(o.count, { locale: 'ko-KR' })}
              onClick={() => onFilterChange?.(o.value)}
            >
              {o.label}
            </Chip>
          ))}
        </div>
      )}
      <span className="flex-1" />
      {onQueryChange && (
        // 휴대폰 폭에서는 검색칸이 한 줄을 다 쓴다
        <div className="w-full max-w-64 min-w-40 flex-1 max-sm:max-w-none max-sm:basis-full sm:w-auto">
          <TextField variant="search" label={searchLabel} hideLabel reserveHelp={false} value={text} onValueChange={setText} onSettle={onQueryChange} placeholder={placeholder} />
        </div>
      )}
      {children}
    </div>
  );
}
