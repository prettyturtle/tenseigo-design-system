import { describe, expect, it } from 'vitest';
import { initialsOf } from '../src/data-display/Avatar.tsx';
import { heatLevel, monthCells, weekColumns } from '../src/data-display/CalendarHeatmap.tsx';
import { paginationRange } from '../src/navigation/Pagination.tsx';

describe('paginationRange — 칸 수가 고정이라 번호를 옮겨도 이웃이 들썩이지 않는다', () => {
  it('쪽이 적으면 전부', () => expect(paginationRange(2, 5)).toEqual([1, 2, 3, 4, 5]));
  it('앞쪽: 뒤만 줄임', () => expect(paginationRange(2, 20)).toEqual([1, 2, 3, 4, 5, 'end', 20]));
  it('가운데: 양쪽 줄임', () => expect(paginationRange(10, 20)).toEqual([1, 'start', 9, 10, 11, 'end', 20]));
  it('뒤쪽: 앞만 줄임', () => expect(paginationRange(19, 20)).toEqual([1, 'start', 16, 17, 18, 19, 20]));
  it('어느 쪽이든 칸 수는 같다', () => {
    const lengths = new Set(Array.from({ length: 30 }, (_, i) => paginationRange(i + 1, 30).length));
    expect([...lengths]).toEqual([7]);
  });
  it('siblings 2 면 칸 9개', () => expect(paginationRange(10, 30, 2)).toEqual([1, 'start', 8, 9, 10, 11, 12, 'end', 30]));
  it('범위를 벗어난 쪽은 끝으로 붙인다', () => expect(paginationRange(99, 8)).toEqual([1, 'start', 4, 5, 6, 7, 8]));
});

describe('initialsOf — 아바타 머리글자', () => {
  it('한자·가나 이름은 첫 글자', () => expect(initialsOf('大地')).toBe('大'));
  it('한국어 이름도 첫 글자', () => expect(initialsOf('다이치 선배')).toBe('다'));
  it('로마자는 두 낱말의 첫 글자 대문자', () => expect(initialsOf('daichi sato')).toBe('DS'));
  it('로마자 한 낱말은 한 글자', () => expect(initialsOf('Sakura')).toBe('S'));
  it('빈 이름은 빈 문자열', () => expect(initialsOf('  ')).toBe(''));
});

describe('CalendarHeatmap 계산', () => {
  it('heatLevel: 0 · 1 · 2 · 3 단계', () => {
    expect([0, 1, 9, 10, 29, 30, 120].map((v) => heatLevel(v, [10, 30]))).toEqual([0, 1, 1, 2, 2, 3, 3]);
  });
  it('monthCells: 일요일 시작이면 2026-11 은 빈 칸 없이 1일부터, 칸 수는 7의 배수', () => {
    const cells = monthCells('2026-11', 0);
    expect(cells[0]).toBe('2026-11-01');
    expect(cells.length % 7).toBe(0);
    expect(cells.filter(Boolean)).toHaveLength(30);
  });
  it('monthCells: 월요일 시작이면 앞에 빈 칸 6개', () => {
    const cells = monthCells('2026-11', 1);
    expect(cells.slice(0, 7)).toEqual([null, null, null, null, null, null, '2026-11-01']);
  });
  it('weekColumns: 마지막 열은 endDate 가 든 주, 열마다 7칸, 미래는 null', () => {
    const cols = weekColumns('2026-11-05', 3, 0);
    expect(cols).toHaveLength(3);
    expect(cols.every((c) => c.length === 7)).toBe(true);
    expect(cols[2]).toEqual(['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-04', '2026-11-05', null, null]);
    expect(cols[0]![0]).toBe('2026-10-18');
  });
});
