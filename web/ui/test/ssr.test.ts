// 서버가 그린 첫 화면과 브라우저의 첫 화면이 같아야 한다(AGENTS.md 하이드레이션 0) — 기기 시각·시간대·OS 를 그림에 쓰지 않는지
import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AuditLog } from '../src/backoffice/AuditLog.tsx';
import { useModKey } from '../src/backoffice/CommandPalette.tsx';
import { CalendarHeatmap } from '../src/data-display/CalendarHeatmap.tsx';
import { dayLabel, zoned } from '../src/lib/relativeTime.ts';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);

describe('시간대를 정해 둔 날짜 — 기기 시간대와 상관없이 같은 글자', () => {
  it('UTC 15:30 은 서울로 다음 날 00:30', () => {
    expect(zoned(new Date('2026-11-05T15:30:00Z'), 'Asia/Seoul')).toMatchObject({ key: '2026-11-06', month: 11, day: 6, time: '00:30' });
    expect(zoned(new Date('2026-11-05T15:30:00Z'), 'America/Los_Angeles').key).toBe('2026-11-05');
  });
  it('기준 시각이 없으면 오늘·어제 대신 날짜', () => {
    expect(dayLabel(new Date('2026-11-05T15:30:00Z'), null)).toBe('11월 6일 (금)');
    expect(dayLabel(new Date('2026-11-05T15:30:00Z'), new Date('2026-11-06T01:00:00Z'))).toBe('오늘');
  });
});

describe('서버 그림 — 브라우저에만 있는 값을 쓰지 않는다', () => {
  it('AuditLog: now 없이 그리면 날짜·시각만 (상대 시간은 하이드레이션 뒤)', () => {
    const out = html(createElement(AuditLog, { entries: [{ id: 'a', at: '2026-11-05T15:30:00Z', actor: '정다온', kind: 'edit', action: '대사를 고쳤어요' }] }));
    expect(out).toContain('11월 6일 (금)');
    expect(out).toContain('00:30');
    expect(out).not.toMatch(/오늘|어제|분 전|시간 전/);
  });
  it('useModKey: 서버와 첫 그림은 Ctrl', () => {
    const Probe = () => useModKey();
    expect(html(createElement(Probe))).toBe('Ctrl');
  });
  it('CalendarHeatmap: today 없이 그리면 오늘 표시가 없다', () => {
    expect(html(createElement(CalendarHeatmap, { data: [], month: '2026-11' }))).not.toContain('aria-current');
    expect(html(createElement(CalendarHeatmap, { data: [], layout: 'weeks', weeks: 4 }))).toContain('role="img"');
  });
});
