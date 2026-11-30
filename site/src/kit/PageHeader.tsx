import { Badge } from '@tenseigo/ui/feedback/Badge';
import { categoryLabel } from './pages.ts';
import { StatusBadge } from './StatusBadge.tsx';
import { CodeBlock } from './CodeBlock.tsx';
import type { PageMeta } from './types.ts';

export interface PageHeaderProps {
  meta: PageMeta;
  /** 가져오기 한 줄 (예: import { Button } from '@tenseigo/ui/actions/Button') */
  importLine?: string;
}

/** 페이지 머리 — 분류 · 제목 · 상태 · 한 줄 설명 · 가져오기 */
export function PageHeader({ meta, importLine }: PageHeaderProps) {
  return (
    <header>
      <p className="font-mono text-[12px] tracking-[0.04em] text-accent-strong uppercase">{categoryLabel(meta.category)}</p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="text-[34px] leading-[42px] font-bold tracking-[-0.03em]">{meta.title}</h1>
        <StatusBadge status={meta.status} />
        {meta.isNew && <Badge tone="accent" size="sm">NEW</Badge>}
      </div>
      <p className="mt-2 max-w-[68ch] text-[17px] leading-[27px] text-text-muted">{meta.description}</p>
      {importLine && <CodeBlock code={importLine} className="mt-5" />}
    </header>
  );
}
