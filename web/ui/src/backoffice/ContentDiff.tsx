'use client';
import { Fragment } from 'react';
import { cn } from '../lib/cn.ts';
import { diffLines, diffText, type DiffKind, type TextPart } from '../lib/diff.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

/** 장면의 대사 한 줄 */
export interface SceneLine {
  speaker: string;
  ja: string;
  ko: string;
}

export interface SceneVersion {
  /** 예: v3 · 검수 중 */
  label: string;
  /** 예: 11월 4일 미오 수정 */
  meta?: string;
  lines: SceneLine[];
}

/**
 * 여러 줄 글(설정 · 안내문 등)의 한 버전 — 문자열 하나가 한 줄, 빈 문자열은 빈 줄. 글 하나는 `text.split(/\r?\n/)` 로 나눠 넘긴다.
 * 수백 줄까지의 글을 비교하는 데 맞춰져 있다.
 */
export interface TextVersion {
  label: string;
  meta?: string;
  lines: string[];
}

/** before · after 는 둘 다 장면이거나 둘 다 여러 줄 글이다 — 섞으면 모든 줄이 바뀐 줄이 되므로 타입에서 막는다 */
export type ContentDiffProps = ({ before: SceneVersion; after: SceneVersion } | { before: TextVersion; after: TextVersion }) & { className?: string };

type Line = SceneLine | string;

const same = (a: Line, b: Line) =>
  typeof a === 'string' || typeof b === 'string' ? a === b : a.speaker === b.speaker && a.ja === b.ja && a.ko === b.ko;

const tint: Record<DiffKind, { before: string; after: string }> = {
  same: { before: '', after: '' },
  changed: { before: 'bg-danger-soft', after: 'bg-success-soft' },
  removed: { before: 'bg-danger-soft', after: 'bg-surface-2' },
  added: { before: 'bg-surface-2', after: 'bg-success-soft' },
};

function Parts({ parts, side }: { parts: TextPart[]; side: 'before' | 'after' }) {
  return parts.map((p, i) =>
    p.changed ? (
      <mark key={i} className={cn('px-px', side === 'before' ? 'bg-danger/20 text-danger line-through decoration-1' : 'bg-success/20 text-success')}>
        {p.text}
      </mark>
    ) : (
      <Fragment key={i}>{p.text}</Fragment>
    ),
  );
}

function Cell({ line, other, kind, side, no }: { line?: Line; other?: Line; kind: DiffKind; side: 'before' | 'after'; no?: number }) {
  const t = useUiText();
  const sign = kind === 'same' || line === undefined ? '' : side === 'before' ? '−' : '+';
  const pair = (mine: string, theirs: string) => <Parts parts={diffText(mine, theirs)[0]} side={side} />;
  return (
    <div className="grid min-w-0 grid-cols-[2rem_minmax(0,1fr)] gap-x-1 py-2 pr-3">
      <span aria-hidden className="pt-0.5 text-right text-caption text-text-subtle tabular-nums">
        {line !== undefined ? (
          <>
            <span className={cn(kind === 'same' ? 'opacity-0' : side === 'before' ? 'text-danger' : 'text-success')}>{sign}</span>
            {no}
          </>
        ) : null}
      </span>
      {typeof line === 'string' ? (
        // 빈 줄도 한 줄 높이를 갖도록 폭 없는 공백을 둔다
        <p className="min-w-0 text-body break-words whitespace-pre-wrap">
          {kind === 'changed' && typeof other === 'string' ? pair(line, other) : line}
          {line === '' && '\u200b'}
        </p>
      ) : line ? (
        <div className="min-w-0">
          <p className="text-caption font-semibold text-text-muted">
            {kind === 'changed' && typeof other === 'object' && other.speaker !== line.speaker ? <Parts parts={[{ text: line.speaker, changed: true }]} side={side} /> : line.speaker}
          </p>
          <p lang="ja" className="jp text-body break-words">
            {kind === 'changed' && typeof other === 'object' ? pair(line.ja, other.ja) : line.ja}
          </p>
          <p className="text-caption break-words text-text-muted">{kind === 'changed' && typeof other === 'object' ? pair(line.ko, other.ko) : line.ko}</p>
        </div>
      ) : (
        <span className="sr-only">{side === 'before' ? t.diffEmpty : t.diffRemovedRow}</span>
      )}
    </div>
  );
}

/**
 * 장면 두 버전 나란히 비교 — 같은 줄은 같은 높이로 맞춰 놓고, 바뀐 줄은 양쪽을 칠하고 바뀐 글자만 진하게 표시한다.
 * lines 에 문자열을 주면 인물 · 일본어 · 한국어 칸 없이 여러 줄 글을 같은 방식으로 비교한다.
 * 줄 맞춤은 LCS, 글자 표시는 앞뒤 공통 부분을 뗀 가운데 범위다. 색만이 아니라 −/+ 기호와 취소선도 함께 쓴다.
 */
export function ContentDiff({ before, after, className }: ContentDiffProps) {
  const t = useUiText();
  // hako-debt: 줄 맞춤이 O(n·m) — 수천 줄 글을 비교하게 되면 Myers diff 나 줄 수 상한으로
  const rows = diffLines<Line>(before.lines, after.lines, same);
  const count = (k: DiffKind) => rows.filter((r) => r.kind === k).length;
  let nb = 0;
  let na = 0;
  return (
    <div className={cn('min-w-0 overflow-hidden rounded-md bg-surface shadow-[inset_0_0_0_1px_var(--color-border)]', className)}>
      <p className="flex flex-wrap gap-x-3 gap-y-1 px-3 py-2 text-caption text-text-muted shadow-[inset_0_-1px_0_var(--color-border)]">
        <span>
          {`${t.diffChanged} `}
          <b className="text-text tabular-nums">{count('changed')}</b>
        </span>
        <span>
          {`${t.diffAdded} `}
          <b className="text-success tabular-nums">{count('added')}</b>
        </span>
        <span>
          {`${t.diffRemoved} `}
          <b className="text-danger tabular-nums">{count('removed')}</b>
        </span>
      </p>
      <div role="table" aria-label={fill(t.diffCompare, { before: before.label, after: after.label })} className="grid grid-cols-2">
        <div role="row" className="contents">
          {[before, after].map((v, i) => (
            <div role="columnheader" key={i} className={cn('flex min-w-0 items-baseline gap-2 bg-bg px-3 py-2 shadow-[inset_0_-1px_0_var(--color-border)]', i === 1 && 'shadow-[inset_1px_0_0_var(--color-border),inset_0_-1px_0_var(--color-border)]')}>
              <span className="truncate text-label">{v.label}</span>
              {v.meta && <span className="truncate text-caption text-text-subtle">{v.meta}</span>}
            </div>
          ))}
        </div>
        {rows.map((r, i) => {
          if (r.before !== undefined) nb++;
          if (r.after !== undefined) na++;
          const sep = i < rows.length - 1 ? 'shadow-[inset_0_-1px_0_var(--color-border)]' : '';
          return (
            <div role="row" key={i} aria-label={r.kind === 'same' ? undefined : { changed: t.diffChanged, added: t.diffAddedRow, removed: t.diffRemovedRow }[r.kind]} className="contents">
              <div role="cell" className={cn('grid min-w-0', tint[r.kind].before, sep)}>
                <Cell line={r.before} other={r.after} kind={r.kind} side="before" no={r.before !== undefined ? nb : undefined} />
              </div>
              <div role="cell" className={cn('grid min-w-0 shadow-[inset_1px_0_0_var(--color-border)]', tint[r.kind].after, sep && 'shadow-[inset_1px_0_0_var(--color-border),inset_0_-1px_0_var(--color-border)]')}>
                <Cell line={r.after} other={r.before} kind={r.kind} side="after" no={r.after !== undefined ? na : undefined} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
