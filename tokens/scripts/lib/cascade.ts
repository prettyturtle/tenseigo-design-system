/**
 * 모드별 CSS 블록을 만들고, 그 블록들이 실제 CSS 캐스케이드에서 모든 모드 조합에 맞는 값을 내는지 흉내 내어 검사한다.
 * 모드는 문서 단위(<html> 의 data-theme · data-season · data-density)로만 건다 — 중첩 범위는 지원하지 않는다.
 */
export const THEMES = ['light', 'dark'] as const;
export const SEASONS = ['spring', 'summer', 'autumn', 'winter'] as const;
export const DENSITIES = ['app', 'site', 'admin'] as const;
export type Theme = (typeof THEMES)[number];
export type Season = (typeof SEASONS)[number];
export type Density = (typeof DENSITIES)[number];
export interface Combo {
  theme: Theme;
  season: Season;
  density: Density;
}

/** CSS 이름 → { emit: 출력할 값(var() 참조 포함), resolved: 끝까지 푼 값 } */
export type Entries = Map<string, { emit: string; resolved: string }>;

export interface Block {
  selector: string;
  specificity: number;
  matches: (c: Combo) => boolean;
  decls: Map<string, string>;
}

export const comboKey = (c: Combo) => `${c.theme}/${c.season}/${c.density}`;

export function allCombos(): Combo[] {
  return THEMES.flatMap((theme) => SEASONS.flatMap((season) => DENSITIES.map((density) => ({ theme, season, density }))));
}

export function buildBlocks(resolve: (c: Combo) => Entries): Block[] {
  const base: Combo = { theme: 'light', season: 'spring', density: 'app' };
  const combos = allCombos();
  const diffKeys = (pairs: [Combo, Combo][]) => {
    const keys = new Set<string>();
    for (const [a, b] of pairs) {
      const ea = resolve(a);
      const eb = resolve(b);
      // 출력 문자열로 비교한다: var() 참조는 <html> 에서 다시 계산되므로 모드 블록에 되풀이할 필요가 없다.
      for (const [k, v] of ea) if (eb.get(k)?.emit !== v.emit) keys.add(k);
    }
    return keys;
  };
  const pick = (c: Combo, keys: Set<string>) => {
    const e = resolve(c);
    return new Map([...keys].sort().map((k) => [k, e.get(k)!.emit] as const));
  };

  const blocks: Block[] = [];
  blocks.push({
    selector: ':root',
    specificity: 10,
    matches: () => true,
    decls: new Map([...resolve(base)].map(([k, v]) => [k, v.emit] as const)),
  });

  const kTheme = diffKeys(combos.filter((c) => c.theme === 'dark').map((c) => [c, { ...c, theme: 'light' }]));
  blocks.push({
    selector: ':root[data-theme="dark"]',
    specificity: 20,
    matches: (c) => c.theme === 'dark',
    decls: pick({ ...base, theme: 'dark' }, kTheme),
  });

  for (const season of SEASONS.filter((s) => s !== 'spring')) {
    const k = diffKeys(combos.filter((c) => c.season === season).map((c) => [c, { ...c, season: 'spring' }]));
    blocks.push({
      selector: `:root[data-season="${season}"]`,
      specificity: 20,
      matches: (c) => c.season === season,
      decls: pick({ ...base, season }, k),
    });
    blocks.push({
      selector: `:root[data-theme="dark"][data-season="${season}"]`,
      specificity: 30,
      matches: (c) => c.season === season && c.theme === 'dark',
      decls: pick({ ...base, season, theme: 'dark' }, k),
    });
  }

  for (const density of DENSITIES.filter((d) => d !== 'app')) {
    const k = diffKeys(combos.filter((c) => c.density === density).map((c) => [c, { ...c, density: 'app' }]));
    blocks.push({
      selector: `:root[data-density="${density}"]`,
      specificity: 20,
      matches: (c) => c.density === density,
      decls: pick({ ...base, density }, k),
    });
    blocks.push({
      selector: `:root[data-theme="dark"][data-density="${density}"]`,
      specificity: 30,
      matches: (c) => c.density === density && c.theme === 'dark',
      decls: pick({ ...base, density, theme: 'dark' }, k),
    });
  }
  return blocks.filter((b) => b.decls.size > 0);
}

/** 블록을 CSS 규칙대로 쌓아(구체성 → 순서) 한 조합의 최종 값을 낸다. var() 는 같은 맵 안에서 푼다. */
export function simulate(blocks: Block[], c: Combo): Map<string, string> {
  const applied = blocks
    .map((b, order) => ({ b, order }))
    .filter(({ b }) => b.matches(c))
    .sort((x, y) => x.b.specificity - y.b.specificity || x.order - y.order);
  const raw = new Map<string, string>();
  for (const { b } of applied) for (const [k, v] of b.decls) raw.set(k, v);
  const out = new Map<string, string>();
  const solve = (k: string, depth = 0): string => {
    if (depth > 20) throw new Error(`var() 순환: ${k}`);
    const v = raw.get(k);
    if (v === undefined) throw new Error(`정의되지 않은 변수: ${k}`);
    return v.replace(/var\((--[\w-]+)\)/g, (_, name: string) => solve(name, depth + 1));
  };
  for (const k of raw.keys()) out.set(k, solve(k));
  return out;
}

export function verifyCascade(blocks: Block[], resolve: (c: Combo) => Entries): string[] {
  const errors: string[] = [];
  for (const c of allCombos()) {
    const got = simulate(blocks, c);
    for (const [k, v] of resolve(c)) {
      if (got.get(k) !== v.resolved) errors.push(`${comboKey(c)} ${k}: 기대 ${v.resolved}, 캐스케이드 결과 ${got.get(k)}`);
    }
  }
  return errors;
}
