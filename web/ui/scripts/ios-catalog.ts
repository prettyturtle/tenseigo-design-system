/**
 * 카탈로그 앱의 부품 목록 자료 — 계약(분류 · 한 줄 설명) + 문서 사이트의 분류 이름 · 묶음 + SwiftUI 진행표(단계 · 상태 · Swift 이름)를 한 파일로.
 *   ios/Catalog/Resources/catalog.json
 * 계약 · 진행표 · 문서 사이트 묶음 · 페이지 순서(meta.order)를 고치면 다시 돌린다. web/ui/test/ios-catalog.test.ts 가 어긋남을 잡는다.
 * 실행: pnpm --filter @tenseigo/ui ios-catalog
 */
import { existsSync, readdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGE_GROUPS } from '../../../site/src/kit/groups.ts';
import { CATEGORIES } from '../../../site/src/kit/types.ts';

const repo = join(import.meta.dirname, '../../../');
export const OUTPUT = 'ios/Catalog/Resources/catalog.json';

interface Component {
  name: string;
  summary: string;
  step: string;
  status: string;
  swift: string;
  note: string;
}

const walk = (dir: string): string[] =>
  readdirSync(join(repo, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : e.name.endsWith('.contract.json') ? [`${dir}/${e.name}`] : []));

/** 진행표 한 줄 — ios-progress 테스트와 같은 꼴 */
type Progress = Pick<Component, 'step' | 'status' | 'swift' | 'note'>;
export function progressRows(doc: string): Map<string, Progress> {
  const rows = new Map<string, Progress>();
  for (const m of doc.matchAll(/^\| ([A-Z]\w*) \| ([\w-]+) \| ([^\s|]+) \| ([^|\n]+?) \| ([^|\n]+?) \| ([^|\n]*?) ?\|$/gm)) {
    rows.set(m[1]!, { step: m[3]!, status: m[4]!.trim(), swift: m[5]!.trim(), note: m[6]!.trim() });
  }
  return rows;
}

/** 문서 사이트 페이지의 순서(meta.order) — 사이트 옆 메뉴는 이 값, 같으면 이름순. 페이지가 없는 부품은 맨 뒤 */
function pageOrder(category: string, name: string): number {
  const file = join(repo, `site/src/pages/${category}/${name}.page.tsx`);
  if (!existsSync(file)) return Number.POSITIVE_INFINITY;
  const m = /^\s*order:\s*(-?\d+(?:\.\d+)?)\s*,/m.exec(readFileSync(file, 'utf8'));
  return m ? Number(m[1]) : Number.POSITIVE_INFINITY;
}

// 로케일과 상관없이 같은 순서 — 코드 단위 비교
const byName = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

export function generateIosCatalog(): string {
  const progress = progressRows(readFileSync(join(repo, 'ios/PROGRESS.md'), 'utf8'));
  const byCategory = new Map<string, Component[]>();
  for (const file of walk('web/ui/src')) {
    const c = JSON.parse(readFileSync(join(repo, file), 'utf8')) as { name: string; category: string; summary: string };
    const p = progress.get(c.name);
    if (!p) throw new Error(`ios-catalog: 진행표(ios/PROGRESS.md)에 ${c.name} 줄이 없습니다`);
    if (typeof c.summary !== 'string' || !c.summary) throw new Error(`ios-catalog: ${c.name} 계약에 summary 가 없습니다`);
    byCategory.set(c.category, [...(byCategory.get(c.category) ?? []), { name: c.name, summary: c.summary, ...p }]);
  }
  const known = new Set(CATEGORIES.map((c) => c.id as string));
  for (const id of byCategory.keys()) if (!known.has(id)) throw new Error(`ios-catalog: 문서 사이트에 없는 분류 — ${id}`);

  const categories = CATEGORIES.filter((c) => byCategory.has(c.id)).map((c) => {
    const order = (x: Component) => pageOrder(c.id, x.name);
    const items = new Map(byCategory.get(c.id)!.sort((a, b) => order(a) - order(b) || byName(a.name, b.name)).map((x) => [x.name, x]));
    // 문서 사이트 옆 메뉴와 같은 묶음 · 순서(묶음 안은 groups.ts 순서, 묶음 밖은 페이지 order → 이름). 묶음에 없는 부품은 「그 밖」
    const groups = (PAGE_GROUPS[c.id] ?? []).map((g) => ({ label: g.label, components: g.titles.flatMap((t) => (items.has(t) ? [items.get(t)!] : [])) }));
    const placed = new Set(groups.flatMap((g) => g.components.map((x) => x.name)));
    const rest = [...items.values()].filter((x) => !placed.has(x.name));
    if (rest.length) groups.push({ label: groups.length ? '그 밖' : '', components: rest });
    return { id: c.id, title: c.ko, groups: groups.filter((g) => g.components.length) };
  });
  return `${JSON.stringify({ categories }, null, 2)}\n`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) {
  writeFileSync(join(repo, OUTPUT), generateIosCatalog());
  console.log(`✓ ${OUTPUT}`);
}
