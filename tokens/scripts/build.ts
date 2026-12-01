/**
 * DTCG JSON (tokens/) → Style Dictionary 5 → dist/
 *   tokens.css  CSS 변수 (모드 블록 포함)        theme.css  Tailwind v4 @theme + 같은 변수
 *   tokens.js   런타임 값 (모션 스프링 등)        tokens.json 문서 사이트용 전체 표
 *   Tokens.swift / Tokens.kt  네이티브 (Tokens.swift 는 ios/Sources/TenseigoTokens/ 에도 — Swift 패키지가 읽는 자리)
 * 모든 모드 조합(light/dark × 4계절 × app/site/admin)에서 대비 검사와 캐스케이드 검사를 하고, 어기면 실패한다.
 * `--check` 는 파일을 쓰지 않고 검사만 한다.
 */
import { copyFile, mkdir, readFile, readdir, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import StyleDictionary from 'style-dictionary';
import type { DesignTokens, TransformedToken } from 'style-dictionary/types';
import {
  allCombos,
  buildBlocks,
  comboKey,
  DENSITIES,
  SEASONS,
  THEMES,
  verifyCascade,
  type Block,
  type Combo,
  type Density,
  type Entries,
} from './lib/cascade.ts';
import { contrastRatio, parseColor } from './lib/contrast.ts';
import { checkTokenValue, docLine, nativeIdent, nativeTypeName, plainString, strictNumber } from './lib/native.ts';
import { deriveSpring, type DerivedSpring, type SpringSpec } from './lib/spring.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const checkOnly = process.argv.includes('--check');

type Json = Record<string, unknown>;
const readJson = async (p: string): Promise<Json> => JSON.parse(await readFile(join(root, 'tokens', p), 'utf8'));

const primitive = await readJson('primitive.json');
const semantic = await readJson('semantic.json');
const component = await readJson('component.json');
const dark = await readJson('modes/dark.json');
const seasonFiles = Object.fromEntries(await Promise.all(SEASONS.map(async (s) => [s, await readJson(`modes/season-${s}.json`)] as const)));
const densityFiles = Object.fromEntries(await Promise.all(DENSITIES.map(async (d) => [d, await readJson(`modes/density-${d}.json`)] as const)));
const contrastSpec = (await readJson('contrast.json')) as { pairs: { fg: string; bg: string; kind: 'text' | 'ui' }[] };
const MIN = { text: 4.5, ui: 3 } as const;

const primitiveRoots = new Set(Object.keys(primitive).filter((k) => !k.startsWith('$')));

// ───── 이름 규칙: 점 구분 camelCase → CSS kebab (surface2 → surface-2, jaLine → ja-line) ─────
const kebab = (seg: string) => seg.replace(/([a-z])([A-Z0-9])/g, '$1-$2').toLowerCase();
const cssName = (path: string[]) => `--${path.map(kebab).join('-')}`;

// ───── 병합 ─────
const isToken = (v: unknown): v is Json => typeof v === 'object' && v !== null && '$value' in v;
function merge(...layers: Json[]): Json {
  const out: Json = {};
  for (const layer of layers) {
    for (const [k, v] of Object.entries(layer)) {
      if (k === '$description') continue;
      const prev = out[k];
      if (typeof v === 'object' && v !== null && !Array.isArray(v) && !isToken(v) && typeof prev === 'object' && prev !== null && !isToken(prev)) {
        out[k] = merge(prev as Json, v as Json);
      } else out[k] = v;
    }
  }
  return out;
}
const comboSource = (c: Combo): DesignTokens =>
  merge(
    primitive,
    semantic,
    component,
    c.theme === 'dark' ? dark : {},
    (seasonFiles[c.season]![c.theme] ?? {}) as Json,
    (densityFiles[c.density]!.all ?? {}) as Json,
    (densityFiles[c.density]![c.theme] ?? {}) as Json,
  ) as DesignTokens;

// ───── 값 → CSS ─────
interface Shadow {
  color: string;
  offsetX: string;
  offsetY: string;
  blur: string;
  spread: string;
}
const zero = (v: string) => (/^0(px)?$/.test(v) ? '0' : v);
const fontStack = (v: string[]) => v.map((f) => (/[\s-]/.test(f) && !f.startsWith('-') && !/^ui-|^system-ui$|^sans-serif$|^monospace$/.test(f) ? `"${f}"` : f)).join(', ');

function cssValue(t: TransformedToken): string {
  const v = t.$value as unknown;
  switch (t.$type) {
    case 'cubicBezier':
      return `cubic-bezier(${(v as number[]).join(', ')})`;
    case 'fontFamily':
      return fontStack(v as string[]);
    case 'shadow': {
      const s = v as Shadow;
      return `${zero(s.offsetX)} ${zero(s.offsetY)} ${zero(s.blur)} ${zero(s.spread)} ${s.color}`;
    }
    default:
      return String(v);
  }
}

interface Resolved {
  entries: Entries;
  /** 점 경로 → 원래 형태의 값 (문서·네이티브용) */
  values: Map<string, unknown>;
  tokens: TransformedToken[];
}

const sdLog = { verbosity: 'silent', warnings: 'disabled' } as const;
const cache = new Map<string, Resolved>();
async function resolveCombo(c: Combo): Promise<Resolved> {
  const key = comboKey(c);
  const hit = cache.get(key);
  if (hit) return hit;
  const sd = new StyleDictionary({ tokens: comboSource(c), usesDtcg: true, log: sdLog, platforms: { resolve: { transforms: [] } } });
  const { allTokens } = await sd.getPlatformTokens('resolve');
  const tokens = allTokens.filter((t) => !primitiveRoots.has(t.path[0]!));
  const entries: Entries = new Map();
  const values = new Map<string, unknown>();
  for (const t of tokens) {
    // 토큰 이름은 오류 메시지 · 생성 소스에 들어가므로 모양부터 본다(camelCase 조각 · 숫자 단계만)
    if (!t.path.every((seg) => /^([a-z][a-zA-Z0-9]*|\d+)$/.test(seg))) throw new Error(`토큰 이름 규칙 위반: ${JSON.stringify(t.path)}`);
    // 종류별 모양을 여기서 한 번 확인한다 — 아래의 CSS · JSON · Swift · Kotlin 출력은 모두 확인된 값만 본다
    checkTokenValue(t.$type, t.$value, t.path.join('.'));
    values.set(t.path.join('.'), t.$value);
    const name = cssName(t.path);
    if (t.$type === 'haptic') continue; // CSS 로 나갈 값이 없다 — tokens.json · 네이티브에서만 쓴다
    if (t.$type === 'spring') {
      const d = deriveSpring(t.$value as SpringSpec);
      entries.set(name, { emit: d.css.easing, resolved: d.css.easing });
      entries.set(`${name}-duration`, { emit: `${d.css.durationMs}ms`, resolved: `${d.css.durationMs}ms` });
      continue;
    }
    // 글자 크기·행간은 rem 으로 낸다 — 브라우저 글자 크기 설정(웹의 Dynamic Type)을 따르게. 네이티브 출력은 pt/sp 그대로
    const resolved = t.path[0] === 'type' && t.$type === 'dimension' && /^[\d.]+px$/.test(String(t.$value)) && /size|lineHeight/.test(t.path.at(-1)!)
      ? `${+(parseFloat(String(t.$value)) / 16).toFixed(4)}rem`
      : cssValue(t);
    const ref = typeof t.original.$value === 'string' ? /^\{([^}]+)\}$/.exec(t.original.$value) : null;
    const target = ref?.[1]?.split('.');
    const emit = target && !primitiveRoots.has(target[0]!) ? `var(${cssName(target)})` : resolved;
    entries.set(name, { emit, resolved });
  }
  const r = { entries, values, tokens };
  cache.set(key, r);
  return r;
}

const combos = allCombos();
const resolvedAll = new Map<string, Resolved>();
for (const c of combos) resolvedAll.set(comboKey(c), await resolveCombo(c));
const R = (c: Combo) => resolvedAll.get(comboKey(c))!;
const base = R({ theme: 'light', season: 'spring', density: 'app' });

// ───── 검사 1: 이름 규칙 ─────
const problems: string[] = [];
for (const t of base.tokens) {
  for (const seg of t.path) if (!/^([a-z][a-zA-Z0-9]*|\d+)$/.test(seg)) problems.push(`이름 규칙(camelCase) 위반: ${t.path.join('.')}`);
}

// ───── 검사 2: 캐스케이드 — 생성한 모드 블록이 24 조합 모두에서 맞는 값을 내는가 ─────
const blocks = buildBlocks((c) => R(c).entries);
problems.push(...verifyCascade(blocks, (c) => R(c).entries));

// ───── 부분 범위 밀도: <div data-density="admin"> 안의 부품만 그 밀도로 (문서 미리보기 등) ─────
// 색은 계절·밝기와 얽혀 문서 단위로만 바꾸고, 여기에는 밀도에만 달린 값(글자·크기·스프링·누름)만 넣는다.
const densityKeys = new Set<string>();
for (const c of combos) for (const [k, v] of R(c).entries) if (!k.startsWith('--color-') && R({ ...c, density: 'app' }).entries.get(k)?.emit !== v.emit) densityKeys.add(k);
// var() 별칭은 선언된 요소에서 풀리므로(:root), 밀도 값을 가리키는 별칭도 범위 안에서 다시 선언해야 한다 (예: --text-field-height: var(--size-control)).
for (let grew = true; grew; ) {
  grew = false;
  for (const [k, v] of base.entries) {
    const ref = /^var\((--[\w-]+)\)$/.exec(v.emit)?.[1];
    if (ref && densityKeys.has(ref) && !densityKeys.has(k)) densityKeys.add(k), (grew = true);
  }
}
const scopedDensityBlocks: Block[] = DENSITIES.map((density) => {
  const e = R({ theme: 'light', season: 'spring', density }).entries;
  for (const c of combos.filter((x) => x.density === density))
    for (const k of densityKeys) if (R(c).entries.get(k)?.emit !== e.get(k)?.emit) problems.push(`부분 범위 밀도 ${density} 의 ${k} 가 밝기·계절에 따라 달라 범위 블록으로 낼 수 없습니다`);
  return { selector: `[data-density="${density}"]:not(:root)`, specificity: 0, matches: () => false, decls: new Map([...densityKeys].sort().map((k) => [k, e.get(k)!.emit] as const)) };
});

// ───── 검사 3: 대비 ─────
interface ContrastResult extends Combo {
  fg: string;
  bg: string;
  kind: 'text' | 'ui';
  ratio: number;
  min: number;
  pass: boolean;
}
const contrastResults: ContrastResult[] = [];
for (const c of combos) {
  const vals = R(c).values;
  for (const p of contrastSpec.pairs) {
    const fg = vals.get(p.fg);
    const bg = vals.get(p.bg);
    if (typeof fg !== 'string' || typeof bg !== 'string') {
      problems.push(`대비 쌍의 토큰이 없습니다: ${p.fg} / ${p.bg}`);
      continue;
    }
    const ratio = +contrastRatio(fg, bg).toFixed(2);
    const min = MIN[p.kind];
    const pass = ratio >= min;
    contrastResults.push({ ...c, fg: p.fg, bg: p.bg, kind: p.kind, ratio, min, pass });
    if (!pass) problems.push(`대비 부족 ${comboKey(c)}: ${p.fg} ${fg} on ${p.bg} ${bg} = ${ratio} (< ${min}, ${p.kind})`);
  }
}

if (problems.length) {
  console.error(`✗ design-tokens 검사 실패 (${problems.length}건)\n  ${problems.slice(0, 40).join('\n  ')}`);
  process.exit(1);
}
const worst = [...contrastResults].sort((a, b) => a.ratio / a.min - b.ratio / b.min)[0]!;
console.log(
  `✓ ${combos.length} 조합 · 대비 ${contrastResults.length}쌍 통과 (가장 빠듯한 것: ${worst.fg} on ${worst.bg} ${worst.ratio}:1 @ ${comboKey(worst)}) · 캐스케이드 ${blocks.length} 블록 일치`,
);
if (checkOnly) process.exit(0);

// ───── 출력 준비 ─────
const springsFor = (density: Density) =>
  Object.fromEntries(
    ['snappy', 'gentle', 'bouncy'].map((k) => [k, deriveSpring(R({ theme: 'light', season: 'spring', density }).values.get(`motion.spring.${k}`) as SpringSpec)]),
  ) as Record<'snappy' | 'gentle' | 'bouncy', DerivedSpring>;
const ms = (v: unknown) => parseFloat(String(v));
const motionData = {
  duration: Object.fromEntries(['instant', 'fast', 'base', 'slow', 'deliberate'].map((k) => [k, ms(base.values.get(`motion.duration.${k}`))])),
  ease: Object.fromEntries(['standard', 'enter', 'exit', 'emphasized'].map((k) => [k, base.values.get(`motion.ease.${k}`)])),
  spring: Object.fromEntries(DENSITIES.map((d) => [d, springsFor(d)])),
  press: Object.fromEntries(DENSITIES.map((d) => [d, { scale: R({ theme: 'light', season: 'spring', density: d }).values.get('motion.press.scale'), scaleIcon: R({ theme: 'light', season: 'spring', density: d }).values.get('motion.press.scaleIcon') }])),
  stagger: ms(base.values.get('motion.stagger')),
};

const primitivesData: Record<string, Record<string, string>> = {};
for (const [group, body] of Object.entries(primitive)) {
  if (group.startsWith('$')) continue;
  primitivesData[group] = Object.fromEntries(Object.entries(body as Json).filter(([k]) => !k.startsWith('$')).map(([k, v]) => [k, (v as Json).$value as string]));
}

const tokenInfo = Object.fromEntries(
  base.tokens.map((t) => {
    const ref = typeof t.original.$value === 'string' && t.original.$value.startsWith('{') ? t.original.$value : undefined;
    const layer = t.path[0] && Object.hasOwn(component, t.path[0]) ? 'component' : 'semantic';
    return [t.path.join('.'), { css: cssName(t.path), type: t.$type ?? 'unknown', layer, description: t.$description, ref }];
  }),
);

const comboData = combos.map((c) => ({
  ...c,
  values: Object.fromEntries([...R(c).values].filter(([k]) => k.startsWith('color.') || k.startsWith('type.') || k.startsWith('size.')).map(([k, v]) => [k, v])),
}));

// ───── Style Dictionary 포맷 등록 ─────
const header = (c = '//') => `${c} @tenseigo/design-tokens 가 tokens/*.json 에서 만든 파일입니다. 손으로 고치지 말고 원본을 고친 뒤 다시 빌드하세요.`;
const cssBlocks = (bs: Block[]) =>
  bs
    .map((b) => {
      const extra = b.selector === ':root[data-theme="dark"]' ? '\n  color-scheme: dark;' : b.selector === ':root' ? '\n  color-scheme: light;' : '';
      return `${b.selector} {${extra}\n${[...b.decls].map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}`;
    })
    .join('\n\n');

// 색을 <color> 로 등록해 두면 모드를 바꿀 때 값이 보간된다. <html data-ready> 가 붙은 뒤에만 건너가 첫 화면은 깜빡이지 않는다.
const literalColors = [...base.entries].filter(([k, v]) => k.startsWith('--color-') && !v.emit.startsWith('var('));
const colorProperties = [
  ...literalColors.map(([k, v]) => `@property ${k} {\n  syntax: '<color>';\n  inherits: true;\n  initial-value: ${v.emit};\n}`),
  `:root[data-ready] {\n  transition:\n${literalColors.map(([k]) => `    ${k} var(--motion-duration-deliberate) var(--motion-ease-standard)`).join(',\n')};\n}`,
].join('\n');

StyleDictionary.registerFormat({
  name: 'tenseigo/css',
  format: () =>
    `/* ${header('').trim()} */\n/* 모드는 <html> 의 data-theme(light|dark) · data-season(spring|summer|autumn|winter) · data-density(app|site|admin) 로 건다. */\n/* data-density 는 <div> 같은 부분 범위에도 걸 수 있다 — 글자·크기·스프링만 바뀌고 색은 문서 모드를 따른다. */\n\n${cssBlocks([...blocks, ...scopedDensityBlocks])}\n\n${colorProperties}\n`,
});

const typeRoles = ['display', 'title', 'headline', 'jaLine', 'body', 'label', 'caption', 'pron'];
StyleDictionary.registerFormat({
  name: 'tenseigo/tailwind',
  format: () => {
    const colorDecls = [...base.entries].filter(([k]) => k.startsWith('--color-')).map(([k, v]) => `  ${k}: ${v.emit};`);
    const lit = (k: string) => base.entries.get(k)!.emit;
    const rad = ['sm', 'md', 'lg', 'xl', 'full'].map((r) => `  --radius-${r}: ${lit(`--radius-${r}`)};`);
    const bp = ['sm', 'md', 'lg', 'xl'].map((b) => `  --breakpoint-${b}: ${lit(`--breakpoint-${b}`)};`);
    const text = typeRoles.filter((r) => r !== 'pron').flatMap((r) => {
      const n = kebab(r);
      return [
        `  --text-${n}: var(--type-${n}-size);`,
        `  --text-${n}--line-height: var(--type-${n}-line-height);`,
        `  --text-${n}--font-weight: var(--type-${n}-weight);`,
        `  --text-${n}--letter-spacing: var(--type-${n}-tracking);`,
      ];
    });
    const util = (name: string, body: string) => `@utility ${name} {\n  ${body}\n}`;
    return [
      `/* ${header('').trim()} */`,
      `/* Tailwind v4 진입 CSS 에서 @import "tailwindcss"; 다음에 가져온다. 색은 bg-surface · text-text-muted · border-border-strong 처럼, */`,
      `/* 글자는 text-title · text-ja-line, 그림자는 shadow-1~3, 곡선은 ease-standard · ease-snappy, 스프링은 spring-snappy 유틸리티로 쓴다. */`,
      '',
      '@theme static {',
      '  --color-*: initial;',
      ...colorDecls,
      '  --radius-*: initial;',
      ...rad,
      '  --breakpoint-*: initial;',
      ...bp,
      '  --font-*: initial;',
      ...['sans', 'jp', 'mono'].map((f) => `  --font-${f}: ${lit(`--font-${f}`)};`),
      `  --spacing: ${lit('--space-1')};`,
      '}',
      '',
      '@theme inline {',
      '  --shadow-*: initial;',
      ...[1, 2, 3].map((n) => `  --shadow-${n}: var(--elevation-${n});`),
      '  --text-*: initial;',
      ...text,
      '  --ease-*: initial;',
      ...['standard', 'enter', 'exit', 'emphasized'].map((e) => `  --ease-${e}: var(--motion-ease-${e});`),
      ...['snappy', 'gentle', 'bouncy'].map((s) => `  --ease-${s}: var(--motion-spring-${s});`),
      '}',
      '',
      ...['instant', 'fast', 'base', 'slow', 'deliberate'].map((d) => util(`duration-${d}`, `transition-duration: var(--motion-duration-${d});`)),
      ...['snappy', 'gentle', 'bouncy'].map((s) =>
        util(`spring-${s}`, `transition-timing-function: var(--motion-spring-${s});\n  transition-duration: var(--motion-spring-${s}-duration);`),
      ),
      '',
      cssBlocks([...blocks, ...scopedDensityBlocks]),
      '',
      colorProperties,
      '',
    ].join('\n');
  },
});

const hapticData = Object.fromEntries(['selection', 'success', 'error'].map((k) => [k, base.values.get(`haptic.${k}`)]));
const jsonData = { modes: { themes: THEMES, seasons: SEASONS, densities: DENSITIES }, primitives: primitivesData, tokens: tokenInfo, combos: comboData, motion: motionData, haptic: hapticData, contrast: contrastResults };

StyleDictionary.registerFormat({ name: 'tenseigo/json', format: () => `${JSON.stringify(jsonData, null, 2)}\n` });
StyleDictionary.registerFormat({
  name: 'tenseigo/js',
  format: () =>
    [
      `${header()}`,
      ...Object.entries(jsonData).map(([k, v]) => `export const ${k} = ${JSON.stringify(v)};`),
      '',
    ].join('\n'),
});
StyleDictionary.registerFormat({
  name: 'tenseigo/dts',
  format: () => `${header()}
export type Theme = 'light' | 'dark';
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type Density = 'app' | 'site' | 'admin';
export type SpringName = 'snappy' | 'gentle' | 'bouncy';
export type DurationName = 'instant' | 'fast' | 'base' | 'slow' | 'deliberate';
export type EaseName = 'standard' | 'enter' | 'exit' | 'emphasized';
export interface Spring {
  /** SwiftUI 정본 */
  response: number;
  dampingFraction: number;
  /** Compose · Motion stiffness = (2π/response)² */
  stiffness: number;
  /** Motion damping = 2 × dampingFraction × √stiffness */
  damping: number;
  mass: 1;
  css: { easing: string; durationMs: number };
}
export declare const modes: { themes: readonly Theme[]; seasons: readonly Season[]; densities: readonly Density[] };
/** 원시 팔레트 — 문서 표시용. 화면 코드에서 쓰지 않는다. */
export declare const primitives: Record<string, Record<string, string>>;
export declare const tokens: Record<string, { css: string; type: string; layer: 'semantic' | 'component'; description?: string; ref?: string }>;
/** 모든 모드 조합의 색·글자·크기 값 (점 경로 → 값) */
export declare const combos: Array<{ theme: Theme; season: Season; density: Density; values: Record<string, string | number> }>;
export declare const motion: {
  /** ms */
  duration: Record<DurationName, number>;
  ease: Record<EaseName, [number, number, number, number]>;
  spring: Record<Density, Record<SpringName, Spring>>;
  press: Record<Density, { scale: number; scaleIcon: number }>;
  /** ms */
  stagger: number;
};
export type HapticName = 'selection' | 'success' | 'error';
/** 진동 — ios/android 는 플랫폼 API 이름, web 은 navigator.vibrate 패턴(ms) 또는 null(없음) */
export declare const haptic: Record<HapticName, { ios: string; android: string; web: number[] | null }>;
export declare const contrast: Array<{ theme: Theme; season: Season; density: Density; fg: string; bg: string; kind: 'text' | 'ui'; ratio: number; min: number; pass: boolean }>;
`,
});

// ───── Swift ─────
const hex8 = (v: string) => {
  const [r, g, b, a] = parseColor(v);
  // 채널 0–255 · 알파 0–1 밖이면 엉뚱한 16진수나 NaN 이 소스에 박힌다
  if (![r, g, b].every((c) => Number.isFinite(c) && c >= 0 && c <= 255) || !Number.isFinite(a) || a < 0 || a > 1) throw new Error(`네이티브 출력: 색 값 범위 밖 — ${JSON.stringify(v)}`);
  // 소수 채널은 브라우저처럼 반올림한다(버림하면 CSS 와 한 단계 어긋난다)
  return { rgb: ((Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).toUpperCase().padStart(6, '0'), a: +a.toFixed(3) };
};
const colorKeys = [...base.values.keys()].filter((k) => k.startsWith('color.')).map((k) => k.slice(6));
// 네이티브 식별자: season.spring → seasonSpring. 숫자 · 이름은 모양을 확인한 뒤에만 소스에 박는다(lib/native.ts)
const ident = (k: string) => nativeIdent(k);
const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);
const px = (v: unknown, where = '숫자 토큰', units?: readonly string[]) => strictNumber(v, where, units);

// ───── Swift: 나머지 토큰 — 위 전용 타입(색 · 글자 · 간격 · 모서리 · 그림자 · 움직임 · 스프링)에 없는 것을 빠짐없이 ─────
// 값이 모든 조합에서 같으면 상수, 밀도에만 달리면 밀도를 받는 함수, 부품 색은 의미 색의 별칭(TenseigoColors 확장)으로 낸다.
// 새 토큰이 이 셋 어디에도 맞지 않으면 빌드를 멈춘다 — 조용히 빠지지 않게
// 위 전용 타입이 실제로 내는 키 — 접두어로 넓게 건너뛰면 새 토큰이 조용히 빠지므로 정확한 키만
// 간격 · 모서리 단계는 토큰에서 뽑는다 — 새 단계가 생기면 전용 타입에 저절로 들어간다
const stepsOf = (group: string) => [...base.values.keys()].filter((k) => k.startsWith(`${group}.`) && k.split('.').length === 2).map((k) => k.slice(group.length + 1));
const SPACE_STEPS = stepsOf('space').sort((a, b) => Number(a) - Number(b));
const RADIUS_STEPS = stepsOf('radius');
const SWIFT_DEDICATED = new Set([
  ...colorKeys.map((k) => `color.${k}`),
  ...typeRoles.flatMap((r) => ['size', 'lineHeight', 'weight', 'tracking'].map((p) => `type.${r}.${p}`)),
  ...['scale', 'gap', 'top', 'weight', 'tracking'].map((p) => `type.ruby.${p}`),
  ...SPACE_STEPS.map((n) => `space.${n}`),
  ...RADIUS_STEPS.map((n) => `radius.${n}`),
  ...['1', '2', '3'].map((n) => `elevation.${n}`),
  ...Object.keys(motionData.duration).map((k) => `motion.duration.${k}`),
  ...Object.keys(motionData.ease).map((k) => `motion.ease.${k}`),
  ...['snappy', 'gentle', 'bouncy'].map((k) => `motion.spring.${k}`),
  'motion.press.scale',
  'size.control',
  ...['sans', 'jp', 'mono'].map((f) => `font.${f}`),
  ...['selection', 'success', 'error'].map((h) => `haptic.${h}`),
]);
const CORE_GROUPS: Record<string, string> = { size: 'TenseigoSize', state: 'TenseigoState', icon: 'TenseigoIcon', breakpoint: 'TenseigoBreakpoint', motion: 'TenseigoMotion' };
interface SwiftRest {
  /** 정적 멤버를 둘 타입(부품 토큰은 TenseigoComponent 안 중첩 타입) */
  owner: string;
  decl: string;
}
const swiftRest = (() => {
  const out: SwiftRest[] = [];
  const colorAliases: string[] = [];
  const emittedRest = new Set<string>();
  const doc = (k: string) => {
    const d = docLine(tokenInfo[k]?.description);
    return d ? `  /// ${d}\n` : '';
  };
  const literal = (type: string, v: unknown, k: string): [string, string] => {
    switch (type) {
      case 'dimension':
        return ['CGFloat', `${px(v, k, ['px'])}`];
      case 'number':
        return ['Double', `${px(v, k)}`];
      case 'duration':
        return ['Double', `${px(v, k, ['ms']) / 1000}`];
      case 'color': {
        const { rgb, a } = hex8(v as string);
        return ['Color', `Color(tenseigoHex: 0x${rgb}${a === 1 ? '' : `, opacity: ${a}`})`];
      }
      default:
        throw new Error(`Swift 출력: ${k} 의 종류(${type})를 낼 방법이 없습니다 — build.ts 의 swiftRest 에 더하세요`);
    }
  };
  for (const t of base.tokens) {
    const k = t.path.join('.');
    const type = t.$type ?? 'unknown';
    if (SWIFT_DEDICATED.has(k)) continue;
    const group = t.path[0]!;
    // 부품 층은 TenseigoComponent 안에, 의미 층은 정해 둔 타입에 — 새 의미 그룹이 부품으로 잘못 들어가지 않게 막는다
    // 전용 타입(색 · 글자 · 그림자 · 글꼴 · 진동 · 스프링 등)이 맡는 묶음의 새 키는 그 전용 출력부에 더해야 한다
    if (/^(color|type|space|radius|elevation|font|haptic)$/.test(group) || /^motion\.(duration|ease|spring)\./.test(k))
      throw new Error(`Swift 출력: ${k} 는 전용 타입이 맡는 묶음이라 build.ts 의 Swift 전용 출력부(타입 정의와 SWIFT_DEDICATED)에 더해야 합니다`);
    const owner = tokenInfo[k]?.layer === 'component' ? `TenseigoComponent.${nativeTypeName(group)}` : Object.hasOwn(CORE_GROUPS, group) ? CORE_GROUPS[group] : undefined;
    if (!owner) throw new Error(`Swift 출력: 의미 층 ${k} 를 둘 타입이 없습니다 — build.ts 의 CORE_GROUPS 에 더하세요`);
    const name = nativeIdent(t.path.slice(1).join('.'));
    const per = combos.map((c) => JSON.stringify(R(c).values.get(k)));
    const constant = per.every((v) => v === per[0]);
    const byDensityOnly = combos.every((c) => JSON.stringify(R(c).values.get(k)) === JSON.stringify(R({ theme: 'light', season: 'spring', density: c.density }).values.get(k)));
    if (type === 'color' && !constant) {
      // 부품 색이 밝기 · 계절에 따라 바뀌는 것은 의미 색을 가리킬 때뿐이어야 한다 — 그 의미 색의 별칭으로 낸다
      const ref = /^\{color\.([\w.]+)\}$/.exec(String(tokenInfo[k]?.ref ?? ''))?.[1];
      if (!ref || !colorKeys.includes(ref)) throw new Error(`Swift 출력: ${k} 는 모드마다 달라지는데 의미 색(color.*)을 가리키지 않습니다`);
      // 참조는 기본 조합에서만 읽으므로, 어떤 모드가 이 부품 색을 다른 값으로 덮으면 별칭이 틀린다 — 모든 조합에서 같은지 확인
      for (const c of combos)
        if (JSON.stringify(R(c).values.get(k)) !== JSON.stringify(R(c).values.get(`color.${ref}`)))
          throw new Error(`Swift 출력: ${k} 가 ${comboKey(c)} 에서 color.${ref} 와 달라 별칭으로 낼 수 없습니다`);
      colorAliases.push(`${doc(k)}  public var ${nativeIdent(k)}: Color { ${ident(ref)} }`);
      emittedRest.add(k);
      continue;
    }
    if (constant) {
      const [ty, lit] = literal(type, R(combos[0]!).values.get(k), k);
      out.push({ owner, decl: `${doc(k)}  public static var ${name}: ${ty} { ${lit} }` });
    } else if (byDensityOnly) {
      const cases = DENSITIES.map((d) => `    case .${d}: ${literal(type, R({ theme: 'light', season: 'spring', density: d }).values.get(k), k)[1]}`);
      const ty = literal(type, base.values.get(k), k)[0];
      out.push({ owner, decl: `${doc(k)}  public static func ${name}(_ density: TenseigoDensity) -> ${ty} {\n    switch density {\n${cases.join('\n')}\n    }\n  }` });
    } else throw new Error(`Swift 출력: ${k} 가 밝기 · 계절에 따라 달라져 상수나 밀도 함수로 낼 수 없습니다`);
    emittedRest.add(k);
  }
  // 점 경로를 camelCase 로 접으면 서로 다른 토큰이 같은 이름이 될 수 있다(button.height.md · button.heightMd) — 컴파일 전에 막는다
  const seen = new Map<string, string>();
  for (const r of out) {
    const id = /(?:var|func) (\w+)/.exec(r.decl)?.[1];
    const key = `${r.owner}.${id}`;
    if (seen.has(key)) throw new Error(`Swift 출력: ${key} 이름이 두 토큰에서 겹칩니다`);
    seen.set(key, key);
  }
  const aliasNames = colorAliases.map((d) => /public var (\w+)/.exec(d)?.[1]);
  const clash = aliasNames.filter((n, i) => n && (aliasNames.indexOf(n) !== i || colorKeys.map(ident).includes(n)));
  if (clash.length) throw new Error(`Swift 출력: 부품 색 별칭 이름이 겹칩니다 — ${clash.join(', ')}`);
  const emitted = new Set([...SWIFT_DEDICATED, ...emittedRest]);
  const missing = base.tokens.map((t) => t.path.join('.')).filter((k) => !emitted.has(k));
  if (missing.length) throw new Error(`Swift 출력: 내지 않은 토큰이 있습니다 — ${missing.join(', ')}`);
  const byOwner = new Map<string, string[]>();
  for (const r of out) byOwner.set(r.owner, [...(byOwner.get(r.owner) ?? []), r.decl]);
  const core = [...byOwner].filter(([o]) => !o.startsWith('TenseigoComponent.'));
  const comp = [...byOwner].filter(([o]) => o.startsWith('TenseigoComponent.'));
  const fonts = ['sans', 'jp', 'mono'].map((f) => {
    const list = base.values.get(`font.${f}`);
    if (!Array.isArray(list)) throw new Error(`Swift 출력: font.${f} 가 글꼴 이름 목록이 아닙니다`);
    return `${doc(`font.${f}`)}  public static var ${nativeIdent(f)}: [String] { [${list.map((n, i) => plainString(n, `font.${f}[${i}]`)).join(', ')}] }`;
  });
  const haptics = ['selection', 'success', 'error'].map((h) => {
    const v = base.values.get(`haptic.${h}`) as { ios?: unknown };
    return `    case .${nativeIdent(h)}: ${plainString(v?.ios, `haptic.${h}.ios`)}`;
  });
  return `${core.map(([o, ds]) => `public enum ${o} {\n${ds.join('\n')}\n}`).join('\n\n')}

/// 글꼴 이름 목록(앞에서부터 있는 것을 쓴다). 웹 CSS 와 같은 목록 — 앱이 등록한 글꼴 이름은 B5 의 글꼴 등록이 맞춘다.
public enum TenseigoFontFamily {
${fonts.join('\n')}
}

/// 진동 종류. iosAPI 는 쓸 UIKit 피드백(진동 부품이 이 이름으로 고른다).
public enum TenseigoHaptic: String, CaseIterable, Sendable {
  case selection, success, error

  public var iosAPI: String {
    switch self {
${haptics.join('\n')}
    }
  }
}

/// 부품 토큰 — 부품 이름별로 묶는다(예: TenseigoComponent.Button.heightMd).
public enum TenseigoComponent {
${comp.map(([o, ds]) => `  public enum ${o.slice('TenseigoComponent.'.length)} {\n${ds.map((d) => d.replace(/^/gm, '  ')).join('\n')}\n  }`).join('\n\n')}
}

/// 부품 색 — 의미 색의 별칭이라 밝기 · 계절을 그대로 따른다.
extension TenseigoColors {
${colorAliases.join('\n')}
}
`;
})();

StyleDictionary.registerFormat({
  name: 'tenseigo/swift',
  format: () => {
    const colorCase = (c: Combo) => {
      const vals = R(c).values;
      const args = colorKeys.map((k) => {
        const { rgb, a } = hex8(vals.get(`color.${k}`) as string);
        return `${ident(k)}: Color(tenseigoHex: 0x${rgb}${a === 1 ? '' : `, opacity: ${a}`})`;
      });
      return `    case (.${c.theme}, .${c.season}, .${c.density}):\n      return TenseigoColors(\n        ${args.join(',\n        ')}\n      )`;
    };
    // 표에 없는 굵기를 조용히 기본값으로 바꾸지 않는다
    const weight = (w: number) => {
      const name = ({ 100: '.ultraLight', 200: '.thin', 300: '.light', 400: '.regular', 500: '.medium', 600: '.semibold', 700: '.bold', 800: '.heavy', 900: '.black' } as Record<number, string>)[w];
      if (!name) throw new Error(`Swift 출력: 글자 굵기 ${w} 를 낼 수 없습니다(100 단위만)`);
      return name;
    };
    const typeCase = (d: Density) => {
      const v = R({ theme: 'light', season: 'spring', density: d }).values;
      const roles = typeRoles.map(
        (r) =>
          `${r}: TenseigoTextStyle(size: ${px(v.get(`type.${r}.size`), `type.${r}.size`, ['px'])}, lineHeight: ${px(v.get(`type.${r}.lineHeight`), `type.${r}.lineHeight`, ['px'])}, weight: ${weight(v.get(`type.${r}.weight`) as number)}, trackingEm: ${px(v.get(`type.${r}.tracking`), `type.${r}.tracking`, ['em'])})`,
      );
      return `    case .${d}:\n      return TenseigoTypeScale(\n        ${roles.join(',\n        ')},\n        rubyScale: ${px(v.get('type.ruby.scale'), 'type.ruby.scale')},\n        rubyGap: ${px(v.get('type.ruby.gap'), 'type.ruby.gap', ['px'])},\n        rubyTop: ${px(v.get('type.ruby.top'), 'type.ruby.top', ['px'])},\n        rubyWeight: ${weight(v.get('type.ruby.weight') as number)},\n        rubyTrackingEm: ${px(v.get('type.ruby.tracking'), 'type.ruby.tracking', ['em'])},\n        control: ${px(v.get('size.control'), 'size.control', ['px'])}\n      )`;
    };
    const springCase = (d: Density) => {
      const s = motionData.spring[d] as Record<string, DerivedSpring>;
      return `    case .${d}:\n      return TenseigoSprings(${['snappy', 'gentle', 'bouncy'].map((k) => `${k}: .spring(response: ${s[k]!.response}, dampingFraction: ${s[k]!.dampingFraction})`).join(', ')}, pressScale: ${px((motionData.press[d] as { scale: number }).scale, 'motion.press.scale')})`;
    };
    const elev = (theme: 'light' | 'dark') =>
      [1, 2, 3]
        .map((n) => {
          const s = R({ theme, season: 'spring', density: 'app' }).values.get(`elevation.${n}`) as Shadow;
          return `TenseigoElevation(y: ${px(s.offsetY)}, blur: ${px(s.blur)}, opacity: ${parseColor(s.color)[3]})`;
        })
        .join(', ');
    const ease = (k: string) => (motionData.ease[k] as number[]).map((n) => px(n, `motion.ease.${k}`)).join(', ');
    return `${header()}
import SwiftUI

public enum TenseigoTheme: String, CaseIterable, Sendable { case light, dark }
public enum TenseigoSeason: String, CaseIterable, Sendable { case spring, summer, autumn, winter }
public enum TenseigoDensity: String, CaseIterable, Sendable { case app, site, admin }

extension Color {
  init(tenseigoHex hex: UInt32, opacity: Double = 1) {
    self.init(.sRGB, red: Double((hex >> 16) & 0xFF) / 255, green: Double((hex >> 8) & 0xFF) / 255, blue: Double(hex & 0xFF) / 255, opacity: opacity)
  }
}

/// 의미 층 색. 화면 코드는 \`TenseigoColors.resolve(theme, season, density).textMuted\` 처럼 쓴다.
public struct TenseigoColors {
${colorKeys.map((k) => `  public let ${ident(k)}: Color`).join('\n')}

  public static func resolve(_ theme: TenseigoTheme, _ season: TenseigoSeason, _ density: TenseigoDensity) -> TenseigoColors {
    switch (theme, season, density) {
${combos.map(colorCase).join('\n')}
    }
  }
}

public struct TenseigoTextStyle {
  public let size: CGFloat
  public let lineHeight: CGFloat
  public let weight: Font.Weight
  /// em 단위 자간 (size 를 곱해 kerning 으로 쓴다)
  public let trackingEm: CGFloat
}

public struct TenseigoTypeScale {
${typeRoles.map((r) => `  public let ${r}: TenseigoTextStyle`).join('\n')}
  /// 후리가나 = 본문의 이 배율
  public let rubyScale: CGFloat
  /// 후리가나와 한자 사이 틈
  public let rubyGap: CGFloat
  /// 후리가나 줄의 위 여백
  public let rubyTop: CGFloat
  public let rubyWeight: Font.Weight
  /// em 단위 후리가나 자간
  public let rubyTrackingEm: CGFloat
  /// 입력칸 높이
  public let control: CGFloat

  public static func resolve(_ density: TenseigoDensity) -> TenseigoTypeScale {
    switch density {
${DENSITIES.map(typeCase).join('\n')}
    }
  }
}

public enum TenseigoSpace {
${SPACE_STEPS.map((n) => `  public static var s${n}: CGFloat { ${px(base.values.get(`space.${n}`), `space.${n}`, ['px'])} }`).join('\n')}
}

public enum TenseigoRadius {
${RADIUS_STEPS.map((r) => `  public static var ${r}: CGFloat { ${px(base.values.get(`radius.${r}`), `radius.${r}`, ['px'])} }`).join('\n')}
}

/// 그림자는 y · blur · 투명도 세 값만 쓴다.
public struct TenseigoElevation {
  public let y: CGFloat
  public let blur: CGFloat
  public let opacity: Double

  public static func levels(_ theme: TenseigoTheme) -> [TenseigoElevation] {
    switch theme {
    case .light: return [${elev('light')}]
    case .dark: return [${elev('dark')}]
    }
  }
}

public enum TenseigoDuration {
${Object.entries(motionData.duration).map(([k, v]) => `  public static var ${ident(k)}: Double { ${px(v, `motion.duration.${k}`) / 1000} }`).join('\n')}
}

public enum TenseigoEase {
${['standard', 'enter', 'exit', 'emphasized'].map((k) => `  public static func ${k}(_ duration: Double) -> Animation { .timingCurve(${ease(k)}, duration: duration) }`).join('\n')}
}

/// 스프링 정본. 백오피스(admin)는 튕김 없는 짧은 스프링으로 바뀌고 누름 확대도 없다.
public struct TenseigoSprings {
  public let snappy: Animation
  public let gentle: Animation
  public let bouncy: Animation
  public let pressScale: CGFloat

  public static func resolve(_ density: TenseigoDensity) -> TenseigoSprings {
    switch density {
${DENSITIES.map(springCase).join('\n')}
    }
  }
}

${swiftRest}`;
  },
});

// ───── Kotlin ─────
StyleDictionary.registerFormat({
  name: 'tenseigo/kotlin',
  format: () => {
    const argb = (v: string) => {
      const { rgb, a } = hex8(v);
      return `Color(0x${Math.round(a * 255).toString(16).toUpperCase().padStart(2, '0')}${rgb})`;
    };
    const colorBranch = (c: Combo) => {
      const vals = R(c).values;
      return `      TenseigoTheme.${cap(c.theme)} to (TenseigoSeason.${cap(c.season)} to TenseigoDensity.${cap(c.density)}) -> TenseigoColors(\n        ${colorKeys.map((k) => `${ident(k)} = ${argb(vals.get(`color.${k}`) as string)}`).join(',\n        ')},\n      )`;
    };
    const weight = (w: number) => {
      const name = ({ 100: 'Thin', 200: 'ExtraLight', 300: 'Light', 400: 'Normal', 500: 'Medium', 600: 'SemiBold', 700: 'Bold', 800: 'ExtraBold', 900: 'Black' } as Record<number, string>)[w];
      if (!name) throw new Error(`Kotlin 출력: 글자 굵기 ${w} 를 낼 수 없습니다(100 단위만)`);
      return `FontWeight.${name}`;
    };
    const typeBranch = (d: Density) => {
      const v = R({ theme: 'light', season: 'spring', density: d }).values;
      return `      TenseigoDensity.${cap(d)} -> TenseigoTypeScale(\n        ${typeRoles
        .map((r) => `${r} = TenseigoTextStyle(${px(v.get(`type.${r}.size`), `type.${r}.size`, ['px'])}.sp, ${px(v.get(`type.${r}.lineHeight`), `type.${r}.lineHeight`, ['px'])}.sp, ${weight(v.get(`type.${r}.weight`) as number)}, ${px(v.get(`type.${r}.tracking`), `type.${r}.tracking`, ['em'])}.em)`)
        .join(',\n        ')},\n        rubyScale = ${px(v.get('type.ruby.scale'), 'type.ruby.scale')}f,\n        control = ${px(v.get('size.control'), 'size.control', ['px'])}.dp,\n      )`;
    };
    const springBranch = (d: Density) => {
      const s = motionData.spring[d] as Record<string, DerivedSpring>;
      return `      TenseigoDensity.${cap(d)} -> TenseigoSprings(${['snappy', 'gentle', 'bouncy'].map((k) => `${k} = TenseigoSpring(${s[k]!.dampingFraction}f, ${s[k]!.stiffness}f)`).join(', ')}, pressScale = ${(motionData.press[d] as { scale: number }).scale}f)`;
    };
    const elev = (theme: 'light' | 'dark') =>
      [1, 2, 3]
        .map((n) => {
          const s = R({ theme, season: 'spring', density: 'app' }).values.get(`elevation.${n}`) as Shadow;
          return `TenseigoElevation(${px(s.offsetY)}.dp, ${px(s.blur)}.dp, ${parseColor(s.color)[3]}f)`;
        })
        .join(', ');
    return `${header()}
package com.tenseigo.design.tokens

import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.SpringSpec
import androidx.compose.animation.core.spring
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp

enum class TenseigoTheme { Light, Dark }
enum class TenseigoSeason { Spring, Summer, Autumn, Winter }
enum class TenseigoDensity { App, Site, Admin }

/** 의미 층 색. TenseigoColors.resolve(theme, season, density).textMuted 처럼 쓴다. */
data class TenseigoColors(
${colorKeys.map((k) => `  val ${ident(k)}: Color,`).join('\n')}
) {
  companion object {
    fun resolve(theme: TenseigoTheme, season: TenseigoSeason, density: TenseigoDensity): TenseigoColors = when (theme to (season to density)) {
${combos.map(colorBranch).join('\n')}
      else -> error("unreachable")
    }
  }
}

data class TenseigoTextStyle(val size: TextUnit, val lineHeight: TextUnit, val weight: FontWeight, val letterSpacing: TextUnit)

data class TenseigoTypeScale(
${typeRoles.map((r) => `  val ${r}: TenseigoTextStyle,`).join('\n')}
  /** 후리가나 = 본문의 이 배율 */
  val rubyScale: Float,
  /** 입력칸 높이 */
  val control: Dp,
) {
  companion object {
    fun resolve(density: TenseigoDensity): TenseigoTypeScale = when (density) {
${DENSITIES.map(typeBranch).join('\n')}
    }
  }
}

object TenseigoSpace {
${['1', '2', '3', '4', '5', '6', '8', '10', '12', '16'].map((n) => `  val s${n}: Dp = ${px(base.values.get(`space.${n}`))}.dp`).join('\n')}
}

object TenseigoRadius {
${['sm', 'md', 'lg', 'xl', 'full'].map((r) => `  val ${r}: Dp = ${px(base.values.get(`radius.${r}`))}.dp`).join('\n')}
}

/** 그림자는 y · blur · 투명도 세 값만 쓴다. */
data class TenseigoElevation(val y: Dp, val blur: Dp, val opacity: Float) {
  companion object {
    fun levels(theme: TenseigoTheme): List<TenseigoElevation> = when (theme) {
      TenseigoTheme.Light -> listOf(${elev('light')})
      TenseigoTheme.Dark -> listOf(${elev('dark')})
    }
  }
}

object TenseigoDuration {
${Object.entries(motionData.duration).map(([k, v]) => `  const val ${k}: Int = ${v}`).join('\n')}
}

object TenseigoEase {
${['standard', 'enter', 'exit', 'emphasized'].map((k) => `  val ${k} = CubicBezierEasing(${(motionData.ease[k] as number[]).map((n) => `${n}f`).join(', ')})`).join('\n')}
}

/** SwiftUI (response, dampingFraction) 에서 바꾼 값: stiffness = (2π / response)², dampingRatio = dampingFraction */
data class TenseigoSpring(val dampingRatio: Float, val stiffness: Float) {
  fun <T> spec(): SpringSpec<T> = spring(dampingRatio = dampingRatio, stiffness = stiffness)
}

data class TenseigoSprings(val snappy: TenseigoSpring, val gentle: TenseigoSpring, val bouncy: TenseigoSpring, val pressScale: Float) {
  companion object {
    fun resolve(density: TenseigoDensity): TenseigoSprings = when (density) {
${DENSITIES.map(springBranch).join('\n')}
    }
  }
}
`;
  },
});

// ───── 쓰기: 기본 조합을 Style Dictionary 에 넣고 플랫폼별 포맷으로 내보낸다 ─────
await mkdir(dist, { recursive: true });
const out = new StyleDictionary({
  tokens: comboSource({ theme: 'light', season: 'spring', density: 'app' }),
  usesDtcg: true,
  log: sdLog,
  platforms: {
    css: { buildPath: `${dist}/`, files: [{ destination: 'tokens.css', format: 'tenseigo/css' }, { destination: 'theme.css', format: 'tenseigo/tailwind' }] },
    js: {
      buildPath: `${dist}/`,
      files: [
        { destination: 'tokens.js', format: 'tenseigo/js' },
        { destination: 'tokens.d.ts', format: 'tenseigo/dts' },
        { destination: 'tokens.json', format: 'tenseigo/json' },
      ],
    },
    ios: { buildPath: `${dist}/`, files: [{ destination: 'Tokens.swift', format: 'tenseigo/swift' }] },
    android: { buildPath: `${dist}/`, files: [{ destination: 'Tokens.kt', format: 'tenseigo/kotlin' }] },
  },
});
await out.buildAllPlatforms();
const files = await readdir(dist);
console.log(`✓ dist/ ${files.sort().join(' · ')}`);
// Swift 패키지(맨 위 Package.swift)는 git 에 올라간 소스만 읽으므로 같은 파일을 ios/ 에도 둔다 — 손으로 고치지 않는다
const swiftTarget = join(root, '..', 'ios', 'Sources', 'TenseigoTokens', 'Tokens.swift');
await mkdir(dirname(swiftTarget), { recursive: true });
// 자리에 심볼릭 링크가 있으면 링크를 따라 다른 파일에 쓰지 않도록 먼저 지운다(rm 은 링크 자체만 지운다)
await rm(swiftTarget, { force: true });
await copyFile(join(dist, 'Tokens.swift'), swiftTarget);
console.log('✓ ios/Sources/TenseigoTokens/Tokens.swift');
