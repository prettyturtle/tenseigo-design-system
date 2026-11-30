import { describe, expect, it } from 'vitest';
import { hanamaru, maru, check } from '../src/learning/Stamp.tsx';
import { place, parsePath, stampDuration, stampToSvg } from '../src/stamps/brush.ts';
import { attendance, nameSealLayout, rallyProgress } from '../src/stamps/sets.ts';
import { schoolStamps } from '../src/stamps/SchoolStamp.tsx';
import { sealStamps } from '../src/stamps/SealStamp.tsx';
import { seasonStamps } from '../src/stamps/SeasonStamp.tsx';
import { radioStamps } from '../src/stamps/RadioTaisoCard.tsx';
import { rallyStamps } from '../src/stamps/StampRally.tsx';
import { nameSealFrame } from '../src/stamps/NameSeal.tsx';

const extended = [
  ...Object.values(schoolStamps),
  ...Object.values(sealStamps),
  ...Object.values(seasonStamps),
  ...Object.values(radioStamps),
  ...Object.values(rallyStamps),
  nameSealFrame('round'),
];

describe('확장 도장 정의', () => {
  it('기본 세 개 말고 18개 이상', () => expect(extended.length).toBeGreaterThanOrEqual(18));

  it('id 가 겹치지 않는다 (기본 세 개 포함)', () => {
    const ids = [maru, check, hanamaru, ...extended].map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  for (const s of extended) {
    describe(s.id, () => {
      it('이름과 획이 있다', () => {
        expect(s.label.length).toBeGreaterThan(0);
        expect(s.strokes.length).toBeGreaterThan(0);
      });
      it('path 는 절대 좌표 M/L/Q/C 만 쓰고 100×100 안에 있다 (세 플랫폼 공용 원본)', () => {
        for (const k of s.strokes) {
          expect(k.d).toMatch(/^M[\d.]+ [\d.]+/);
          expect(k.d).toMatch(/^[MLQC\d. -]+$/);
          for (const seg of parsePath(k.d))
            for (const v of seg.p) {
              expect(v).toBeGreaterThanOrEqual(0);
              expect(v).toBeLessThanOrEqual(100);
            }
        }
      });
      it('다 찍히기까지 2.6초를 넘지 않는다', () => expect(stampDuration(s)).toBeLessThanOrEqual(2600));
    });
  }
});

describe('brush — 글자 상자 배치', () => {
  it('100 상자 좌표를 목표 상자로 옮긴다 (흔들림 없이)', () => {
    expect(place('M0 0 L100 100', { x: 10, y: 20, size: 50 })).toBe('M10 20 L60 70');
    expect(place('M0 50 Q50 0 100 50', { x: 0, y: 0, size: 20 })).toBe('M0 10 Q10 0 20 10');
  });
  it('parsePath 는 명령과 숫자를 나눈다', () => {
    expect(parsePath('M1 2 C3 4 5 6 7 8')).toEqual([
      { c: 'M', p: [1, 2] },
      { c: 'C', p: [3, 4, 5, 6, 7, 8] },
    ]);
  });
  it('stampToSvg 는 획마다 path 하나인 독립 SVG 를 만든다', () => {
    const svg = stampToSvg(maru);
    expect(svg).toContain('viewBox="0 0 100 100"');
    expect(svg.match(/<path /g)).toHaveLength(maru.strokes.length);
  });
});

describe('이름 인감 배치', () => {
  it('한 글자는 가운데 크게', () => {
    const l = nameSealLayout('桜');
    expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ ch: '桜', x: 50, y: 50 });
  });
  it('두·세 글자는 세로 한 줄', () => {
    const l = nameSealLayout('山田');
    expect(l.map((c) => c.x)).toEqual([50, 50]);
    expect(l[0]!.y).toBeLessThan(l[1]!.y);
  });
  it('네 글자는 오른쪽 줄부터 2×2', () => {
    const l = nameSealLayout('山田太郎');
    expect(l[0]!.x).toBeGreaterThan(50);
    expect(l[2]!.x).toBeLessThan(50);
    expect(l[0]!.y).toBe(l[2]!.y);
  });
  it('공백을 빼고 네 글자까지만 쓴다', () => expect(nameSealLayout(' 가나 다라마 ').map((c) => c.ch).join('')).toBe('가나다라'));
  it('빈 이름은 빈 배열', () => expect(nameSealLayout('  ')).toEqual([]));
});

describe('출석·랠리 진행', () => {
  it('attendance 는 찍은 날·전체·개근을 센다', () => {
    expect(attendance([true, true, false])).toEqual({ count: 2, total: 3, perfect: false });
    expect(attendance([true, true])).toEqual({ count: 2, total: 2, perfect: true });
    expect(attendance([])).toEqual({ count: 0, total: 0, perfect: false });
  });
  it('rallyProgress 는 0–1 사이로 자른다', () => {
    expect(rallyProgress(3, 8)).toBe(0.375);
    expect(rallyProgress(9, 8)).toBe(1);
    expect(rallyProgress(-1, 8)).toBe(0);
    expect(rallyProgress(0, 0)).toBe(0);
  });
});
