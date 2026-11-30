// Countdown — 남은 시간. 서버 그림은 serverNow 로만 정하고(없으면 자리 글자), 브라우저에서 째깍이기 시작한다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Countdown, formatCountdown, nextTickDelay, remainingParts, toEpoch } from '../src/data-display/Countdown.tsx';
import { UI_TEXT } from '../src/lib/uiText.ts';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const S = 1000;
const M = 60 * S;
const H = 60 * M;
const D = 24 * H;

describe('remainingParts — 초는 올림 (0 은 끝났을 때만)', () => {
  it('0 과 음수는 모두 0', () => {
    expect(remainingParts(0)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0, totalSeconds: 0 });
    expect(remainingParts(-5 * S).totalSeconds).toBe(0);
  });
  it('1ms 남으면 1초', () => expect(remainingParts(1).seconds).toBe(1));
  it('59.001초 남으면 1분 0초', () => expect(remainingParts(59 * S + 1)).toMatchObject({ minutes: 1, seconds: 0 }));
  it('일 · 시 · 분 · 초로 나눈다', () => expect(remainingParts(D + H + M + S)).toEqual({ days: 1, hours: 1, minutes: 1, seconds: 1, totalSeconds: 90061 }));
});

describe('formatCountdown', () => {
  const ko = UI_TEXT.ko;
  it('clock — 분:초, 한 시간 넘으면 시:분:초 (일은 시로 센다)', () => {
    expect(formatCountdown(65 * S, 'clock', ko)).toBe('01:05');
    expect(formatCountdown(0, 'clock', ko)).toBe('00:00');
    expect(formatCountdown(H + 2 * M + 5 * S, 'clock', ko)).toBe('1:02:05');
    expect(formatCountdown(D + H + M + S, 'clock', ko)).toBe('25:01:01');
  });
  it('long — 큰 단위 둘', () => {
    expect(formatCountdown(D + H + M + S, 'long', ko)).toBe('1일 1시간');
    expect(formatCountdown(H + 2 * M + 5 * S, 'long', ko)).toBe('1시간 2분');
    expect(formatCountdown(65 * S, 'long', ko)).toBe('1분 5초');
    expect(formatCountdown(5 * S, 'long', ko)).toBe('5초');
  });
  it('일본어 사전', () => {
    expect(formatCountdown(D + H, 'long', UI_TEXT.ja)).toBe('1日1時間');
    expect(formatCountdown(65 * S, 'long', UI_TEXT.ja)).toBe('1分5秒');
  });
});

describe('nextTickDelay — 표시가 바뀌는 다음 초 경계까지', () => {
  it('1.5초 남으면 0.5초 뒤', () => expect(nextTickDelay(1500)).toBe(500));
  it('딱 맞으면 1초 뒤', () => expect(nextTickDelay(3000)).toBe(1000));
  it('1초 안쪽이면 끝날 때', () => expect(nextTickDelay(999)).toBe(999));
  it('끝났으면 0 (더 째깍이지 않는다)', () => expect(nextTickDelay(0)).toBe(0));
});

describe('toEpoch', () => {
  it('ISO 글자와 epoch ms', () => {
    expect(toEpoch('2026-11-27T00:00:00Z')).toBe(Date.UTC(2026, 10, 27));
    expect(toEpoch(1_700_000_000_000)).toBe(1_700_000_000_000);
  });
  it('읽을 수 없으면 NaN', () => expect(toEpoch('내일')).toBeNaN());
});

describe('Countdown 서버 그림', () => {
  const target = '2026-11-27T00:05:00Z';
  it('serverNow 가 있으면 그 시각 기준 글자', () => {
    const out = renderToStaticMarkup(h(Countdown, { target, serverNow: '2026-11-27T00:00:01Z' }));
    expect(out).toContain('role="timer"');
    expect(out).toContain('>04:59<');
  });
  it('serverNow 가 없으면 자리 글자 (기기 시각을 쓰지 않는다)', () => {
    expect(renderToStaticMarkup(h(Countdown, { target }))).toContain('>--:--<');
  });
  it('일본어 화면', () => {
    const out = renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: h(Countdown, { target, serverNow: '2026-11-26T00:00:00Z', format: 'long' }) }));
    expect(out).toContain('>1日0時間<');
  });
});
