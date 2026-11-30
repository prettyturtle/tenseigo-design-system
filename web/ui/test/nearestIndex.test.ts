import { describe, expect, it } from 'vitest';
import { nearestIndex } from '../src/inputs/TextField.tsx';

// 코드 입력 칸 사이 틈을 누르면 가장 가까운 칸으로 — 칸 가운데까지의 가로 거리로 고른다
const cells = [0, 41, 82, 123].map((left) => ({ left, right: left + 33 })); // 칸 33 · 틈 8 (320 폭)
describe('nearestIndex', () => {
  it('틈의 왼쪽 절반은 왼쪽 칸', () => expect(nearestIndex(35, cells)).toBe(0));
  it('틈의 오른쪽 절반은 오른쪽 칸', () => expect(nearestIndex(39, cells)).toBe(1));
  it('가운데 칸 사이 틈', () => expect(nearestIndex(118, cells)).toBe(2));
  it('맨 오른쪽 밖은 마지막 칸', () => expect(nearestIndex(500, cells)).toBe(3));
  it('맨 왼쪽 밖은 첫 칸', () => expect(nearestIndex(-20, cells)).toBe(0));
  it('아직 없는 칸(null)은 건너뛴다', () => expect(nearestIndex(39, [cells[0]!, null, cells[2]!])).toBe(0));
  it('칸이 하나도 없으면 0', () => expect(nearestIndex(10, [])).toBe(0));
});
