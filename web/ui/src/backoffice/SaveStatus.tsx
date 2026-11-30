'use client';
import { CircleAlert, CircleCheck, RefreshCw } from 'lucide-react';
import { Button } from '../actions/Button.tsx';
import { RelativeTime } from '../data-display/RelativeTime.tsx';
import { Spinner } from '../feedback/Spinner.tsx';
import { Icon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

/** idle = 아무것도 안 보임 · dirty = 저장 대기 · saving · saved · error = 저장 실패 · conflict = 그 사이 다른 곳에서 저장됨 */
export type SaveState = 'idle' | 'dirty' | 'saving' | 'saved' | 'error' | 'conflict';

export interface SaveStatusProps {
  state: SaveState;
  /** 마지막으로 저장한 때 (ISO) — 주면 「방금 저장했어요 · 3분 전 저장했어요」 */
  savedAt?: string | Date;
  /** 서버가 아는 지금 시각 — RelativeTime 의 serverNow 그대로 */
  serverNow?: string;
  /** 날짜 경계의 시간대 (기본 Asia/Seoul) */
  timeZone?: string;
  /** 주면 오류 줄에 「다시 시도」 */
  onRetry?: () => void;
  /** 주면 충돌 줄에 「새로고침」 */
  onReload?: () => void;
  /** 오류 줄의 글 (기본: 저장하지 못했어요. 다시 시도해 주세요.) */
  errorText?: string;
  className?: string;
}

/** 「{time} 저장했어요」 처럼 틀 한가운데에 부품을 끼울 때 — 자리 앞뒤 글자. 자리가 없으면 null */
export function splitSlot(template: string, key: string): [string, string] | null {
  const mark = `{${key}}`;
  const at = template.indexOf(mark);
  return at < 0 ? null : [template.slice(0, at), template.slice(at + mark.length)];
}

/**
 * 저장 상태 한 줄 — 저장 중 · 저장했어요(언제) · 저장 실패(다시 시도) · 다른 곳에서 바뀜(새로고침).
 * 읽어 주기는 숨은 상태 줄이 상태가 바뀔 때만 한다 — 「3분 전」이 1분마다 바뀌어도 다시 읽지 않는다.
 */
export function SaveStatus({ state, savedAt, serverNow, timeZone, onRetry, onReload, errorText, className }: SaveStatusProps) {
  const t = useUiText();
  const slot = savedAt ? splitSlot(t.saveSavedAt, 'time') : null;
  const announce = { idle: '', dirty: '', saving: t.saveSaving, saved: t.saveSaved, error: errorText ?? t.saveError, conflict: t.saveConflict }[state];
  const bad = state === 'error' || state === 'conflict';
  return (
    <div data-state={state} className={cn('inline-flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-caption', bad ? 'text-danger' : 'text-text-subtle', className)}>
      <span role="status" className="sr-only">
        {announce}
      </span>
      {state !== 'idle' && (
        <span aria-hidden className="inline-flex min-w-0 items-center gap-1.5">
          {state === 'saving' && <Spinner size="sm" tone="muted" decorative />}
          {state === 'saved' && <Icon icon={CircleCheck} size="sm" className="text-success" />}
          {bad && <Icon icon={CircleAlert} size="sm" />}
          <span className="min-w-0 break-words">
            {state === 'saving' && t.saveSaving}
            {state === 'dirty' && t.saveDirty}
            {state === 'saved' &&
              (slot && savedAt ? (
                <>
                  {slot[0]}
                  <RelativeTime date={savedAt} serverNow={serverNow} timeZone={timeZone} />
                  {slot[1]}
                </>
              ) : (
                t.saveSaved
              ))}
            {state === 'error' && (errorText ?? t.saveError)}
            {state === 'conflict' && t.saveConflict}
          </span>
        </span>
      )}
      {state === 'error' && onRetry && (
        <Button size="sm" variant="ghost" leadingIcon={RefreshCw} onClick={onRetry}>
          {t.saveRetry}
        </Button>
      )}
      {state === 'conflict' && onReload && (
        <Button size="sm" variant="secondary" leadingIcon={RefreshCw} onClick={onReload}>
          {t.saveReload}
        </Button>
      )}
    </div>
  );
}
