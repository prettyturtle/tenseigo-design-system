// Stopwatch — 세어 올라가는 시간. 서버 그림은 늘 00:00, 화면이 뜬 뒤에만 째깍인다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { formatStopwatch, nextStopwatchDelay, Stopwatch } from '../src/data-display/Stopwatch.tsx';
import { UI_TEXT } from '../src/lib/uiText.ts';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const ko = UI_TEXT.ko;

describe('formatStopwatch — 내림 (아직 1초가 안 됐으면 00:00)', () => {
  it('clock = 분:초', () => {
    expect(formatStopwatch(0, 'clock', ko)).toBe('00:00');
    expect(formatStopwatch(999, 'clock', ko)).toBe('00:00');
    expect(formatStopwatch(65_400, 'clock', ko)).toBe('01:05');
  });
  it('tenths = 분:초.십분의 일초', () => {
    expect(formatStopwatch(0, 'tenths', ko)).toBe('00:00.0');
    expect(formatStopwatch(999, 'tenths', ko)).toBe('00:00.9');
    expect(formatStopwatch(65_400, 'tenths', ko)).toBe('01:05.4');
  });
  it('한 시간이 넘으면 시:분:초', () => expect(formatStopwatch(3_725_000, 'clock', ko)).toBe('1:02:05'));
  it('음수는 0', () => expect(formatStopwatch(-5, 'clock', ko)).toBe('00:00'));
});

describe('nextStopwatchDelay — 표시가 바뀌는 다음 경계까지', () => {
  it('clock', () => {
    expect(nextStopwatchDelay(1500, 'clock')).toBe(500);
    expect(nextStopwatchDelay(2000, 'clock')).toBe(1000);
  });
  it('tenths', () => {
    expect(nextStopwatchDelay(1550, 'tenths')).toBe(50);
    expect(nextStopwatchDelay(1600, 'tenths')).toBe(100);
  });
});

describe('서버 그림', () => {
  it('늘 00:00 · role="timer" · 고정 폭 숫자', () => {
    const out = renderToStaticMarkup(h(Stopwatch, { running: true }));
    expect(out).toContain('role="timer"');
    expect(out).toContain('>00:00<');
    expect(out).toContain('tabular-nums');
  });
  it('조작 — 시작/일시 정지, 0 이면 초기화는 꺼짐', () => {
    expect(renderToStaticMarkup(h(Stopwatch, {}))).toContain('aria-label="시작"');
    const running = renderToStaticMarkup(h(Stopwatch, { defaultRunning: true }));
    expect(running).toContain('aria-label="일시 정지"');
    expect(running).toMatch(/disabled=""[^>]*aria-label="초기화"|aria-label="초기화"[^>]*disabled=""/);
  });
  // 글자 사이(<p className="text-title">)에 두는 부품이라 블록 요소가 끼면 하이드레이션 오류(<div> in <p>)가 난다
  it('조작 버튼까지 글 안에 둘 수 있는 요소로만 그린다', () => expect(renderToStaticMarkup(h(Stopwatch, {}))).not.toMatch(/<(div|p|ul|section)[\s>]/));
  it('tenths 는 00:00.0', () => expect(renderToStaticMarkup(h(Stopwatch, { format: 'tenths' }))).toContain('>00:00.0<'));
  it('controls=false 면 시간만', () => expect(renderToStaticMarkup(h(Stopwatch, { controls: false }))).not.toContain('<button'));
  it('label 은 화면 읽기에만', () => expect(renderToStaticMarkup(h(Stopwatch, { label: '말한 시간' }))).toContain('<span class="sr-only">말한 시간 </span>'));
  it('일본어 화면', () => {
    const ja = renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: h(Stopwatch, {}) }));
    expect(ja).toContain('aria-label="スタート"');
    expect(ja).toContain('aria-label="リセット"');
  });
});
