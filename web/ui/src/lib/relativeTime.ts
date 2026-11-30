// 날짜·상대 시간 글자 — 순수 함수. 지금 시각 · 시간대 · 사전을 받기만 하고 기기 시각·시간대를 읽지 않는다 (AuditLog · RelativeTime 이 같이 쓴다)
import { addDays, zoned } from './dates.ts';
import { fill, UI_TEXT, type UiText } from './uiText.ts';

export { zoned };

/** 오늘 · 어제 · 11월 3일 (화). now 가 없으면 늘 날짜로. 글자는 t(기본 한국어 사전)의 틀로 */
export function dayLabel(at: Date, now: Date | null, timeZone = 'Asia/Seoul', t: UiText = UI_TEXT.ko): string {
  const a = zoned(at, timeZone);
  if (now) {
    const today = zoned(now, timeZone).key;
    if (a.key === today) return t.today;
    if (a.key === addDays(today, -1)) return t.yesterday;
  }
  return fill(t.monthDayWeek, { m: a.month, d: a.day, w: t.weekdays[a.week] ?? '' });
}

/** 오늘 · 어제 · 11월 3일 (화) — 해가 다르면 2025년 11월 3일 (화). now 가 없으면 연도를 알 수 없어 dayLabel 과 같다 */
export function dayLabelWithYear(at: Date, now: Date | null, timeZone = 'Asia/Seoul', t: UiText = UI_TEXT.ko): string {
  if (now && zoned(at, timeZone).year !== zoned(now, timeZone).year) {
    const a = zoned(at, timeZone);
    return fill(t.dateYmdWeek, { y: a.year, m: a.month, d: a.day, w: t.weekdays[a.week] ?? '' });
  }
  return dayLabel(at, now, timeZone, t);
}

/** 오늘 14:32 · 어제 18:20 · 11월 3일 09:10 — 해가 다르면 2025년 11월 3일 09:10 */
export function clockLabel(at: Date, now: Date, timeZone = 'Asia/Seoul', t: UiText = UI_TEXT.ko): string {
  const a = zoned(at, timeZone);
  const n = zoned(now, timeZone);
  if (a.key === n.key) return `${t.today} ${a.time}`;
  if (a.key === addDays(n.key, -1)) return `${t.yesterday} ${a.time}`;
  if (a.year === n.year) return fill(t.monthDayTime, { m: a.month, d: a.day, time: a.time });
  return fill(t.dateYmdTime, { y: a.year, m: a.month, d: a.day, time: a.time });
}

/** 방금 · 12분 전 · 3시간 전 · 2일 전 */
export function relativeTime(at: Date, now: Date, t: UiText = UI_TEXT.ko): string {
  const s = Math.round((now.getTime() - at.getTime()) / 1000);
  if (s < 60) return t.justNow;
  if (s < 3600) return fill(t.minutesAgo, { n: Math.floor(s / 60) });
  if (s < 86400) return fill(t.hoursAgo, { n: Math.floor(s / 3600) });
  return fill(t.daysAgo, { n: Math.floor(s / 86400) });
}

/** 2026년 11월 3일 — 지금 시각 없이도 정해지는 날짜 (서버 첫 그림용) */
export function absoluteDate(at: Date, timeZone = 'Asia/Seoul', t: UiText = UI_TEXT.ko): string {
  const a = zoned(at, timeZone);
  return fill(t.dateYmd, { y: a.year, m: a.month, d: a.day });
}

/** 2026년 11월 3일 14:05 — 마우스를 올리면 보이는 정확한 시각 */
export function absoluteDateTime(at: Date, timeZone = 'Asia/Seoul', t: UiText = UI_TEXT.ko): string {
  const a = zoned(at, timeZone);
  return fill(t.dateYmdTime, { y: a.year, m: a.month, d: a.day, time: a.time });
}

/**
 * 방금 · 12분 전 · (같은 날) 3시간 전 · 어제 · 11월 3일 · (다른 해) 2025년 11월 3일.
 * 1분 넘게 앞선 시각은 시계 어긋남이 아니라 정말 미래이므로 날짜로 쓴다.
 */
export function relativeLabel(at: Date, now: Date, timeZone = 'Asia/Seoul', t: UiText = UI_TEXT.ko): string {
  const s = Math.round((now.getTime() - at.getTime()) / 1000);
  const a = zoned(at, timeZone);
  const n = zoned(now, timeZone);
  if (s >= -60 && s < 3600) return relativeTime(at, now, t);
  if (s >= 0 && a.key === n.key) return relativeTime(at, now, t);
  if (a.key === addDays(n.key, -1)) return t.yesterday;
  if (a.year === n.year) return fill(t.monthDay, { m: a.month, d: a.day });
  return fill(t.dateYmd, { y: a.year, m: a.month, d: a.day });
}
