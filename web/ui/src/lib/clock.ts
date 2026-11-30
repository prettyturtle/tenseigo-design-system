// 시계 글자 — Stopwatch(지난 시간) 와 Countdown(남은 시간) 이 같은 틀을 쓴다. 초를 내릴지 올릴지는 부르는 쪽이 정해서 넘긴다
import { pad2 } from './dates.ts';
import { fill, type UiText } from './uiText.ts';

export type ClockText = Pick<UiText, 'countdownClock' | 'countdownClockHours'>;

/** 65 → 01:05 · 3725 → 1:02:05 (일도 시로 센다). tenths(0–9)를 주면 01:05.4 */
export function formatClock(totalSeconds: number, text: ClockText, { tenths }: { tenths?: number } = {}): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = pad2(Math.floor(totalSeconds / 60) % 60);
  const s = tenths === undefined ? pad2(totalSeconds % 60) : `${pad2(totalSeconds % 60)}.${tenths}`;
  return h > 0 ? fill(text.countdownClockHours, { h, m, s }) : fill(text.countdownClock, { m, s });
}
