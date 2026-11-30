'use client';
import { Eye, GitCompare, RotateCcw, X } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { Button } from '../actions/Button.tsx';
import { ListItem } from '../data-display/List.tsx';
import { RelativeTime } from '../data-display/RelativeTime.tsx';
import { Tag } from '../data-display/Tag.tsx';
import { cn } from '../lib/cn.ts';
import { fill } from '../lib/uiText.ts';
import { Dialog } from '../overlays/Dialog.tsx';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { ContentDiff, type SceneLine } from './ContentDiff.tsx';
import { StatusBadge, type ContentStatus } from './StatusBadge.tsx';

export interface VersionEntry {
  id: string;
  /** 버전 번호 — 「v3」 으로 보인다 */
  version: number;
  status?: ContentStatus;
  /** 상태 이름 대신 쓸 글자 (예: 배포 중) */
  statusLabel?: string;
  /** 누가 (사람 이름 · 「에이전트 · 키 이름」) */
  author?: string;
  /** ISO 날짜·시각 */
  at: string;
  /** 한 줄 메모 */
  note?: string;
  /** 비교에 쓸 본문 — 이 버전과 현재 버전 모두에 있어야 「비교하기」가 생긴다 */
  lines?: SceneLine[];
}

export interface VersionHistoryProps {
  /** 새것부터 */
  versions: VersionEntry[];
  /** 현재 버전 id — 「현재 버전」 표시가 붙고, 비교의 기준이 되고, 되돌리기가 없다 */
  currentId?: string;
  /** 주면 줄마다 「미리보기」 (보여 주는 일은 부르는 쪽이) */
  onPreview?: (version: VersionEntry) => void;
  /** 미리보는 중인 버전 id — 그 줄을 강조한다 */
  previewId?: string;
  /** 「미리보기」 버튼 글 (예: 옆 칸에 비교를 띄우는 화면은 「비교하기」) */
  previewLabel?: string;
  /** 주면 줄마다 되돌리기 → 확인 창. Promise 를 돌려주면 끝날 때까지 확인 버튼에 로딩 */
  onRestore?: (version: VersionEntry) => void | Promise<unknown>;
  /** 되돌리기 버튼 글 (기본: 이 버전으로 되돌리기 — 장면은 「이 버전으로 초안 만들기」, 용어집 3장) */
  restoreLabel?: string;
  /** 줄마다 되돌리기를 보일지 (기본: 현재 버전만 뺀다). 현재 버전은 이 값과 상관없이 늘 뺀다 */
  canRestore?: (version: VersionEntry) => boolean;
  /** 확인 창의 확인 버튼 글 (기본: 되돌리기 — 장면은 「초안 만들기」) */
  restoreConfirmLabel?: string;
  /** 확인 창 본문 — 되돌리면 무엇이 되는지 한 문장 */
  restoreDescription?: (version: VersionEntry) => ReactNode;
  /** 확인 창 제목 (기본: v3 버전으로 되돌릴까요?) */
  restoreTitle?: (version: VersionEntry) => string;
  /** RelativeTime 의 serverNow · timeZone */
  serverNow?: string;
  timeZone?: string;
  /** 목록의 읽어 주는 이름 (기본: 버전 목록) */
  label?: string;
  className?: string;
}

/**
 * 버전 목록 — 줄마다 v3 · 상태 · 누가 · 언제 · 메모, 현재 버전 표시. 미리보기 · 현재 버전과 비교(ContentDiff) · 되돌리기(확인 창).
 * 날짜별 활동 타임라인은 AuditLog 이고, 이 부품은 버전 하나가 한 줄인 목록이다.
 */
export function VersionHistory({
  versions,
  currentId,
  onPreview,
  previewId,
  previewLabel,
  onRestore,
  restoreLabel,
  canRestore,
  restoreConfirmLabel,
  restoreDescription,
  restoreTitle,
  serverNow,
  timeZone,
  label,
  className,
}: VersionHistoryProps) {
  const t = useUiText();
  const id = useId();
  const [comparing, setComparing] = useState<string | null>(null);
  // 창이 닫히는 움직임 동안에도 제목이 남도록 고른 버전과 열림을 따로 둔다
  const [target, setTarget] = useState<VersionEntry | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const current = versions.find((v) => v.id === currentId);
  const compared = versions.find((v) => v.id === comparing);
  const vno = (v: VersionEntry) => fill(t.versionNo, { n: v.version });

  const restore = async (v: VersionEntry) => {
    if (!onRestore) return;
    setRestoring(true);
    try {
      await onRestore(v);
    } finally {
      // 실패 알림은 부르는 쪽(onRestore)이 한다 — 창은 닫고 목록으로 돌아간다
      setRestoring(false);
      setConfirmOpen(false);
    }
  };

  return (
    <div className={cn('flex min-w-0 flex-col gap-3', className)}>
      <ol aria-label={label ?? t.versionsLabel} className="min-w-0 overflow-hidden rounded-md bg-surface shadow-[inset_0_0_0_1px_var(--color-border)]">
        {versions.map((v) => {
          const isCurrent = v.id === currentId;
          const canCompare = !isCurrent && !!v.lines && !!current?.lines;
          const restorable = !!onRestore && !isCurrent && (canRestore?.(v) ?? true);
          const hasActions = !!onPreview || canCompare || restorable;
          return (
            <ListItem
              key={v.id}
              aria-current={isCurrent || undefined}
              selected={v.id === previewId || v.id === comparing}
              title={
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-label font-semibold text-text tabular-nums">{vno(v)}</span>
                  {v.status && <StatusBadge status={v.status} label={v.statusLabel} fit />}
                  {isCurrent && (
                    <Tag size="sm" tone="accent">
                      {t.versionCurrent}
                    </Tag>
                  )}
                </span>
              }
              description={
                <>
                  <span className="block text-text-subtle">
                    {v.author && <>{v.author} · </>}
                    <RelativeTime date={v.at} serverNow={serverNow} timeZone={timeZone} />
                  </span>
                  {v.note && <span className="mt-1 block text-label font-normal break-words text-text-muted">{v.note}</span>}
                </>
              }
              trailingAction={
                hasActions ? (
                  <span className="flex flex-wrap items-center gap-1">
                    {onPreview && (
                      <Button size="sm" variant={v.id === previewId ? 'secondary' : 'ghost'} leadingIcon={Eye} aria-pressed={v.id === previewId} onClick={() => onPreview(v)}>
                        {previewLabel ?? t.versionPreview}
                      </Button>
                    )}
                    {canCompare && (
                      <Button
                        size="sm"
                        variant={v.id === comparing ? 'secondary' : 'ghost'}
                        leadingIcon={GitCompare}
                        aria-expanded={v.id === comparing}
                        aria-controls={`${id}-diff`}
                        onClick={() => setComparing(v.id === comparing ? null : v.id)}
                      >
                        {t.versionCompare}
                      </Button>
                    )}
                    {restorable && (
                      <Button
                        size="sm"
                        variant="secondary"
                        leadingIcon={RotateCcw}
                        onClick={() => {
                          setTarget(v);
                          setConfirmOpen(true);
                        }}
                      >
                        {restoreLabel ?? t.versionRestore}
                      </Button>
                    )}
                  </span>
                ) : undefined
              }
            />
          );
        })}
      </ol>
      <div id={`${id}-diff`}>
        {compared?.lines && current?.lines && (
          <div className="flex flex-col gap-2">
            <div className="flex justify-end">
              <Button size="sm" variant="ghost" leadingIcon={X} onClick={() => setComparing(null)}>
                {t.versionCompareClose}
              </Button>
            </div>
            <ContentDiff before={{ label: vno(compared), meta: compared.author, lines: compared.lines }} after={{ label: `${vno(current)} · ${t.versionCurrent}`, meta: current.author, lines: current.lines }} />
          </div>
        )}
      </div>
      <Dialog
        open={confirmOpen}
        variant="confirm"
        title={target ? (restoreTitle?.(target) ?? fill(t.versionRestoreTitle, { n: target.version })) : ''}
        description={target ? restoreDescription?.(target) : undefined}
        actions={[
          { value: 'cancel', label: t.cancel, role: 'cancel', disabled: restoring },
          { value: 'confirm', label: restoreConfirmLabel ?? t.versionRestoreConfirm, role: 'confirm', loading: restoring },
        ]}
        onRequestClose={(why) => {
          if (why === 'confirm' && target) void restore(target);
          else if (!restoring) setConfirmOpen(false);
        }}
      />
    </div>
  );
}
