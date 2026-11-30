import { describe, expect, it } from 'vitest';
import { pages } from '../src/kit/pages.ts';
import { CATEGORIES } from '../src/kit/types.ts';

const ids = new Set<string>(CATEGORIES.map((c) => c.id));

describe('문서 페이지 자동 수집', () => {
  it('페이지가 모인다', () => expect(pages.length).toBeGreaterThan(0));
  for (const p of pages) {
    describe(p.file, () => {
      it('meta 모양이 맞다', () => {
        expect(p.meta.title, 'title').toBeTruthy();
        expect(p.meta.description.length, 'description').toBeGreaterThan(10);
        expect(['stable', 'beta', 'draft']).toContain(p.meta.status);
        expect(Number.isFinite(p.meta.order), 'order').toBe(true);
      });
      it('meta.category 가 알려진 분류이고 폴더와 같다', () => {
        expect(ids.has(p.meta.category)).toBe(true);
        expect(p.folder).toBe(p.meta.category);
      });
      it('기본 내보내기가 컴포넌트다', () => expect(typeof p.Component).toBe('function'));
    });
  }
  it('주소(분류/이름)가 겹치지 않는다', () => {
    const paths = pages.map((p) => p.path);
    expect(new Set(paths).size).toBe(paths.length);
  });
});

describe('옆 메뉴 묶음', () => {
  it('묶음이 있는 분류의 페이지는 모두 어느 묶음에 들어 있다 (「그 밖」 없음 — 새 페이지는 kit/groups.ts 에도 적는다)', async () => {
    const { PAGE_GROUPS, groupPages } = await import('../src/kit/groups.ts');
    for (const c of CATEGORIES) {
      if (!PAGE_GROUPS[c.id]) continue;
      const groups = groupPages(c.id, pages.filter((p) => p.meta.category === c.id));
      expect(groups.map((g) => g.label), c.id).not.toContain('그 밖');
    }
  });
  it('묶음 목록의 이름은 실제 페이지다', async () => {
    const { PAGE_GROUPS } = await import('../src/kit/groups.ts');
    const titles = new Set(pages.map((p) => `${p.meta.category}/${p.meta.title}`));
    for (const [cat, groups] of Object.entries(PAGE_GROUPS)) for (const g of groups ?? []) for (const t of g.titles) expect(titles.has(`${cat}/${t}`), `${cat}/${t}`).toBe(true);
  });
});
