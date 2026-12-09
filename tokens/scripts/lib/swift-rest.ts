/**
 * Swift 의 「나머지 토큰」 분류 — 전용 타입(색 · 글자 · 간격 · 모서리 · 그림자 · 움직임 · 스프링 · 글꼴 · 진동)에 없는 토큰을
 * 상수 · 밀도 함수 · 부품 색 별칭으로 나눈다. 어디에도 맞지 않으면 던진다 — 새 토큰이 Swift 에서 조용히 빠지거나 틀리지 않게.
 * build.ts 에서 떼어 낸 순수 함수라 던지는 경로를 테스트로 고정한다(tokens/test/swift-rest.test.ts).
 */
import { parseColor } from './contrast.ts';
import { docLine, nativeIdent, nativeTypeName, strictNumber } from './native.ts';

export interface RestCombo {
  theme: string;
  season: string;
  density: string;
}

export interface RestToken {
  path: string[];
  type: string;
  layer: 'semantic' | 'component';
  /** 원래 값이 「{color.primary}」 같은 참조면 그 글 */
  ref?: string;
  description?: string;
}

export interface RestInput {
  tokens: RestToken[];
  combos: RestCombo[];
  densities: readonly string[];
  valueOf: (c: RestCombo, key: string) => unknown;
  /** 의미 색 이름(color. 뒤) */
  colorKeys: string[];
  /** 전용 타입이 실제로 내는 정확한 키 */
  dedicated: ReadonlySet<string>;
  /** 의미 층 묶음 → 둘 타입 이름 */
  coreGroups: Readonly<Record<string, string>>;
}

export interface RestMember {
  /** 정적 멤버를 둘 타입(부품 토큰은 TenseigoComponent.<묶음>) */
  owner: string;
  name: string;
  doc: string;
  swiftType: string;
  /** 모든 조합에서 같은 값 */
  constant?: string;
  /** 밀도에만 달린 값 — [밀도, 리터럴] */
  byDensity?: [string, string][];
}

export interface RestAlias {
  name: string;
  /** 가리키는 의미 색의 Swift 이름 */
  target: string;
  doc: string;
}

// 전용 타입이 맡는 묶음 — 여기의 새 키는 전용 출력부(타입 정의와 dedicated 목록)에 더해야 한다
const DEDICATED_GROUP = /^(color|type|space|radius|elevation|font|haptic)$/;
const DEDICATED_PREFIX = /^motion\.(duration|ease|spring)\./;

/** 색 → 0xRRGGBB 와 알파. 채널 0–255 · 알파 0–1 밖이면 던진다(엉뚱한 16진수나 NaN 이 소스에 박히지 않게) */
export function hex8(v: string): { rgb: string; a: number } {
  const [r, g, b, a] = parseColor(v);
  if (![r, g, b].every((c) => Number.isFinite(c) && c >= 0 && c <= 255) || !Number.isFinite(a) || a < 0 || a > 1) throw new Error(`네이티브 출력: 색 값 범위 밖 — ${JSON.stringify(v)}`);
  // 소수 채널은 브라우저처럼 반올림한다(버림하면 CSS 와 한 단계 어긋난다)
  return { rgb: ((Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).toUpperCase().padStart(6, '0'), a: +a.toFixed(3) };
}

/** 종류별 Swift 타입과 리터럴 */
export function swiftLiteral(type: string, v: unknown, key: string): [string, string] {
  switch (type) {
    case 'dimension':
      return ['CGFloat', `${strictNumber(v, key, ['px'])}`];
    case 'number':
      return ['Double', `${strictNumber(v, key, [])}`];
    case 'duration':
      return ['Double', `${strictNumber(v, key, ['ms']) / 1000}`];
    case 'color': {
      const { rgb, a } = hex8(v as string);
      return ['Color', `Color(tenseigoHex: 0x${rgb}${a === 1 ? '' : `, opacity: ${a}`})`];
    }
    default:
      throw new Error(`Swift 출력: ${JSON.stringify(key)} 의 종류(${JSON.stringify(type)})를 낼 방법이 없습니다 — lib/swift-rest.ts 의 swiftLiteral 에 더하세요`);
  }
}

export function classifyRest(input: RestInput): { members: RestMember[]; aliases: RestAlias[] } {
  const { tokens, combos, densities, valueOf, colorKeys, dedicated, coreGroups } = input;
  const base = combos[0];
  if (!base) throw new Error('Swift 출력: 조합이 없습니다');
  // 밀도 함수의 값은 기본 밝기 · 계절에서 읽는다 — 그 조합이 밀도마다 있어야 한다
  const densityBase = new Map<string, RestCombo>();
  for (const d of densities) {
    const c = combos.find((x) => x.density === d && x.theme === base.theme && x.season === base.season);
    if (!c) throw new Error(`Swift 출력: 기준 조합 ${base.theme}/${base.season}/${d} 가 없습니다`);
    densityBase.set(d, c);
  }
  for (const c of combos) if (!densityBase.has(c.density)) throw new Error(`Swift 출력: 조합의 밀도 ${JSON.stringify(c.density)} 가 밀도 목록에 없습니다`);
  const members: RestMember[] = [];
  const aliases: RestAlias[] = [];
  const handled = new Set<string>();
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

  for (const t of tokens) {
    const key = t.path.join('.');
    if (dedicated.has(key)) continue;
    const group = t.path[0]!;
    if (DEDICATED_GROUP.test(group) || DEDICATED_PREFIX.test(key))
      throw new Error(`Swift 출력: ${JSON.stringify(key)} 는 전용 타입이 맡는 묶음이라 build.ts 의 Swift 전용 출력부(타입 정의와 SWIFT_DEDICATED)에 더해야 합니다`);
    // 부품 층은 TenseigoComponent 안에, 의미 층은 정해 둔 타입에 — 새 의미 묶음이 부품으로 잘못 들어가지 않게
    const owner = t.layer === 'component' ? `TenseigoComponent.${nativeTypeName(group)}` : Object.hasOwn(coreGroups, group) ? coreGroups[group] : undefined;
    if (!owner) throw new Error(`Swift 출력: 의미 층 ${JSON.stringify(key)} 를 둘 타입이 없습니다 — build.ts 의 CORE_GROUPS 에 더하세요`);
    const doc = docLine(t.description);
    const values = combos.map((c) => valueOf(c, key));
    const constant = values.every((v) => same(v, values[0]));
    const byDensityOnly = combos.every((c) => same(valueOf(c, key), valueOf(densityBase.get(c.density)!, key)));

    if (t.type === 'color' && !constant) {
      // 부품 색이 밝기 · 계절에 따라 바뀌는 것은 의미 색을 가리킬 때뿐 — 그 의미 색의 별칭으로 낸다
      const ref = /^\{color\.([\w.]+)\}$/.exec(t.ref ?? '')?.[1];
      if (!ref || !colorKeys.includes(ref)) throw new Error(`Swift 출력: ${JSON.stringify(key)} 는 모드마다 달라지는데 의미 색(color.*)을 가리키지 않습니다`);
      // 참조는 기본 조합에서만 읽으므로, 어떤 모드가 이 부품 색을 다른 값으로 덮으면 별칭이 틀린다
      for (const c of combos)
        if (!same(valueOf(c, key), valueOf(c, `color.${ref}`)))
          throw new Error(`Swift 출력: ${JSON.stringify(key)} 가 ${c.theme}/${c.season}/${c.density} 에서 color.${ref} 와 달라 별칭으로 낼 수 없습니다`);
      aliases.push({ name: nativeIdent(key), target: nativeIdent(ref), doc });
    } else if (constant) {
      const [swiftType, lit] = swiftLiteral(t.type, values[0], key);
      members.push({ owner, name: nativeIdent(t.path.slice(1).join('.')), doc, swiftType, constant: lit });
    } else if (byDensityOnly) {
      const cases = densities.map((d): [string, string] => [d, swiftLiteral(t.type, valueOf(densityBase.get(d)!, key), key)[1]]);
      members.push({ owner, name: nativeIdent(t.path.slice(1).join('.')), doc, swiftType: swiftLiteral(t.type, values[0], key)[0], byDensity: cases });
    } else throw new Error(`Swift 출력: ${JSON.stringify(key)} 가 밝기 · 계절에 따라 달라져 상수나 밀도 함수로 낼 수 없습니다`);
    handled.add(key);
  }

  // 점 경로를 camelCase 로 접으면 서로 다른 토큰이 같은 이름이 될 수 있다(button.height.md · button.heightMd) — 컴파일 전에 막는다
  const seen = new Set<string>();
  for (const m of members) {
    const id = `${m.owner}.${m.name}`;
    if (seen.has(id)) throw new Error(`Swift 출력: ${id} 이름이 두 토큰에서 겹칩니다`);
    seen.add(id);
  }
  const semanticNames = new Set(colorKeys.map((k) => nativeIdent(k)));
  const aliasSeen = new Set<string>();
  for (const a of aliases) {
    if (aliasSeen.has(a.name) || semanticNames.has(a.name)) throw new Error(`Swift 출력: 부품 색 별칭 이름 ${a.name} 이 겹칩니다`);
    aliasSeen.add(a.name);
  }
  // 안전망 — 위 루프의 갈래는 모두 건너뜀 · 처리 · 던짐으로 끝나지만, 루프가 바뀌어도 빠진 토큰이 조용히 지나가지 않게
  const missing = tokens.map((t) => t.path.join('.')).filter((k) => !dedicated.has(k) && !handled.has(k));
  if (missing.length) throw new Error(`Swift 출력: 내지 않은 토큰이 있습니다 — ${missing.join(', ')}`);
  return { members, aliases };
}
