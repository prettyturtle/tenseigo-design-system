'use client';
import { Flag, Heart, MoreVertical, Trash2 } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { Button } from '../actions/Button.tsx';
import { IconButton } from '../actions/IconButton.tsx';
import { cn } from '../lib/cn.ts';
import { formatNumber } from '../lib/format.ts';
import { fill } from '../lib/uiText.ts';
import { Menu } from '../overlays/Menu.tsx';
import { useUiLocaleTag, useUiText } from '../theme/UiTextProvider.tsx';
import { Avatar } from './Avatar.tsx';
import { RelativeTime } from './RelativeTime.tsx';
import { Truncate } from './Truncate.tsx';

export interface CommentData {
  id: string;
  author: { name: string; avatar?: string };
  /** 쓴 때 (ISO) */
  date: string;
  body: string;
  likes?: number;
  /** 내가 좋아요를 눌렀나 */
  liked?: boolean;
  /** 내가 쓴 댓글 — 메뉴가 「신고」 대신 「삭제」 */
  mine?: boolean;
  /** 지운 댓글 — 작성자 · 본문 · 동작 없이 자리글만. 답글은 그대로 */
  deleted?: boolean;
  /** 답글 (한 단계만 — 답글의 답글은 없다) */
  replies?: CommentData[];
  /** 전체 답글 수 — replies 보다 많으면 「답글 n개 더 보기」 */
  replyCount?: number;
}

export interface CommentThreadProps {
  comments: CommentData[];
  /** 서버가 아는 지금 시각 (ISO) — 첫 그림부터 「3분 전」 (RelativeTime) */
  serverNow?: string;
  /** 날짜 경계 시간대 (기본 Asia/Seoul) */
  timeZone?: string;
  /** 주면 좋아요 버튼 */
  onLike?: (id: string, liked: boolean) => void;
  /** 주면 맨 위 댓글에 「답글」 버튼 */
  onReply?: (id: string) => void;
  /** 주면 남은 답글이 있을 때 「답글 n개 더 보기」 */
  onMoreReplies?: (id: string) => void;
  /** 주면 남의 댓글 메뉴에 「신고」 */
  onReport?: (id: string) => void;
  /** 주면 내 댓글 메뉴에 「삭제」 — 확인 창은 부르는 쪽이 띄운다 */
  onDelete?: (id: string) => void;
  /** 답글을 쓰는 중인 댓글 id — 그 댓글의 답글 아래에 replyComposer 를 둔다 */
  replyTo?: string;
  replyComposer?: ReactNode;
  /** 맨 아래 새 댓글 입력 자리 — 보통 ChatComposer */
  composer?: ReactNode;
  /** 목록의 읽어 주는 이름 (기본 「댓글」) */
  label?: string;
  className?: string;
}

/** 답글 목록은 얼굴 칸만큼 들여 본문 시작에 맞춘다 */
const indent = 'ml-[calc(var(--avatar-size-md)+var(--spacing)*3)]';

function CommentItem({ c, reply, p }: { c: CommentData; reply: boolean; p: CommentThreadProps }) {
  const t = useUiText();
  const tag = useUiLocaleTag();
  const countId = useId();
  if (c.deleted) return <p className="py-1 text-body text-text-subtle">{t.commentDeleted}</p>;
  const menu = c.mine ? (p.onDelete && { value: 'delete', label: t.commentDelete, icon: Trash2, danger: true }) : p.onReport && { value: 'report', label: t.commentReport, icon: Flag };
  const likes = c.likes ?? 0;
  return (
    <article className="flex min-w-0 items-start gap-3">
      <Avatar name={c.author.name} src={c.author.avatar} size={reply ? 'sm' : 'md'} tone="neutral" decorative />
      <div className="min-w-0 flex-1">
        <div className="flex min-h-(--icon-button-size-sm) min-w-0 items-center gap-2">
          <span className="min-w-0 truncate text-label font-semibold text-text">{c.author.name}</span>
          <RelativeTime date={c.date} serverNow={p.serverNow} timeZone={p.timeZone} className="shrink-0 text-caption text-text-subtle" />
          {menu && (
            <span className="ml-auto shrink-0">
              <Menu
                label={t.commentMenu}
                items={[menu]}
                onSelect={(v) => (v === 'delete' ? p.onDelete?.(c.id) : p.onReport?.(c.id))}
                trigger={(tp) => <IconButton {...tp} label={t.commentMenu} icon={MoreVertical} size="sm" variant="ghost" />}
              />
            </span>
          )}
        </div>
        <Truncate lines={3} className="text-body whitespace-pre-wrap text-text">
          {c.body}
        </Truncate>
        {(p.onLike || likes > 0 || (p.onReply && !reply)) && (
          <div className="mt-1 -ml-2 flex items-center gap-1">
            {p.onLike && <IconButton label={t.commentLike} icon={Heart} size="sm" variant="ghost" pressed={!!c.liked} fillWhenPressed pop onPressedChange={(v) => p.onLike?.(c.id, v)} aria-describedby={likes > 0 ? countId : undefined} />}
            {likes > 0 && <span id={countId} className="pr-2 text-caption text-text-muted tabular-nums">{formatNumber(likes, { locale: tag, notation: 'compact' })}</span>}
            {p.onReply && !reply && (
              <Button size="sm" variant="ghost" onClick={() => p.onReply?.(c.id)}>
                {t.commentReply}
              </Button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

/**
 * 댓글 목록 — 작성자 줄(Avatar · 이름 · RelativeTime · 메뉴) · 본문(Truncate 3줄) · 좋아요 · 「답글」. 답글은 한 단계만 들여 쌓고,
 * 남은 답글은 「답글 n개 더 보기」로 불러온다. 지운 댓글은 자리글만 남기고 답글은 그대로 둔다. 입력칸은 부품에 들어 있지 않다(composer · replyComposer).
 */
export function CommentThread(props: CommentThreadProps) {
  const { comments, replyTo, replyComposer, composer, label, onMoreReplies, className } = props;
  const t = useUiText();
  return (
    <div className={cn('flex min-w-0 flex-col gap-6', className)}>
      <ul aria-label={label ?? t.commentList} className="flex min-w-0 flex-col gap-6">
        {comments.map((c) => {
          const replies = c.replies ?? [];
          const more = Math.max(0, (c.replyCount ?? replies.length) - replies.length);
          const open = replyTo === c.id;
          return (
            <li key={c.id} className="min-w-0">
              <CommentItem c={c} reply={false} p={props} />
              {(replies.length > 0 || (more > 0 && onMoreReplies) || open) && (
                <div className={cn('mt-3 flex min-w-0 flex-col gap-3', indent)}>
                  {replies.length > 0 && (
                    <ul aria-label={c.deleted ? t.commentDeleted : fill(t.commentRepliesOf, { name: c.author.name })} className="flex min-w-0 flex-col gap-4">
                      {replies.map((r) => (
                        <li key={r.id} className="min-w-0">
                          <CommentItem c={r} reply p={props} />
                        </li>
                      ))}
                    </ul>
                  )}
                  {more > 0 && onMoreReplies && (
                    <Button size="sm" variant="ghost" className="self-start" onClick={() => onMoreReplies(c.id)}>
                      {fill(t.commentMoreReplies, { n: more })}
                    </Button>
                  )}
                  {open && replyComposer}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {composer}
    </div>
  );
}
