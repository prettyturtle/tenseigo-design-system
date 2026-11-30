'use client';
import { useEffect, useState } from 'react';
import { cn } from '../lib/cn.ts';
import { absoluteDate, absoluteDateTime, relativeLabel } from '../lib/relativeTime.ts';
import { useHydrated } from '../lib/useHydrated.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface RelativeTimeProps {
  /** ISO 날짜·시각 (또는 Date) */
  date: string | Date;
  /** 서버가 아는 지금 시각 (ISO). 주면 첫 그림부터 「3분 전」, 없으면 첫 그림은 날짜이고 하이드레이션 뒤 상대 시간으로 바뀐다 */
  serverNow?: string;
  /** 날짜 경계·시각의 시간대 (기본 Asia/Seoul — 서버와 브라우저가 같은 글자를 그리도록 기기 시간대를 쓰지 않는다) */
  timeZone?: string;
  className?: string;
}

const MINUTE = 60_000;

/**
 * 「3분 전 · 어제 · 11월 3일」. <time dateTime> 으로 그리고, 마우스를 올리면 정확한 날짜·시각이 보인다.
 * 화면에 떠 있는 동안 1분마다 다시 센다.
 */
export function RelativeTime({ date, serverNow, timeZone = 'Asia/Seoul', className }: RelativeTimeProps) {
  const t = useUiText();
  const hydrated = useHydrated();
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((n) => n + 1), MINUTE);
    return () => clearInterval(id);
  }, []);

  const at = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(at.getTime())) return null;
  const now = hydrated ? new Date() : serverNow ? new Date(serverNow) : null;
  const text = now && !Number.isNaN(now.getTime()) ? relativeLabel(at, now, timeZone, t) : absoluteDate(at, timeZone, t);
  return (
    <time dateTime={at.toISOString()} title={absoluteDateTime(at, timeZone, t)} className={cn('tabular-nums', className)}>
      {text}
    </time>
  );
}
