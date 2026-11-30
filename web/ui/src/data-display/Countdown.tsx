'use client';
import { useEffect, useRef, useState, type HTMLAttributes } from 'react';
import { cn } from '../lib/cn.ts';
import { formatClock } from '../lib/clock.ts';
import { fill, type UiText } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface RemainingParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalSeconds: number;
}

/** 남은 ms 를 일 · 시 · 분 · 초로. 초는 올림이라 「00:00」 은 정말 끝났을 때만 보인다 */
export function remainingParts(ms: number): RemainingParts {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor(totalSeconds / 3600) % 24,
    minutes: Math.floor(totalSeconds / 60) % 60,
    seconds: totalSeconds % 60,
    totalSeconds,
  };
}

export type CountdownFormat = 'clock' | 'long';

type CountdownText = Pick<UiText, 'countdownClock' | 'countdownClockHours' | 'countdownDays' | 'countdownHours' | 'countdownMinutes' | 'countdownSeconds'>;

/** clock = 분:초 (한 시간 넘으면 시:분:초, 일도 시로 센다) · long = 큰 단위 둘 (「1일 3시간」 · 「4분 5초」) */
export function formatCountdown(ms: number, format: CountdownFormat, text: CountdownText): string {
  const p = remainingParts(ms);
  if (format === 'clock') return formatClock(p.totalSeconds, text);
  if (p.days > 0) return fill(text.countdownDays, { d: p.days, h: p.hours });
  if (p.hours > 0) return fill(text.countdownHours, { h: p.hours, m: p.minutes });
  if (p.minutes > 0) return fill(text.countdownMinutes, { m: p.minutes, s: p.seconds });
  return fill(text.countdownSeconds, { s: p.seconds });
}

/** 표시가 바뀌는 다음 초 경계까지의 ms. 끝났으면 0 */
export function nextTickDelay(ms: number): number {
  if (ms <= 0) return 0;
  return ms % 1000 || 1000;
}

/** ISO 글자 · epoch ms → epoch ms. 읽을 수 없으면 NaN */
export function toEpoch(v: string | number): number {
  return typeof v === 'number' ? v : Date.parse(v);
}

export interface CountdownProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** 끝나는 때 — ISO 글자(시간대 포함) 또는 epoch ms */
  target: string | number;
  /** 서버가 그린 때의 시각. 주면 서버 그림이 그 시각 기준 남은 시간, 없으면 자리 글자(「--:--」) */
  serverNow?: string | number;
  /** clock = 04:59 (시간 제한 문제) · long = 2일 3시간 (이벤트 끝까지) */
  format?: CountdownFormat;
  /** 0 이 되는 순간 한 번 (target 이 바뀌면 다시 한 번) */
  onComplete?: () => void;
  /** 탭이 가려져 있는 동안 째깍임을 멈춘다. 돌아오면 바로 맞춘다 */
  pauseWhenHidden?: boolean;
  /** 시간 앞에 읽어 주는 말 (「남은 시간」 등). 화면에는 보이지 않는다 */
  label?: string;
}

/**
 * 남은 시간. 서버와 첫 그림은 serverNow 로만 정하고(기기 시각을 그림에 쓰지 않는다), 화면이 뜬 뒤 초 경계에 맞춰 째깍인다.
 * role="timer" 라 매초 읽어 주지 않는다 — 끝났음을 알려야 하면 onComplete 에서 알림을 띄운다.
 */
export function Countdown({ target, serverNow, format = 'clock', onComplete, pauseWhenHidden = false, label, className, ...rest }: CountdownProps) {
  const t = useUiText();
  const end = toEpoch(target);
  const [now, setNow] = useState<number | null>(null);
  const done = useRef<number | null>(null);
  const complete = useRef(onComplete);
  useEffect(() => {
    complete.current = onComplete;
  });

  useEffect(() => {
    if (!Number.isFinite(end)) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tick = () => {
      clearTimeout(timer);
      const at = Date.now();
      setNow(at);
      const left = end - at;
      if (left <= 0) {
        if (done.current !== end) {
          done.current = end;
          complete.current?.();
        }
        return;
      }
      if (pauseWhenHidden && document.visibilityState === 'hidden') return;
      timer = setTimeout(tick, nextTickDelay(left));
    };
    tick();
    const onVisible = () => {
      if (document.visibilityState === 'visible') tick();
    };
    if (pauseWhenHidden) document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [end, pauseWhenHidden]);

  const base = now ?? (serverNow === undefined ? NaN : toEpoch(serverNow));
  const shown = Number.isFinite(end) && Number.isFinite(base) ? formatCountdown(end - base, format, t) : t.countdownPlaceholder;
  return (
    <span role="timer" className={cn('tabular-nums', className)} {...rest}>
      {label && <span className="sr-only">{label} </span>}
      {shown}
    </span>
  );
}
