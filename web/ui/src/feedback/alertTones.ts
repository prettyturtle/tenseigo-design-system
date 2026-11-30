// 알림 상자(Banner · InlineAlert)의 색과 아이콘 — 클래스 글자는 두 부품에 있던 것 그대로다
import { CircleAlert, CircleCheck, Info, Sparkles, TriangleAlert, type LucideIcon } from 'lucide-react';

export type AlertTone = 'info' | 'accent' | 'success' | 'warning' | 'danger';

export const alertTones: Record<AlertTone, { box: string; icon: string; glyph: LucideIcon }> = {
  info: { box: 'bg-surface-2', icon: 'text-accent-strong', glyph: Info },
  accent: { box: 'bg-accent-soft', icon: 'text-accent-strong', glyph: Sparkles },
  success: { box: 'bg-success-soft', icon: 'text-success', glyph: CircleCheck },
  warning: { box: 'bg-warning-soft', icon: 'text-warning', glyph: TriangleAlert },
  danger: { box: 'bg-danger-soft', icon: 'text-danger', glyph: CircleAlert },
};
