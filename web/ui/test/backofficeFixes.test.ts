import { describe, expect, it } from 'vitest';
import { clock } from '../src/backoffice/AudioClipPlayer.tsx';
import { fuzzyMatch } from '../src/backoffice/fuzzy.ts';
import { addMonths } from '../src/lib/dates.ts';
import { dayLabel } from '../src/lib/relativeTime.ts';

describe('fuzzyMatch — 이모지 제목', () => {
  it('위치가 [...text] 번호와 같다', () => {
    const title = '😀 장면 목록';
    const idx = fuzzyMatch('장목', title)!.indices;
    expect(idx.map((i) => [...title][i])).toEqual(['장', '목']);
  });
});

describe('addMonths', () => {
  it('같은 날로 옮기고, 없으면 그 달 마지막 날', () => {
    expect(addMonths('2026-01-15', 1)).toBe('2026-02-15');
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2024-03-31', -1)).toBe('2024-02-29');
    expect(addMonths('2026-12-10', 1)).toBe('2027-01-10');
  });
});

describe('clock', () => {
  it('59.96초는 1:00.0', () => {
    expect(clock(59.96)).toBe('1:00.0');
    expect(clock(61.25)).toBe('1:01.3');
    expect(clock(-3)).toBe('0:00.0');
  });
});

describe('dayLabel — 어제', () => {
  it('하루 길이가 24시간이 아닌 날에도 달력상 어제', () => {
    const now = new Date('2026-03-09T12:00:00-04:00');
    const at = new Date('2026-03-08T00:30:00-05:00');
    expect(dayLabel(at, now, 'America/New_York')).toBe('어제');
  });
});
