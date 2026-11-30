import { describe, expect, it, vi } from 'vitest';
import { check, hanamaru, maru } from '../src/learning/Stamp.tsx';
import { parsePath, stampDuration } from '../src/stamps/brush.ts';
import { teacherMarkSet } from '../src/stamps/sets.ts';

const marks = Object.values(teacherMarkSet);

describe('채점 표시 (선생님 빨간 펜)', () => {
  it('여덟 개, id 가 기본 도장과 겹치지 않는다', () => {
    const ids = [maru, check, hanamaru, ...marks].map((s) => s.id);
    expect(marks).toHaveLength(8);
    expect(new Set(ids).size).toBe(ids.length);
  });
  for (const s of marks) {
    describe(s.id, () => {
      it('빨간 펜 색 · 테두리 없는 몇 획', () => {
        expect(s.tone).toBe('correct');
        expect(s.strokes.length).toBeGreaterThan(0);
        expect(s.strokes.length).toBeLessThanOrEqual(2);
      });
      it('굵기는 토큰(stamp.stroke · strokeFine)만 쓴다', () => {
        for (const k of s.strokes) expect(k.width).toBeUndefined();
      });
      it('path 는 절대 좌표 M/L/Q/C 만, 100×100 안', () => {
        for (const k of s.strokes) {
          expect(k.d).toMatch(/^M[\d.]+ [\d.]+/);
          expect(k.d).toMatch(/^[MLQC\d. -]+$/);
          for (const seg of parsePath(k.d)) for (const v of seg.p) expect(v).toBeGreaterThanOrEqual(0), expect(v).toBeLessThanOrEqual(100);
        }
      });
      it('다 그어지기까지 0.9초 이하', () => expect(stampDuration(s)).toBeLessThanOrEqual(900));
      it('씨앗이 id 라 다시 불러도 같은 모양', async () => {
        vi.resetModules();
        const again = await import('../src/stamps/sets.ts');
        expect(again.teacherMarkSet).not.toBe(teacherMarkSet);
        expect(Object.values(again.teacherMarkSet).find((x) => x.id === s.id)).toEqual(s);
      });
    });
  }
});
