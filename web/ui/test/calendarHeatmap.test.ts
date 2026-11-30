import { describe, expect, it } from 'vitest';
import { monthCells, normalizeDate, weekColumns } from '../src/data-display/CalendarHeatmap.tsx';

describe('CalendarHeatmap normalizeDate', () => {
  it('날짜시간에서 날짜만 남긴다', () => {
    expect(normalizeDate('2026-11-27T09:00:00Z')).toBe('2026-11-27');
    expect(normalizeDate('2026-11-27')).toBe('2026-11-27');
  });
  it('형식이 틀리면 null', () => {
    expect(normalizeDate('nope')).toBeNull();
    expect(normalizeDate('2026-1-2')).toBeNull();
  });
  it('정규화한 날짜는 주·달 계산을 깨지 않는다', () => {
    const d = normalizeDate('2026-11-27T23:59:00+09:00')!;
    expect(weekColumns(d, 2, 0).flat().filter(Boolean)).toContain('2026-11-27');
    expect(monthCells(d.slice(0, 7), 0)).toContain('2026-11-27');
  });
});
