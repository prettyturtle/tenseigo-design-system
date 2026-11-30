import type { ComponentType } from 'react';
import { CATEGORIES, type CategoryId, type PageMeta } from './types.ts';

/*
 * 문서 페이지를 파일에서 자동으로 모은다 — 공유 레지스트리 파일이 없으므로 여러 사람이 동시에 페이지를 더해도 충돌하지 않는다.
 * 규칙: src/pages/<분류>/<부품이름>.page.tsx 가 `export const meta` 와 `export default` 컴포넌트를 내보낸다.
 */
const metas = import.meta.glob<PageMeta>('../pages/**/*.page.tsx', { eager: true, import: 'meta' });
const components = import.meta.glob<ComponentType>('../pages/**/*.page.tsx', { eager: true, import: 'default' });

export interface DocPage {
  meta: PageMeta;
  /** URL 조각 — 파일 이름을 kebab-case 로 (IconButton → icon-button) */
  slug: string;
  /** 파일이 놓인 폴더 */
  folder: string;
  file: string;
  path: string;
  Component: ComponentType;
}

const kebab = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

export const pages: DocPage[] = Object.entries(metas)
  .map(([file, meta]) => {
    const m = /pages\/([^/]+)\/([^/]+)\.page\.tsx$/.exec(file);
    const folder = m?.[1] ?? '';
    const slug = kebab(m?.[2] ?? '');
    return { meta, slug, folder, file, path: `/${meta.category}/${slug}`, Component: components[file]! };
  })
  .sort((a, b) => a.meta.order - b.meta.order || a.meta.title.localeCompare(b.meta.title));

export const findPage = (category: string, slug: string) => pages.find((p) => p.meta.category === category && p.slug === slug);

export const pagesByCategory = CATEGORIES.map((c) => ({ ...c, pages: pages.filter((p) => p.meta.category === c.id) })).filter((c) => c.pages.length > 0);

export const categoryLabel = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)?.label ?? id;
