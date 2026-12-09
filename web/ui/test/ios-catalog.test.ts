import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { generateIosCatalog, OUTPUT, progressRows } from '../scripts/ios-catalog.ts';

// 카탈로그 앱의 부품 목록(catalog.json)이 계약 · 진행표 · 문서 사이트 묶음과 같은지, 앱 코드가 그 모양을 읽는지 — 어긋나면 pnpm --filter @tenseigo/ui ios-catalog
const repo = new URL('../../../', import.meta.url);
const read = (p: string) => readFileSync(new URL(p, repo), 'utf8');
const walk = (dir: string): string[] =>
  readdirSync(new URL(dir, repo), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : e.name.endsWith('.contract.json') ? [`${dir}/${e.name}`] : []));

interface Item {
  name: string;
  status: string;
  step: string;
  [k: string]: string;
}
interface Catalog {
  categories: { id: string; groups: { label: string; components: Item[] }[] }[];
}

describe('카탈로그 부품 목록(ios/Catalog/Resources/catalog.json)', () => {
  const generated = generateIosCatalog();
  const catalog = JSON.parse(generated) as Catalog;
  const items = catalog.categories.flatMap((c) => c.groups.flatMap((g) => g.components));

  it('생성기 결과와 같다', () => {
    expect(read(OUTPUT), '낡았습니다 — pnpm --filter @tenseigo/ui ios-catalog').toBe(generated);
  });

  it('계약마다 정확히 한 번, 상태 · 단계는 진행표 그대로', () => {
    const names = items.map((x) => x.name);
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
    expect(names.length).toBe(walk('web/ui/src').length);
    const progress = progressRows(read('ios/PROGRESS.md'));
    for (const x of items) expect([x.status, x.step], x.name).toEqual([progress.get(x.name)?.status, progress.get(x.name)?.step]);
  });

  it('분류 안 묶음 이름이 겹치지 않는다(앱이 묶음 이름으로 구별한다)', () => {
    for (const c of catalog.categories) {
      const labels = c.groups.map((g) => g.label);
      expect(labels.filter((l, i) => labels.indexOf(l) !== i), c.id).toEqual([]);
    }
  });

  it('앱의 Component 구조체가 읽는 칸 = 목록의 칸(이름이 어긋나면 앱이 목록을 통째로 못 읽는다)', () => {
    const swift = read('ios/Catalog/Sources/CatalogIndex.swift');
    const body = /struct Component\b[^{]*\{([\s\S]*?)\n {2}\}/.exec(swift)?.[1] ?? '';
    const fields = [...body.matchAll(/^\s*let (\w+): String$/gm)].map((m) => m[1]).sort();
    expect(fields.length).toBeGreaterThan(3);
    for (const x of items) expect(Object.keys(x).sort(), x.name).toEqual(fields);
  });

  it('「있음」인 부품은 카탈로그 페이지가 등록돼 있다(Pages.swift 의 ComponentPages)', () => {
    // ComponentPages 본문만 — 주석이나 다른 switch 의 같은 글자에 걸리지 않게
    const pages = /enum ComponentPages\b[^{]*\{([\s\S]*?)\n\}/.exec(read('ios/Catalog/Sources/Pages.swift'))?.[1] ?? '';
    expect(pages).toContain('switch name');
    for (const x of items.filter((i) => i.status === '있음')) expect(pages, `${x.name} 페이지를 ComponentPages 에`).toContain(`case "${x.name}"`);
  });

  it('UI 테스트의 기초 페이지 목록 = 앱의 FoundationTopic(앱 모듈을 가져올 수 없어 두 곳에 적는다)', () => {
    const cases = /enum FoundationTopic\b[^{]*\{\s*case ([^\n]+)/.exec(read('ios/Catalog/Sources/Pages.swift'))?.[1]?.split(',').map((x) => x.trim());
    const listed = /static let foundations = \[([^\]]*)\]/.exec(read('ios/Catalog/UITests/CatalogPagesUITests.swift'))?.[1]?.match(/"(\w+)"/g)?.map((x) => x.slice(1, -1));
    expect(cases?.length).toBeGreaterThan(5);
    expect(listed).toEqual(cases);
  });

  it('진행표 줄 읽기 — 형식이 맞는 줄만, 칸 공백은 걷는다', () => {
    const rows = progressRows(['| 부품 | 분류 | 단계 | 상태 | Swift | 비고 |', '| Badge | feedback | D1 | 아직 | TBadge |  |', '| Footer | marketing | — | 해당 없음 | — | 사이트 전용 |', '| Broken | x | D1 | 아직 | TBroken ', 'x'].join('\n'));
    expect([...rows.keys()]).toEqual(['Badge', 'Footer']);
    expect(rows.get('Footer')).toEqual({ step: '—', status: '해당 없음', swift: '—', note: '사이트 전용' });
  });
});
