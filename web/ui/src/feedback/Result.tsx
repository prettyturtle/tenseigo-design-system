'use client';
import { CircleAlert, CircleCheck, Lock, PartyPopper, SearchX } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '../actions/Button.tsx';
import { ButtonGroup } from '../actions/ButtonGroup.tsx';
import type { LucideIcon } from '../icons/Icon.tsx';
import type { UiText } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { EmptyState, type EmptyStateSize, type EmptyStateTone } from './EmptyState.tsx';

/** success 끝냄 · error 불러오지 못함 · not-found 없는 페이지(404) · forbidden 볼 수 없음(403) · empty-done 할 일을 모두 끝냄 */
export type ResultVariant = 'success' | 'error' | 'not-found' | 'forbidden' | 'empty-done';

export interface ResultAction {
  label: string;
  onClick?: () => void;
  /** 주면 같은 모양의 링크 — 다른 화면으로 옮길 때 */
  href?: string;
  loading?: boolean;
}

export interface ResultProps {
  variant?: ResultVariant;
  /** 제목. 안 주면 종류별 기본 제목과 기본 설명(error · not-found · forbidden)이 함께 나온다 */
  title?: ReactNode;
  /** 설명. 제목을 직접 주면 기본 설명은 붙지 않는다 */
  description?: ReactNode;
  /** 동그라미 안 아이콘을 바꾼다 */
  icon?: LucideIcon;
  /** 아이콘 대신 그림 자리 (Stamp · 캐릭터 그림) */
  art?: ReactNode;
  /** 다음 할 일 — 위에 놓이는 주요 버튼 */
  primaryAction?: ResultAction;
  /** 그다음 할 일 — 아래 보조 버튼 (홈으로 · 돌아가기) */
  secondaryAction?: ResultAction;
  /** 제목 단계. 화면 전체 결과면 1, 화면 안 한 구역이면 2(기본)나 3 */
  headingLevel?: 1 | 2 | 3 | 4;
  /** md 화면 한가운데 · sm 카드 · 구역 안 */
  size?: EmptyStateSize;
  className?: string;
}

const looks: Record<ResultVariant, { icon: LucideIcon; tone: EmptyStateTone }> = {
  success: { icon: CircleCheck, tone: 'success' },
  error: { icon: CircleAlert, tone: 'danger' },
  'not-found': { icon: SearchX, tone: 'neutral' },
  forbidden: { icon: Lock, tone: 'neutral' },
  'empty-done': { icon: PartyPopper, tone: 'accent' },
};

const defaults = (ui: UiText): Record<ResultVariant, { title: string; description?: string }> => ({
  success: { title: ui.resultSuccess },
  error: { title: ui.resultError, description: ui.resultErrorDescription },
  'not-found': { title: ui.resultNotFound, description: ui.resultNotFoundDescription },
  forbidden: { title: ui.resultForbidden, description: ui.resultForbiddenDescription },
  'empty-done': { title: ui.resultEmptyDone },
});

/**
 * 결과 화면 · 구역 — 끝냈다 · 불러오지 못했다 · 없는 페이지 · 볼 수 없다 · 모두 끝냈다를 그림 · 제목 · 설명 · 다음 할 일 버튼으로 말한다.
 * EmptyState 그대로(같은 폭 · 간격 · 글자 · 동그라미)이고, 여기는 종류별 동그라미 색 · 아이콘 · 기본 문구 표만 갖는다. 버튼은 주요가 위, 보조가 아래.
 */
export function Result({ variant = 'success', title, description, icon, art, primaryAction, secondaryAction, headingLevel = 2, size = 'md', className }: ResultProps) {
  const ui = useUiText();
  const look = looks[variant];
  const fallback = defaults(ui)[variant];
  const sm = size === 'sm';
  const button = (a: ResultAction, primary: boolean) => (
    <Button variant={primary ? 'primary' : 'secondary'} size={sm ? 'sm' : 'md'} block onClick={a.onClick} href={a.href} loading={a.loading}>
      {a.label}
    </Button>
  );
  return (
    <EmptyState
      size={size}
      className={className}
      art={art}
      icon={icon ?? look.icon}
      tone={look.tone}
      headingLevel={headingLevel}
      title={title ?? fallback.title}
      description={description ?? (title === undefined ? fallback.description : undefined)}
      action={
        (primaryAction || secondaryAction) && (
          <ButtonGroup orientation="vertical">
            {primaryAction && button(primaryAction, true)}
            {secondaryAction && button(secondaryAction, false)}
          </ButtonGroup>
        )
      }
    />
  );
}
