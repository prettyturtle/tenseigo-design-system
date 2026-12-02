/**
 * 웹 도장 정의(src/learning/Stamp.tsx 의 기본 도장 + src/stamps/sets.ts 의 확장 도장)에서 SwiftUI 도장 자료를 만든다.
 *   ios/Sources/TenseigoUI/Components/learning/TStampDefinition+Builtin.swift — TStampDefinition.maru 같은 이름(웹 kind 키) → 도장 id
 *   ios/Sources/TenseigoUI/Resources/Icons/stamps.json                         — 도장마다 이름 · 색 · 기울기 · 상자 · 획(path · 굵기 · 시간)
 * 도장 path 는 모듈을 불러올 때 계산되므로(씨앗 = 도장 id) Swift 로 다시 짜지 않고 결과를 싣는다. web/ui/test/ios-stamps.test.ts 가 어긋남을 잡는다.
 * 실행: pnpm --filter @tenseigo/ui ios-stamps
 * 기본 도장은 JSX 파일(Stamp.tsx)에 있어 node 로 직접 읽을 수 없다 — 바로 실행하면 vitest 로 같은 테스트를 쓰기 모드(IOS_STAMPS_WRITE=1)로 돌린다
 */
import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { StampDefinition } from '../src/learning/Stamp.tsx';

export const OUTPUTS = {
  swift: 'ios/Sources/TenseigoUI/Components/learning/TStampDefinition+Builtin.swift',
  json: 'ios/Sources/TenseigoUI/Resources/Icons/stamps.json',
} as const;

/** 가족 → { Swift 이름(웹 kind 키) → 도장 정의 } */
export type StampFamilies = Record<string, Record<string, StampDefinition>>;

const FAMILY_TITLES: Record<string, string> = {
  basic: '기본 도장 — ○ 정답 · ✓ 오답 · 💮 하나마루',
  seal: '한자 인(TSealStamp)',
  school: '선생님 도장(TSchoolStamp)',
  season: '계절 도장(TSeasonStamp)',
  teacher: '채점 표시(선생님 빨간 펜)',
  radio: '라디오 체조 출석(TRadioTaisoCard)',
  place: '명소(스탬프 랠리)',
  nameSeal: '이름 인감 테두리(TNameSeal)',
};

/** 웹 viewBox 글('0 38 100 24') → [x, y, w, h]. 넷이 아니거나 유한수가 아니면 멈춘다 — JSON 에 null 이 실리면 Swift 가 도장 자료 전체를 못 읽는다 */
function box(id: string, v: string | undefined): number[] {
  const n = (v ?? '0 0 100 100').trim().split(/\s+/).map(Number);
  if (n.length !== 4 || !n.every(Number.isFinite) || n[2]! <= 0 || n[3]! <= 0) throw new Error(`ios-stamps: viewBox 를 읽지 못함 — ${id}: ${v}`);
  return n;
}

const NUMBER = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/;
const ARGS: Record<string, number> = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };

/**
 * Swift SVGPathData.parse 가 읽는 path 인가 — 같은 문법(M L H V C S Q T A Z 대 · 소문자, 명령 없이 이어지는 좌표 묶음, `1-2` · `.5.5` 같은 붙은 숫자, 지수, 호의 0 · 1 깃발).
 * Swift 쪽을 고치면 여기도 같이 고친다(ios/Tests/TenseigoUITests/Components/SVGPathTests.swift 가 Swift 쪽 문법을 고정)
 */
export function readablePath(d: string): boolean {
  let i = 0;
  const space = () => {
    while (i < d.length && /[ \t\n\r\f]/.test(d[i]!)) i++;
  };
  const separator = () => {
    space();
    if (d[i] === ',') i++;
    space();
  };
  const number = () => {
    separator();
    const m = NUMBER.exec(d.slice(i));
    if (!m || !Number.isFinite(Number(m[0]))) return false;
    i += m[0].length;
    return true;
  };
  const flag = () => {
    separator();
    if (d[i] !== '0' && d[i] !== '1') return false;
    i++;
    return true;
  };
  let command: string | undefined;
  space();
  if (i >= d.length) return false;
  while (i < d.length) {
    const c = d[i]!;
    if (/[MmLlHhVvCcSsQqTtAaZz]/.test(c)) {
      if (command === undefined && c.toLowerCase() !== 'm') return false;
      command = c;
      i++;
    } else if (command === undefined || command.toLowerCase() === 'z') {
      return false;
    }
    const lower = command.toLowerCase();
    for (let k = 0; k < ARGS[lower]!; k++) {
      if (!(lower === 'a' && (k === 3 || k === 4) ? flag() : number())) return false;
    }
    // M 뒤에 이어지는 좌표 묶음은 L
    if (lower === 'm') command = command === 'm' ? 'l' : 'L';
    separator();
  }
  return true;
}

export function generateIosStamps(families: StampFamilies): Record<string, string> {
  const stamps: Record<string, unknown> = {};
  const lines: string[] = [];
  for (const [family, set] of Object.entries(families)) {
    const title = FAMILY_TITLES[family];
    if (!title) throw new Error(`ios-stamps: 모르는 가족 — ${family}`);
    lines.push(`  // ${title}`);
    for (const [name, s] of Object.entries(set)) {
      if (!/^[a-z][A-Za-z0-9]*$/.test(name)) throw new Error(`ios-stamps: Swift 이름으로 쓸 수 없는 kind — ${family}.${name}`);
      // id 는 Swift 소스의 문자열 안에 그대로 들어간다 — 따옴표 · 역슬래시 · 줄바꿈이 섞이지 않게
      if (!/^[a-z0-9][a-z0-9-]*$/.test(s.id)) throw new Error(`ios-stamps: Swift 소스에 넣을 수 없는 id — ${family}.${name}: ${JSON.stringify(s.id)}`);
      if (stamps[s.id]) throw new Error(`ios-stamps: 같은 id 가 두 번 — ${s.id}`);
      lines.push(`  public static var ${name}: TStampDefinition { builtin("${s.id}") }`);
      stamps[s.id] = {
        label: s.label,
        tone: s.tone ?? 'correct',
        tilt: s.tilt ?? 0,
        viewBox: box(s.id, s.viewBox),
        strokes: s.strokes.map((k) => {
          if (!readablePath(k.d)) throw new Error(`ios-stamps: Swift 가 읽지 못하는 path — ${s.id}`);
          return {
            d: k.d,
            ...(k.width !== undefined ? { width: k.width } : {}),
            ...(k.weight === 'fine' ? { fine: true } : {}),
            duration: k.duration ?? 560,
            delay: k.delay ?? 0,
          };
        }),
      };
    }
    lines.push('');
  }
  lines.pop();
  const swift = `// web/ui/scripts/ios-stamps.ts 가 web/ui/src/learning/Stamp.tsx · src/stamps/sets.ts 에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.

// 내장 도장 이름 — 자료(Resources/Icons/stamps.json)의 도장 id 를 가리킨다
extension TStampDefinition {
${lines.join('\n')}
}
`;
  return { [OUTPUTS.swift]: swift, [OUTPUTS.json]: `${JSON.stringify({ stamps }, null, 1)}\n` };
}

// 실행 파일과 비교 — 링크 경로(/tmp 등)로 실행해도 맞게 실제 경로로
if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) {
  // npx 는 설치되지 않은 이름이면 내려받으려 한다 — 잠금 파일의 vitest 만 쓰게
  execFileSync('pnpm', ['exec', 'vitest', 'run', 'test/ios-stamps.test.ts'], {
    cwd: join(import.meta.dirname, '..'),
    env: { ...process.env, IOS_STAMPS_WRITE: '1' },
    stdio: 'inherit',
  });
  console.log(`✓ ${Object.values(OUTPUTS).join(' · ')}`);
}
