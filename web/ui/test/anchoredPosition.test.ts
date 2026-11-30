import { describe, expect, it } from 'vitest';
import { anchoredLeft } from '../src/inputs/hooks.ts';

// 칸에 붙어 열리는 겹침(Select·Combobox 목록, 달력)의 왼쪽 자리 — 칸이 아니라 겹침 자신의 너비로 화면 안에 가둔다
// anchoredLeft(칸 왼쪽, 칸 너비, 겹침 너비, 화면 너비)
describe('anchoredLeft', () => {
  it('들어가면 칸의 왼쪽에 그대로 붙인다', () => expect(anchoredLeft(45, 230, 304, 1024)).toBe(45));
  it('겹침이 칸보다 넓어 오른쪽으로 나가면 왼쪽으로 당긴다 (320 폭의 달력)', () => expect(anchoredLeft(45, 230, 304, 320)).toBe(8));
  it('오른쪽 끝에서 8 띄운다', () => expect(anchoredLeft(300, 100, 150, 400)).toBe(242));
  it('겹침을 아직 못 쟀으면(0) 칸 너비로 가둔다', () => expect(anchoredLeft(200, 150, 0, 320)).toBe(162));
  it('왼쪽 끝도 8 아래로는 가지 않는다', () => expect(anchoredLeft(-30, 100, 100, 320)).toBe(8));
  it('화면보다 넓어도 왼쪽 8 에 둔다 (최대 너비가 따로 막는다)', () => expect(anchoredLeft(45, 230, 400, 320)).toBe(8));
  it('딱 들어맞는 경계에서는 움직이지 않는다', () => expect(anchoredLeft(162, 100, 150, 320)).toBe(162));
});
