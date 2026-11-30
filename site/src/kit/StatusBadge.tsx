import { Badge, type BadgeTone } from '@tenseigo/ui/feedback/Badge';
import type { PageStatus } from './types.ts';

const style: Record<PageStatus, { label: string; tone: BadgeTone }> = {
  stable: { label: '안정', tone: 'success' },
  beta: { label: '베타', tone: 'soft' },
  draft: { label: '초안', tone: 'neutral' },
};

/** 문서 페이지 상태 (안정 · 베타 · 초안) — 공유 Badge 에 상태별 색만 정한다 */
export function StatusBadge({ status, className }: { status: PageStatus; className?: string }) {
  const s = style[status];
  return (
    <Badge tone={s.tone} size="sm" className={className}>
      {s.label}
    </Badge>
  );
}
