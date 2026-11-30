'use client';
import { Bell, Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '../actions/Button.tsx';
import { IconButton } from '../actions/IconButton.tsx';
import { RelativeTime } from '../data-display/RelativeTime.tsx';
import { Icon, type LucideIcon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { fill } from '../lib/uiText.ts';
import { Popover } from '../overlays/Popover.tsx';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { Badge } from './Badge.tsx';
import { EmptyState } from './EmptyState.tsx';
import { Indicator } from './Indicator.tsx';

export interface NotificationItem {
  id: string;
  title: string;
  body?: string;
  /** 알림이 온 때 (ISO) */
  date: string;
  read?: boolean;
  /** 왼쪽 동그라미 아이콘 (기본 종) */
  icon?: LucideIcon;
  /** 누르면 갈 주소 — 없으면 onSelect 만 부른다 */
  href?: string;
}

export interface NotificationCenterProps {
  items: NotificationItem[];
  /** 알림을 눌렀을 때 — 읽지 않은 알림이면 onMarkRead 도 같이 부른다 */
  onSelect?: (item: NotificationItem) => void;
  /** 한 개 읽음 표시. 없으면 알림마다 읽음 버튼이 없다 */
  onMarkRead?: (id: string) => void;
  /** 모두 읽음 표시. 없으면 머리의 버튼이 없다 */
  onMarkAllRead?: () => void;
  /** 목록 아래 자리 — 「더 보기」 버튼이나 불러오는 중 표시 */
  loadMore?: ReactNode;
  /** 서버가 아는 지금 시각 (ISO) — 주면 첫 그림부터 「3분 전」 */
  serverNow?: string;
  /** 날짜 경계의 시간대 (기본 Asia/Seoul) */
  timeZone?: string;
  /** 빈 목록 제목 · 설명 */
  emptyTitle?: string;
  emptyDescription?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: 'start' | 'center' | 'end';
  className?: string;
}

export const unreadCount = (items: NotificationItem[]) => items.reduce((n, i) => n + (i.read ? 0 : 1), 0);

/**
 * 종 버튼 + 읽지 않은 수 배지. 누르면 버튼 옆 패널(Popover)에 알림 목록 — 아이콘 · 제목 · 본문 · 온 때 · 읽지 않음 점.
 * 하나씩 · 모두 읽음 표시, 빈 목록 안내, 목록 아래 더 불러오기 자리가 있다.
 */
export function NotificationCenter({
  items,
  onSelect,
  onMarkRead,
  onMarkAllRead,
  loadMore,
  serverNow,
  timeZone,
  emptyTitle,
  emptyDescription,
  open,
  defaultOpen,
  onOpenChange,
  align = 'end',
  className,
}: NotificationCenterProps) {
  const t = useUiText();
  const unread = unreadCount(items);
  const select = (item: NotificationItem) => {
    if (!item.read) onMarkRead?.(item.id);
    onSelect?.(item);
  };

  return (
    <Popover
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      align={align}
      label={t.notifications}
      // 기본 패널의 안쪽 여백 · 내용 폭 대신 목록이 패널 끝까지 닿게
      className={cn('w-(--popover-max-width)! p-0!', className)}
      trigger={(p) => (
        <Indicator count={unread} label={fill(t.notificationsUnreadCount, { n: unread })}>
          <IconButton {...p} icon={Bell} label={unread > 0 ? fill(t.notificationsButton, { n: unread }) : t.notifications} />
        </Indicator>
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border py-2 ps-4 pe-2">
        <h2 className="text-label text-text">{t.notifications}</h2>
        {onMarkAllRead && (
          <Button variant="ghost" size="sm" disabled={unread === 0} onClick={onMarkAllRead}>
            {t.notificationMarkAllRead}
          </Button>
        )}
      </div>
      {items.length === 0 ? (
        <EmptyState size="sm" icon={Bell} title={emptyTitle ?? t.notificationsEmpty} description={emptyDescription ?? t.notificationsEmptyDescription} />
      ) : (
        // hako-debt: 목록 높이 상한 토큰이 없어 화면 높이의 60% 로 둠, 패널 최대 높이 토큰이 생기면 바꾼다
        <ul className="max-h-[60dvh] overflow-y-auto overscroll-contain">
          {items.map((item) => (
            <li key={item.id} className={cn('relative flex gap-3 border-b border-border px-4 py-3 last:border-b-0')}>
              <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-surface-2 text-text-muted">
                <Icon icon={item.icon ?? Bell} size="sm" />
              </span>
              <div className="min-w-0 flex-1">
                {/* 제목 버튼이 줄 전체를 덮는다 — 줄 어디를 눌러도 열리고, 읽음 버튼만 그 위에 따로 있다 */}
                {item.href ? (
                  <a href={item.href} onClick={() => select(item)} className="text-label text-text outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:outline-solid focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus">
                    {item.title}
                  </a>
                ) : (
                  <button type="button" onClick={() => select(item)} className="cursor-pointer text-left text-label text-text outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:outline-solid focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus">
                    {item.title}
                  </button>
                )}
                {item.body && <p className="mt-1 line-clamp-2 text-caption text-text-muted">{item.body}</p>}
                <RelativeTime date={item.date} serverNow={serverNow} timeZone={timeZone} className="mt-1 block text-caption text-text-subtle" />
              </div>
              {/* 폭을 늘 잡아 둔다 — 읽음으로 바뀌어 점·버튼이 빠져도 글이 다시 흐르지 않아 줄 높이가 그대로다 */}
              <div className="flex w-(--icon-button-size-sm) shrink-0 flex-col items-center gap-2">
                {!item.read && <Badge dot label={t.notificationUnread} className="mt-2" />}
                {!item.read && onMarkRead && (
                  <IconButton icon={Check} size="sm" label={fill(t.notificationMarkRead, { title: item.title })} onClick={() => onMarkRead(item.id)} className="relative z-1" />
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      {loadMore && <div className="flex justify-center border-t border-border p-2">{loadMore}</div>}
    </Popover>
  );
}
