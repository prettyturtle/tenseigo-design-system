'use client';
import { createContext, use, useEffect, useId, useRef, useState, type ReactNode, type TdHTMLAttributes, type ThHTMLAttributes } from 'react';
import { cn } from '../lib/cn.ts';

export type TableDensity = 'comfortable' | 'compact';

export interface TableProps {
  /** 표 제목 — 표 위에 보이고 표의 이름이 된다. 없으면 label 을 준다 */
  caption?: ReactNode;
  /** 제목을 눈에서만 숨긴다 (읽어 주는 이름은 그대로) */
  hideCaption?: boolean;
  /** 제목이 없을 때 읽어 주는 표 이름 */
  label?: string;
  /** comfortable(기본) · compact(백오피스처럼 촘촘하게) */
  density?: TableDensity;
  /** 짝수 줄에 옅은 바탕 */
  zebra?: boolean;
  /** 머리 줄을 위에 고정 — 표 상자에 높이(max-h-*)를 줄 때 그 안에서 고정된다 */
  stickyHeader?: boolean;
  /** TableHead · TableBody */
  children: ReactNode;
  /** 바깥 상자 (테두리 · 스크롤) */
  className?: string;
}

const TableContext = createContext<{ density: TableDensity; sticky: boolean }>({ density: 'comfortable', sticky: false });

/**
 * 기본 표 — 정렬·선택 없이 보여 주기만 (그런 일이 필요하면 백오피스 DataTable). 테두리 · 머리 칸 · 줄 구분선은 DataTable 과 같다.
 * 좁은 화면에서는 상자 안에서 가로로 밀리고, 넘칠 때만 키보드로 포커스해 화살표로 밀 수 있다.
 */
export function Table({ caption, hideCaption, label, density = 'comfortable', zebra = false, stickyHeader = false, children, className }: TableProps) {
  const box = useRef<HTMLDivElement>(null);
  const [scrollable, setScrollable] = useState(false);
  const captionId = useId();
  const name = label ?? (typeof caption === 'string' ? caption : undefined);
  useEffect(() => {
    const node = box.current;
    if (!node) return;
    const measure = () => setScrollable(node.scrollWidth > node.clientWidth + 1 || node.scrollHeight > node.clientHeight + 1);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    if (node.firstElementChild) ro.observe(node.firstElementChild);
    return () => ro.disconnect();
  }, []);

  return (
    <TableContext value={{ density, sticky: stickyHeader }}>
      <div
        ref={box}
        // 넘칠 때만 탭 멈춤 — 키보드로도 밀 수 있게 (넘치지 않으면 쓸데없는 멈춤이라 뺀다)
        tabIndex={scrollable ? 0 : undefined}
        role={scrollable ? 'region' : undefined}
        aria-label={scrollable ? name : undefined}
        // 제목이 글자가 아닌 요소면 그 제목을 이름으로 가리킨다 — 이름 없는 영역이 되지 않게
        aria-labelledby={scrollable && !name && caption ? captionId : undefined}
        // relative — 칸 안의 sr-only 글(absolute)이 이 굴림 칸에 갇히게. 없으면 좁은 화면에서 표 너비만큼 페이지가 옆으로 넘친다
        className={cn('relative w-full min-w-0 overflow-auto rounded-md border border-border bg-surface text-body outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus', className)}
      >
        <table
          aria-label={caption ? undefined : label}
          className={cn(
            'w-full border-separate border-spacing-0',
            '[&_tbody>tr:last-child>*]:border-b-0',
            zebra && '[&_tbody>tr:nth-child(even)]:bg-bg',
          )}
        >
          {caption && <caption id={captionId} className={cn('caption-top border-b border-border px-3 py-3 text-start text-label font-semibold text-text', hideCaption && 'sr-only')}>{caption}</caption>}
          {children}
        </table>
      </div>
    </TableContext>
  );
}

export function TableHead({ children }: { children: ReactNode }) {
  return <thead>{children}</thead>;
}

export function TableBody({ children }: { children: ReactNode }) {
  return <tbody>{children}</tbody>;
}

export function TableRow({ children }: { children: ReactNode }) {
  return <tr>{children}</tr>;
}

export interface TableHeaderCellProps extends ThHTMLAttributes<HTMLTableCellElement> {
  /** 숫자 열 — 오른쪽 정렬 */
  numeric?: boolean;
}

/** 머리 칸. 머리 줄에서는 열 머리(col), 몸통 줄 맨 앞에서는 scope="row" 로 줄 머리 */
export function TableHeaderCell({ numeric = false, scope = 'col', className, children, ...rest }: TableHeaderCellProps) {
  const { density, sticky } = use(TableContext);
  const inHead = scope === 'col';
  return (
    <th
      scope={scope}
      {...rest}
      className={cn(
        'border-b border-border px-3 whitespace-nowrap',
        inHead ? 'py-2 align-bottom text-caption font-semibold text-text-subtle' : cn(density === 'compact' ? 'py-2' : 'py-3', 'align-top font-semibold text-text'),
        numeric ? 'text-end tabular-nums' : 'text-start',
        inHead && sticky && 'sticky top-0 z-1 bg-surface',
        className,
      )}
    >
      {children}
    </th>
  );
}

export interface TableCellProps extends TdHTMLAttributes<HTMLTableCellElement> {
  /** 숫자 칸 — 오른쪽 정렬, 자릿수 폭을 맞춘다 */
  numeric?: boolean;
}

export function TableCell({ numeric = false, className, children, ...rest }: TableCellProps) {
  const { density } = use(TableContext);
  return (
    <td {...rest} className={cn('border-b border-border px-3 align-top text-text', density === 'compact' ? 'py-2' : 'py-3', numeric && 'text-end tabular-nums', className)}>
      {children}
    </td>
  );
}
