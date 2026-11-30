'use client';
import { Bot, Check, ChevronDown, ChevronUp, CircleCheck, RotateCcw, Sparkles } from 'lucide-react';
import { useId, useState } from 'react';
import { Button } from '../actions/Button.tsx';
import { Avatar, type AvatarSize } from '../data-display/Avatar.tsx';
import { RelativeTime } from '../data-display/RelativeTime.tsx';
import { Tag } from '../data-display/Tag.tsx';
import { Icon } from '../icons/Icon.tsx';
import { TextField } from '../inputs/TextField.tsx';
import { cn } from '../lib/cn.ts';
import { fill, type UiText } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { ContentDiff } from './ContentDiff.tsx';

/** person = 사람 · agent = 에이전트(MCP 키) · system = 자동 작업 */
export type ReviewAuthorKind = 'person' | 'agent' | 'system';

export interface ReviewAuthor {
  name: string;
  kind?: ReviewAuthorKind;
  /** 사람 얼굴 그림 주소 */
  src?: string;
}

export interface ReviewSuggestion {
  /** 지금 본문의 일본어 문장 */
  current: string;
  /** 제안한 일본어 문장 */
  proposed: string;
  /** 비교 칸에 함께 보일 말하는 사람 */
  speaker?: string;
}

export interface ReviewComment {
  id: string;
  author: ReviewAuthor;
  /** ISO 날짜·시각 */
  at: string;
  body?: string;
  /** 수정 제안 — 지금 문장과 나란히 비교해 보인다 */
  suggestion?: ReviewSuggestion;
  /** 제안을 받아들였거나 거절했으면 그 결과 (버튼 대신 표시) */
  resolution?: 'accepted' | 'rejected';
}

export interface ReviewThreadProps {
  /** 의견이 붙은 칸 이름 (예: 대사 3 · 여자 주인공일 때). 묶음의 읽어 주는 이름에도 쓴다 */
  location?: string;
  /** 오래된 것부터 — 첫 의견 뒤는 답글 */
  comments: ReviewComment[];
  /** 해결한 묶음 — 한 줄로 접힌다 */
  resolved?: boolean;
  /** 해결한 묶음을 펼쳤는지 — 주면 제어, 없으면 안에서 기억 */
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  onAccept?: (comment: ReviewComment) => void;
  onReject?: (comment: ReviewComment) => void;
  onResolve?: () => void;
  onReopen?: () => void;
  /** 주면 「답글 추가」가 생긴다. Promise 를 돌려주면 끝날 때까지 보내기에 로딩, 실패하면 쓴 글을 남긴다 */
  onReply?: (body: string) => void | Promise<unknown>;
  /** 받아들이기를 누를 수 있는가 (기본 true) */
  canAccept?: boolean;
  /** 받아들일 수 없는 이유 — 버튼 옆에 한 줄 (예: 편집 중일 때 받아들일 수 있어요) */
  acceptHint?: string;
  /** 받아들이기 · 거절이 진행 중인 의견 id — 그 버튼에 로딩, 나머지는 막는다 */
  busy?: string | null;
  /** RelativeTime 의 serverNow · timeZone */
  serverNow?: string;
  timeZone?: string;
  className?: string;
}

/** 보이는 이름 — 에이전트는 「에이전트 · 이름」 (용어집 변경 기록) */
export function authorName(a: ReviewAuthor, t: UiText): string {
  return a.kind === 'agent' ? fill(t.reviewAgent, { name: a.name }) : a.name;
}

export interface ActorChipProps {
  author: ReviewAuthor;
  size?: AvatarSize;
  /** false 면 얼굴만 — 옆에 이름을 따로 쓸 때 (기본 true) */
  showName?: boolean;
  className?: string;
}

/** 누가 — 사람은 얼굴(없으면 머리글자), 에이전트는 로봇, 자동 작업은 반짝이. 이름은 사전을 따른다(에이전트 · 이름) */
export function ActorChip({ author, size = 'sm', showName = true, className }: ActorChipProps) {
  const t = useUiText();
  const name = authorName(author, t);
  const glyph = author.kind === 'agent' ? Bot : author.kind === 'system' ? Sparkles : null;
  const face = (
    <Avatar
      name={name}
      src={glyph ? undefined : author.src}
      size={size}
      decorative
      tone={author.kind === 'agent' ? 'accent' : 'neutral'}
      image={glyph ? <Icon icon={glyph} size="sm" /> : undefined}
      className={showName ? undefined : className}
    />
  );
  if (!showName) return face;
  return (
    <span className={cn('inline-flex min-w-0 items-center gap-2 text-label font-normal', className)} title={name}>
      {face}
      <span className="truncate">{name}</span>
    </span>
  );
}

/**
 * 칸(대사 · 문제)에 붙은 의견 묶음 — 누가(사람 · 에이전트 · 자동 작업) · 언제 · 의견, 수정 제안이면 지금 문장과 나란히 비교(ContentDiff).
 * 제안은 받아들이기 · 거절, 묶음은 해결 · 답글. 해결한 묶음은 한 줄로 접혀 있다가 펼칠 수 있다.
 */
export function ReviewThread({
  location,
  comments,
  resolved = false,
  expanded,
  onExpandedChange,
  onAccept,
  onReject,
  onResolve,
  onReopen,
  onReply,
  canAccept = true,
  acceptHint,
  busy,
  serverNow,
  timeZone,
  className,
}: ReviewThreadProps) {
  const t = useUiText();
  const id = useId();
  const [peek, setPeek] = useState(false);
  const [writing, setWriting] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const shown = expanded ?? peek;
  const open = !resolved || shown;
  const first = comments[0];
  const toggle = () => {
    setPeek(!shown);
    onExpandedChange?.(!shown);
  };
  const send = async () => {
    const body = draft.trim();
    if (!body || !onReply) return;
    setSending(true);
    try {
      await onReply(body);
      setDraft('');
      setWriting(false);
    } catch {
      // 실패 알림은 부르는 쪽(onReply)이 한다 — 쓴 글은 남겨 다시 보낼 수 있게
    } finally {
      setSending(false);
    }
  };

  return (
    <article aria-label={location ? fill(t.reviewThreadOf, { location }) : t.reviewThread} className={cn('min-w-0 rounded-md bg-surface shadow-[inset_0_0_0_1px_var(--color-border)]', className)}>
      {(location || resolved || onResolve) && (
        <div className="flex min-h-11 flex-wrap items-center gap-2 py-1 pr-2 pl-4 shadow-[inset_0_-1px_0_var(--color-border)]">
          {location && <span className="min-w-0 text-caption font-semibold break-words text-text-subtle">{location}</span>}
          {resolved && (
            <Tag size="sm" tone="success" icon={CircleCheck}>
              {t.reviewResolved}
            </Tag>
          )}
          <span className="ml-auto flex items-center gap-1">
            {resolved && open && onReopen && (
              <Button size="sm" variant="ghost" leadingIcon={RotateCcw} onClick={onReopen}>
                {t.reviewReopen}
              </Button>
            )}
            {resolved && (
              <Button size="sm" variant="ghost" trailingIcon={shown ? ChevronUp : ChevronDown} aria-expanded={shown} aria-controls={`${id}-body`} onClick={toggle}>
                {shown ? t.truncateLess : t.reviewExpand}
              </Button>
            )}
            {!resolved && onResolve && (
              <Button size="sm" variant="ghost" leadingIcon={Check} onClick={onResolve}>
                {t.reviewResolve}
              </Button>
            )}
          </span>
        </div>
      )}
      {!open && first && (
        <p className="flex min-w-0 items-center gap-2 px-4 py-2 text-caption text-text-muted">
          <span className="shrink-0 font-semibold">{authorName(first.author, t)}</span>
          <span lang={first.body ? undefined : 'ja'} className="min-w-0 flex-1 truncate">
            {first.body ?? first.suggestion?.proposed}
          </span>
          {comments.length > 1 && <span className="shrink-0 tabular-nums">{fill(t.reviewReplies, { n: comments.length - 1 })}</span>}
        </p>
      )}
      <div id={`${id}-body`} hidden={!open}>
        <ol>
          {comments.map((c) => (
            <li key={c.id} className="flex gap-3 px-4 py-3 shadow-[inset_0_-1px_0_var(--color-border)] last:shadow-none">
              <ActorChip author={c.author} showName={false} />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-label font-semibold break-words text-text">{authorName(c.author, t)}</span>
                  {c.author.kind === 'system' && <Tag size="sm">{t.auto}</Tag>}
                  <RelativeTime date={c.at} serverNow={serverNow} timeZone={timeZone} className="text-caption text-text-subtle" />
                  {c.suggestion && (
                    <Tag size="sm" tone="accent">
                      {t.reviewSuggestion}
                    </Tag>
                  )}
                  {c.resolution && (
                    <Tag size="sm" tone={c.resolution === 'accepted' ? 'success' : 'neutral'}>
                      {c.resolution === 'accepted' ? t.reviewAccepted : t.reviewRejected}
                    </Tag>
                  )}
                </p>
                {c.body && <p className="mt-1 text-body break-words whitespace-pre-wrap text-text">{c.body}</p>}
                {c.suggestion && (
                  <ContentDiff
                    className="mt-2"
                    before={{ label: t.reviewCurrent, lines: [{ speaker: c.suggestion.speaker ?? '', ja: c.suggestion.current, ko: '' }] }}
                    after={{ label: t.reviewSuggestion, lines: [{ speaker: c.suggestion.speaker ?? '', ja: c.suggestion.proposed, ko: '' }] }}
                  />
                )}
                {c.suggestion && !c.resolution && (onAccept || onReject) && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {onAccept && (
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={!canAccept || (!!busy && busy !== c.id)}
                        loading={busy === c.id}
                        aria-describedby={!canAccept && acceptHint ? `${id}-${c.id}-hint` : undefined}
                        onClick={() => onAccept(c)}
                      >
                        {t.reviewAccept}
                      </Button>
                    )}
                    {onReject && (
                      <Button size="sm" variant="ghost" disabled={!!busy} onClick={() => onReject(c)}>
                        {t.reviewReject}
                      </Button>
                    )}
                    {!canAccept && acceptHint && (
                      <span id={`${id}-${c.id}-hint`} className="text-caption text-text-muted">
                        {acceptHint}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
        {!resolved && onReply && (
          <div className="px-4 pb-3">
            {writing ? (
              <div className="flex flex-col gap-2">
                <TextField
                  label={t.reviewReplyLabel}
                  hideLabel
                  variant="multiline"
                  rows={2}
                  placeholder={t.reviewReplyPlaceholder}
                  value={draft}
                  onValueChange={setDraft}
                  reserveHelp={false}
                  autoFocus
                />
                <div className="flex justify-end gap-2">
                  <Button size="sm" variant="ghost" disabled={sending} onClick={() => setWriting(false)}>
                    {t.cancel}
                  </Button>
                  <Button size="sm" loading={sending} disabled={!draft.trim()} onClick={() => void send()}>
                    {t.reviewSend}
                  </Button>
                </div>
              </div>
            ) : (
              <Button size="sm" variant="ghost" onClick={() => setWriting(true)}>
                {t.reviewReply}
              </Button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
