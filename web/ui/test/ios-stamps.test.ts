import { readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { generateIosStamps, OUTPUTS, readablePath, type StampFamilies } from '../scripts/ios-stamps.ts';
import { check, hanamaru, maru } from '../src/learning/Stamp.tsx';
import { nameSealFrame, placeStampSet, radioStampSet, schoolStampSet, sealStampSet, seasonStampSet, teacherMarkSet } from '../src/stamps/sets.ts';

// SwiftUI 도장(TStamp)은 웹과 같은 path 원본을 읽는다 — 도장을 고치고 스크립트를 안 돌리면 두 플랫폼 모양이 갈라진다.
// 기본 도장이 JSX 파일(Stamp.tsx)에 있어 정의는 여기(vitest)서 모으고, 스크립트는 이 테스트를 IOS_STAMPS_WRITE=1 로 돌려 파일을 쓴다
const repo = new URL('../../../', import.meta.url);

const FAMILIES: StampFamilies = {
  basic: { maru, check, hanamaru },
  seal: sealStampSet,
  school: schoolStampSet,
  season: seasonStampSet,
  teacher: teacherMarkSet,
  radio: radioStampSet,
  place: placeStampSet,
  nameSeal: { nameSealRound: nameSealFrame('round'), nameSealSquare: nameSealFrame('square') },
};

describe('SwiftUI 도장 자료(ios-stamps)', () => {
  const out = generateIosStamps(FAMILIES);
  if (process.env.IOS_STAMPS_WRITE === '1') for (const [path, text] of Object.entries(out)) writeFileSync(new URL(path, repo), text);

  it('커밋된 파일이 지금 도장 정의로 다시 만든 결과와 같다 — 다르면 pnpm --filter @tenseigo/ui ios-stamps', () => {
    expect(Object.keys(out).sort()).toEqual(Object.values(OUTPUTS).sort());
    for (const [path, text] of Object.entries(out)) expect(readFileSync(new URL(path, repo), 'utf8') === text, path).toBe(true);
  });

  it('도장마다 Swift 이름이 하나씩 있다', () => {
    const { stamps } = JSON.parse(out[OUTPUTS.json]!) as { stamps: Record<string, unknown> };
    const named = [...out[OUTPUTS.swift]!.matchAll(/builtin\("([\w-]+)"\)/g)].map((m) => m[1]);
    expect(named.sort()).toEqual(Object.keys(stamps).sort());
  });

  it('생성기는 모르는 가족 · 이름 · path 에서 멈춘다', () => {
    expect(() => generateIosStamps({ other: { maru } })).toThrow(/모르는 가족/);
    expect(() => generateIosStamps({ basic: { 'bad-name': maru } })).toThrow(/Swift 이름/);
    expect(() => generateIosStamps({ basic: { maru, again: maru } })).toThrow(/같은 id/);
    expect(() => generateIosStamps({ basic: { bad: { ...maru, strokes: [{ d: 'M0 0 X1 2' }] } } })).toThrow(/path/);
    expect(() => generateIosStamps({ basic: { quote: { ...maru, id: 'a"); evil("' } } })).toThrow(/id/);
    expect(() => generateIosStamps({ basic: { upper: { ...maru, id: 'Maru' } } })).toThrow(/id/);
    expect(() => generateIosStamps({ basic: { wide: { ...maru, viewBox: '0 0 100' } } })).toThrow(/viewBox/);
    expect(() => generateIosStamps({ basic: { nan: { ...maru, viewBox: '0 0 x 100' } } })).toThrow(/viewBox/);
    expect(() => generateIosStamps({ basic: { flat: { ...maru, viewBox: '0 0 0 100' } } })).toThrow(/viewBox/);
  });

  it('path 검사는 Swift SVGPathData 와 같은 문법 — 상대 · 이어쓰기 · 붙은 숫자 · 호는 받고 깨진 것은 거른다', () => {
    const ok = [
      'M10 20 L30,40 Q1 2 3 4 C1 2 3 4 5 6Z',
      'M10-5', // 음수 부호로 구분
      'M.5.5l.5.5',
      'M1e1-2E-1',
      'M10 10 20 20 30 30',
      'm1 1l2 2zl1 1',
      'M0 0h10v5H2V1z',
      'M0 0C0 10 10 10 10 0S20 -10 20 0T30 0',
      'M0 0a10 10 0 0110 10',
      // KanjiVG 水 둘째 획
      'M17.5,45.75c1.75,0.62,3.73,0.43,5.25,0C25.88,44.88,36.09,41,38.59,40s4.47,1.24,3.75,3.5C39,54,28.25,69,19,74.75',
    ];
    for (const d of ok) expect(readablePath(d), d).toBe(true);
    const bad = ['', 'M10', 'L1 2', '10 10', 'M0 0 X1 2', 'M0 0z 3 4', 'M0 0C1 2 3 4', 'M0 0A1 1 0 2 1 3 3', 'M0 0 L. 1', 'M1e 2'];
    for (const d of bad) expect(readablePath(d), d).toBe(false);
  });
});
