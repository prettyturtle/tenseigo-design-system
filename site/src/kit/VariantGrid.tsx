import { cn } from '@tenseigo/ui/lib/cn';
import type { ReactNode } from 'react';

export interface VariantGridProps {
  children: ReactNode;
  /** 넓은 화면에서 한 줄 칸 수 (좁아지면 자동으로 줄어든다) */
  columns?: 2 | 3 | 4 | 5;
}

const cols = { 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-2 lg:grid-cols-3', 4: 'sm:grid-cols-2 lg:grid-cols-4', 5: 'sm:grid-cols-3 lg:grid-cols-5' };

/** 변형·상태 갤러리. 칸은 <Variant label="…"> 로 채운다 */
export function VariantGrid({ children, columns = 4 }: VariantGridProps) {
  return <div className={cn('grid grid-cols-1 gap-3', cols[columns])}>{children}</div>;
}

export interface VariantProps {
  label: string;
  /** 칸 아래 작은 설명 (토큰 이름 등) */
  note?: string;
  children: ReactNode;
}

export function Variant({ label, note, children }: VariantProps) {
  return (
    <div className="flex min-w-0 flex-col rounded-lg border border-border bg-surface">
      <div data-preview className="flex min-h-28 flex-1 flex-wrap items-center justify-center gap-3 p-5">{children}</div>
      <div className="border-t border-border px-3.5 py-2.5">
        <span className="block font-mono text-[12px] leading-[16px] font-semibold text-text">{label}</span>
        {note && <span className="mt-0.5 block text-[12px] leading-[16px] text-text-subtle">{note}</span>}
      </div>
    </div>
  );
}
