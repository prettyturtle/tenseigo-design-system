/**
 * lucide(웹 부품이 쓰는 lucide-react 와 같은 판)에서 SwiftUI 아이콘 자료를 만든다.
 *   ios/Sources/TenseigoUI/Icons/TIcon+Names.swift   — TIcon.Name 경우 · TIcon.heart 같은 이름(별칭 포함)
 *   ios/Sources/TenseigoUI/Resources/Icons/lucide.json — 아이콘마다 [선 경로, 칠 경로] (절대 좌표 M · L · C · Q · Z 만)
 *   ios/Sources/TenseigoUI/Resources/Icons/LICENSE-lucide.txt
 * 원, 사각형, 호(A) 같은 SVG 요소는 여기서 모두 곡선 경로로 바꿔 Swift 쪽 해석기를 작게 둔다.
 * 실행: pnpm --filter @tenseigo/ui ios-icons. web/ui/test/ios-icons.test.ts 가 커밋된 결과와 같은지 본다.
 */
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import svgpath from 'svgpath';

type Attrs = Record<string, string>;
type IconNode = [string, Attrs][];

const require = createRequire(import.meta.url);
const lucideRoot = dirname(dirname(dirname(require.resolve('lucide-react'))));
const repo = join(import.meta.dirname, '../../../');
export const OUTPUTS = {
  swift: 'ios/Sources/TenseigoUI/Icons/TIcon+Names.swift',
  json: 'ios/Sources/TenseigoUI/Resources/Icons/lucide.json',
  license: 'ios/Sources/TenseigoUI/Resources/Icons/LICENSE-lucide.txt',
} as const;

// Swift 예약어 — 아이콘 이름이 이렇게 되면 백틱으로 감싼다
const SWIFT_RESERVED = new Set(
  'associatedtype class deinit enum extension fileprivate func import init inout internal let open operator private precedencegroup protocol public rethrows static struct subscript typealias var break case catch continue default defer do else fallthrough for guard if in repeat return throw switch where while Any as await false is nil self Self super throws true try'.split(' '),
);
// TIcon 의 인스턴스 · 타입 멤버와 겹치면 안 되는 이름
const TICON_MEMBERS = new Set(['name', 'body', 'size', 'label', 'init', 'Name', 'Size']);

// SVG 숫자 문법만 — Number() 는 0x10 같은 것도 받아 웹(브라우저)과 다른 그림이 된다
const SVG_NUMBER = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/;
const num = (v: string | undefined, where: string) => {
  const n = Number(v);
  if (v === undefined || !SVG_NUMBER.test(v.trim()) || !Number.isFinite(n)) throw new Error(`ios-icons: 숫자가 아닙니다 — ${where}: ${JSON.stringify(v)}`);
  return n;
};
/** Swift 해석기(TIconGlyph.parse)가 읽는 문법 — 명령마다 정해진 수의 숫자, 지수 표기 없음. 쓰기 직전에 모든 경로를 이것으로 검사한다 */
const N = '-?\\d+(?:\\.\\d+)?';
export const PATH_GRAMMAR = new RegExp(`^(?:M${N} ${N}|L${N} ${N}|Q${N} ${N} ${N} ${N}|C${N} ${N} ${N} ${N} ${N} ${N}|Z)*$`);
// 태그마다 아는 속성 — 모르는 속성(transform · stroke-width · fill-rule …)이 생기면 웹과 다른 그림이 조용히 나오므로 멈춘다.
// fill 은 원 · 타원에만 둔다 — 감는 방향이 다른 도형을 한 경로로 칠하면 겹친 곳에 구멍이 난다
const ATTRS: Record<string, string[]> = {
  path: ['d'],
  circle: ['cx', 'cy', 'r', 'fill'],
  ellipse: ['cx', 'cy', 'rx', 'ry', 'fill'],
  rect: ['x', 'y', 'width', 'height', 'rx', 'ry'],
  line: ['x1', 'y1', 'x2', 'y2'],
  polyline: ['points'],
  polygon: ['points'],
};
const fmt = (n: number) => {
  const r = Math.round(n * 1000) / 1000;
  // 아주 큰 수는 반올림에서 Infinity 가 되거나 1e+21 같은 지수 표기가 된다 — Swift 해석기가 못 읽는다
  if (!Number.isFinite(r) || Math.abs(r) >= 1e21) throw new Error(`ios-icons: 경로 숫자가 너무 큽니다 — ${n}`);
  return Object.is(r, -0) ? '0' : String(r);
};

/** SVG 요소 하나 → 경로 d (원 · 타원 · 사각형 · 선 · 꺾은선 · 다각형) */
export function elementPath([tag, a]: [string, Attrs], where: string): string {
  const known = ATTRS[tag];
  if (!known) throw new Error(`ios-icons: 모르는 SVG 요소 ${tag} — ${where} (generator 에 바꾸는 법을 더하세요)`);
  for (const k of Object.keys(a)) if (k !== 'key' && !known.includes(k)) throw new Error(`ios-icons: 모르는 속성 ${tag}.${k} — ${where}`);
  const n = (k: string) => num(a[k], `${where} ${tag}.${k}`);
  // 크기는 0 보다 커야 그린다(SVG 는 0 크기 도형을 그리지 않는데, 둥근 선 끝이 점을 찍는다)
  const size = (k: string) => {
    const v = n(k);
    if (v <= 0) throw new Error(`ios-icons: ${tag}.${k} 가 0 이하 — ${where}`);
    return v;
  };
  switch (tag) {
    case 'path':
      if (typeof a.d !== 'string') throw new Error(`ios-icons: d 가 없습니다 — ${where}`);
      return a.d;
    case 'circle':
    case 'ellipse': {
      const [cx, cy] = [n('cx'), n('cy')];
      const rx = tag === 'circle' ? size('r') : size('rx');
      const ry = tag === 'circle' ? size('r') : size('ry');
      return `M${cx - rx} ${cy}A${rx} ${ry} 0 1 0 ${cx + rx} ${cy}A${rx} ${ry} 0 1 0 ${cx - rx} ${cy}Z`;
    }
    case 'rect': {
      const [x, y, w, h] = [n('x'), n('y'), size('width'), size('height')];
      // SVG 2 규칙: 한쪽만 있으면 다른 쪽도 같은 값(자르기 전), 그 다음 각자 변의 절반으로 자른다
      const radius = (k: string) => {
        const v = n(k);
        if (v < 0) throw new Error(`ios-icons: rect.${k} 가 음수 — ${where}`);
        return v;
      };
      const rawRx = a.rx !== undefined ? radius('rx') : a.ry !== undefined ? radius('ry') : 0;
      const rawRy = a.ry !== undefined ? radius('ry') : rawRx;
      const rx = Math.min(rawRx, w / 2);
      const ry = Math.min(rawRy, h / 2);
      if (!rx || !ry) return `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
      return `M${x + rx} ${y}H${x + w - rx}A${rx} ${ry} 0 0 1 ${x + w} ${y + ry}V${y + h - ry}A${rx} ${ry} 0 0 1 ${x + w - rx} ${y + h}H${x + rx}A${rx} ${ry} 0 0 1 ${x} ${y + h - ry}V${y + ry}A${rx} ${ry} 0 0 1 ${x + rx} ${y}Z`;
    }
    case 'line':
      return `M${n('x1')} ${n('y1')}L${n('x2')} ${n('y2')}`;
    case 'polyline':
    case 'polygon': {
      const pts = (a.points ?? '').trim().split(/[\s,]+/).map((v) => num(v, `${where} points`));
      if (pts.length < 4 || pts.length % 2) throw new Error(`ios-icons: points 가 짝이 맞지 않습니다 — ${where}`);
      const pairs = Array.from({ length: pts.length / 2 }, (_, i) => `${pts[i * 2]} ${pts[i * 2 + 1]}`);
      return `M${pairs.join('L')}${tag === 'polygon' ? 'Z' : ''}`;
    }
    default:
      throw new Error(`ios-icons: 모르는 SVG 요소 ${tag} — ${where}`);
  }
}

/** 절대 좌표 M · L · C · Q · Z 만 남긴다 — 호는 곡선으로, 짧은 곡선(S · T)은 풀고, H · V 는 L 로 */
export function normalize(d: string): string {
  const out: string[] = [];
  const parsed = svgpath(d);
  // svgpath 는 깨진 경로를 앞부분까지만 돌려주고 err 에 남긴다 — 잘린 그림이 조용히 커밋되지 않게 멈춘다
  if ((parsed as unknown as { err?: string }).err) throw new Error(`ios-icons: 경로를 읽지 못했습니다 — ${(parsed as unknown as { err: string }).err}: ${d.slice(0, 60)}`);
  parsed
    .abs()
    .unarc()
    .unshort()
    .iterate((seg, _i, x, y) => {
      const [cmd, ...args] = seg as [string, ...number[]];
      if (!args.every(Number.isFinite) || !Number.isFinite(x) || !Number.isFinite(y)) throw new Error(`ios-icons: 경로에 유한하지 않은 숫자 — ${d.slice(0, 60)}`);
      if (cmd === 'H') out.push(`L${fmt(args[0]!)} ${fmt(y)}`);
      else if (cmd === 'V') out.push(`L${fmt(x)} ${fmt(args[0]!)}`);
      else if ('MLCQZ'.includes(cmd)) out.push(cmd + args.map(fmt).join(' '));
      else throw new Error(`ios-icons: 바꾸지 못한 경로 명령 ${cmd}`);
    });
  return out.join('');
}

const camel = (pascal: string) => pascal[0]!.toLowerCase() + pascal.slice(1);
const kebabToPascal = (k: string) => k.split('-').map((p) => p[0]!.toUpperCase() + p.slice(1)).join('');
function swiftIdent(id: string, where: string) {
  if (!/^[a-z][A-Za-z0-9]*$/.test(id)) throw new Error(`ios-icons: Swift 이름으로 쓸 수 없는 아이콘 — ${where}: ${id}`);
  if (TICON_MEMBERS.has(id)) throw new Error(`ios-icons: TIcon 멤버와 겹치는 아이콘 이름 — ${where}: ${id}`);
  return SWIFT_RESERVED.has(id) ? `\`${id}\`` : id;
}

export async function generateIosIcons(): Promise<Record<string, string>> {
  const pkg = JSON.parse(readFileSync(join(lucideRoot, 'package.json'), 'utf8')) as { version: string };
  const index = readFileSync(join(lucideRoot, 'dist/esm/lucide-react.mjs'), 'utf8');
  // export { default as Home, default as HomeIcon, default as House, … } from './icons/house.mjs';
  const files = new Map<string, string[]>();
  for (const m of index.matchAll(/export \{([^}]*)\} from '\.\/icons\/([a-z0-9-]+)\.mjs';/g)) {
    const names = [...m[1]!.matchAll(/default as (\w+)/g)].map((x) => x[1]!).filter((n) => !n.startsWith('Lucide') && !n.endsWith('Icon'));
    files.set(m[2]!, names);
  }
  if (files.size < 1000) throw new Error(`ios-icons: lucide-react 아이콘 목록을 읽지 못했습니다(${files.size})`);

  const icons: Record<string, [string, string]> = {};
  const cases: string[] = [];
  const statics: string[] = [];
  const seen = new Map<string, string>();
  for (const file of [...files.keys()].sort()) {
    const mod = (await import(pathToFileURL(join(lucideRoot, 'dist/esm/icons', `${file}.mjs`)).href)) as { __iconData: { name: string; node: IconNode } };
    const { name, node } = mod.__iconData;
    if (name !== file) throw new Error(`ios-icons: 파일과 이름이 다릅니다 — ${file} ≠ ${name}`);
    const stroke: string[] = [];
    const fill: string[] = [];
    for (const el of node) {
      const d = normalize(elementPath(el, name));
      if (!d || !PATH_GRAMMAR.test(d)) throw new Error(`ios-icons: Swift 해석기가 읽지 못할 경로 — ${name}: ${d.slice(0, 60)}`);
      stroke.push(d);
      if (el[1].fill && el[1].fill !== 'none') {
        if (el[1].fill !== 'currentColor') throw new Error(`ios-icons: 모르는 칠 ${el[1].fill} — ${name}`);
        fill.push(d);
      }
    }
    icons[name] = [stroke.join(''), fill.join('')];
    const id = camel(kebabToPascal(name));
    cases.push(`    case ${swiftIdent(id, name)} = "${name}"`);
    // 별칭(lucide-react 가 같은 아이콘에 붙인 다른 이름)도 이름으로 — 웹에서 Home 을 쓰면 SwiftUI 에서도 TIcon.home
    for (const alias of new Set([kebabToPascal(name), ...files.get(file)!])) {
      const a = camel(alias);
      if (seen.has(a)) throw new Error(`ios-icons: 이름 ${a} 이 ${seen.get(a)} 와 ${name} 에서 겹칩니다`);
      seen.set(a, name);
      statics.push(`  nonisolated static var ${swiftIdent(a, name)}: TIcon { TIcon(.${swiftIdent(id, name)}) }`);
    }
  }

  if (!/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(pkg.version)) throw new Error(`ios-icons: lucide-react 판 이름이 이상합니다 — ${JSON.stringify(pkg.version)}`);
  const header = `// web/ui/scripts/ios-icons.ts 가 lucide-react ${pkg.version} 에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.`;
  const swift = `${header}

extension TIcon {
  /// lucide 아이콘 이름(웹과 같은 kebab 이름이 rawValue). 별칭은 TIcon 의 이름에만 있다.
  public enum Name: String, CaseIterable, Sendable {
${cases.join('\n')}
  }
}

public extension TIcon {
${statics.join('\n')}
}
`;
  const json = `${JSON.stringify({ source: `lucide-react ${pkg.version}`, icons }, null, 0)}\n`;
  return {
    [OUTPUTS.swift]: swift,
    [OUTPUTS.json]: json,
    [OUTPUTS.license]: readFileSync(join(lucideRoot, 'LICENSE'), 'utf8'),
  };
}

// import.meta.main 은 Node 24.2 부터라(engines 는 24.0) 실행 파일과 직접 비교한다 — 링크 경로(/tmp 등)로 실행해도 맞게 실제 경로로
if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) {
  const out = await generateIosIcons();
  for (const [path, text] of Object.entries(out)) writeFileSync(join(repo, path), text);
  console.log(`✓ ${Object.keys(out).join(' · ')}`);
}
