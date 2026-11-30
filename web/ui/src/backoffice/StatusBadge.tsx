import type { HTMLAttributes } from 'react';
import { cn } from '../lib/cn.ts';
import { pillSoft } from '../lib/tones.ts';
import { resolveUiText, STATUS_TEXT, type UiMessageOverrides } from '../lib/uiText.ts';

/**
 * 콘텐츠(장면·문제·음성)의 상태.
 * 기본 넷: 초안 → 검수 중 → 배포됨, 자동 검사·생성이 실패하면 실패.
 * 장면 버전의 단계(backoffice.md 4장): 편집 중 · 원어민 검수 · 음성 제작 · 배포 대기 · 이전 버전 · 폐기, 그리고 비활성(비공개 등).
 * 운영 화면(문의 · 신고 · 구독 · 환불)의 상태는 OpsStatus — 같은 배지에 같은 칠을 다시 쓴다.
 */
export type ContentStatus = SceneOrContentStatus | OpsStatus;

type SceneOrContentStatus =
  | 'draft'
  | 'review'
  | 'published'
  | 'failed'
  | 'polishing'
  | 'native_review'
  | 'audio'
  | 'ready'
  | 'superseded'
  | 'discarded'
  | 'off';

/** 운영 화면의 상태(용어집 11장) — 문의(답변 대기 · 답변 완료 · 종료) · 신고(접수 · 수정 완료 · 반려) · 구독(이용 중 · 해지 예약 · 일시 정지 · 결제 실패 · 종료) · 환불(승인 완료 · 환불 완료) */
export type OpsStatus =
  | 'inquiry_open'
  | 'inquiry_answered'
  | 'inquiry_closed'
  | 'report_open'
  | 'report_fixed'
  | 'report_wontfix'
  | 'sub_active'
  | 'sub_canceling'
  | 'sub_paused'
  | 'sub_failed'
  | 'sub_ended'
  | 'refund_approved'
  | 'refund_processed';

/** 한국어 상태 이름 — 사전(lib/uiText.ts 의 STATUS_TEXT)이 정본이다 */
export const STATUS_LABEL: Record<ContentStatus, string> = STATUS_TEXT.ko;

/** 장면 판이 지나는 순서 (backoffice.md 4장) — 표·필터가 이 순서로 늘어놓는다 */
export const SCENE_STATUSES = ['draft', 'polishing', 'native_review', 'audio', 'ready', 'published', 'superseded', 'discarded'] as const satisfies readonly ContentStatus[];

const base: Record<SceneOrContentStatus, string> = {
  draft: pillSoft.neutral,
  review: pillSoft.warning,
  published: pillSoft.success,
  failed: pillSoft.danger,
  // 사람이 다듬는 중 — 초안과 같은 회색 계열이되 테두리로 구분
  polishing: 'text-text shadow-[inset_0_0_0_1px_var(--color-border-strong)]',
  native_review: pillSoft.warning,
  audio: pillSoft.warning,
  ready: pillSoft.accent,
  // 끝난 판 — 바탕 없이 옅게, 버림은 줄을 긋는다
  superseded: 'text-text-subtle shadow-[inset_0_0_0_1px_var(--color-border-strong)]',
  discarded: 'text-text-subtle line-through shadow-[inset_0_0_0_1px_var(--color-border)]',
  off: 'text-text-subtle shadow-[inset_0_0_0_1px_var(--color-border)]',
};

// 운영 상태는 새 색을 만들지 않고 뜻이 같은 기존 칠을 쓴다 — 손이 필요함(검수 중) · 끝까지 감(배포됨) · 다음 단계 대기(배포 대기) · 실패 · 끝남(비활성)
const tones: Record<ContentStatus, string> = {
  ...base,
  inquiry_open: base.review,
  inquiry_answered: base.ready,
  inquiry_closed: base.off,
  report_open: base.review,
  report_fixed: base.published,
  report_wontfix: base.off,
  sub_active: base.published,
  sub_canceling: base.review,
  // 쉬는 중 — 초안과 같은 옅은 회색(끝난 구독의 비활성 칠과 구별)
  sub_paused: base.draft,
  sub_failed: base.failed,
  sub_ended: base.off,
  refund_approved: base.ready,
  refund_processed: base.published,
};

export interface StatusBadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  status: ContentStatus;
  /** 기본 이름 대신 쓸 글자 (예: "검수 중 · 2", "비공개") */
  label?: string;
  /** 기본은 모든 상태가 같은 폭이라 상태가 바뀌어도 옆 글자가 밀리지 않고 표의 열이 가지런하다. true 면 글자 폭에 맞춘다 */
  fit?: boolean;
  /** 화면 언어 — 서버에서도 그리므로 문맥이 아니라 속성으로 받는다 (기본 ko). 내장 사전이 없는 언어는 messages 와 함께 */
  locale?: string;
  /** 상태 이름을 덮을 문구 (UiTextProvider 의 messages 와 같은 모양) */
  messages?: UiMessageOverrides;
}

/** 상태 배지 — 점 + 이름. 색만으로 구분하지 않도록 이름을 늘 함께 쓴다 */
export function StatusBadge({ status, label, fit = false, locale = 'ko', messages, className, ...rest }: StatusBadgeProps) {
  return (
    <span
      {...rest}
      data-status={status}
      className={cn(
        'inline-flex h-5.5 shrink-0 items-center gap-1.5 rounded-sm px-2 text-caption font-semibold whitespace-nowrap',
        fit ? 'w-fit' : 'w-19.5',
        tones[status],
        className,
      )}
    >
      <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-current" />
      <span className={cn('min-w-0 truncate', !fit && 'flex-1')}>{label ?? resolveUiText(locale, messages).status[status]}</span>
    </span>
  );
}
