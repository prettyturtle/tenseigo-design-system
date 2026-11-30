import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { history, NEXT, releases, type ChangeItem } from '../src/changelog/entries.ts';

const pagesDir = join(import.meta.dirname, '../src/pages');
const kebab = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const paths = new Set(['/changelog']);
for (const d of readdirSync(pagesDir, { withFileTypes: true }))
  if (d.isDirectory())
    for (const f of readdirSync(join(pagesDir, d.name))) if (f.endsWith('.page.tsx')) paths.add(`/${d.name}/${kebab(f.replace('.page.tsx', ''))}`);

const pkgVersion = (dir: string) => (JSON.parse(readFileSync(join(import.meta.dirname, '../..', dir, 'package.json'), 'utf8')) as { version: string }).version;
const semver = /^\d+\.\d+\.\d+(?:-[\w.]+)?$/;
const cmp = (a: string, b: string) => {
  const [x, y] = [a, b].map((v) => v.split(/[.-]/).slice(0, 3).map(Number));
  return x![0]! - y![0]! || x![1]! - y![1]! || x![2]! - y![2]!;
};

function checkItems(where: string, items: ChangeItem[]) {
  expect(items.length, `${where}: 항목이 없음`).toBeGreaterThan(0);
  for (const i of items) {
    expect(['added', 'changed', 'fixed', 'removed']).toContain(i.type);
    expect(i.text.length).toBeGreaterThan(5);
    if (i.page) expect(paths.has(i.page), `${where} ${i.page}`).toBe(true);
  }
}

describe('변경 기록 — 버전', () => {
  it('「다음 버전」 은 맨 위에 하나만, 날짜 없이', () => {
    const next = releases.filter((r) => r.version === NEXT);
    expect(next.length).toBeLessThanOrEqual(1);
    if (next.length) {
      expect(releases[0]!.version).toBe(NEXT);
      expect(next[0]!.date).toBeUndefined();
    }
  });
  it('나간 버전은 semver · 날짜 YYYY-MM-DD, 최신이 위, 겹치지 않음', () => {
    const done = releases.filter((r) => r.version !== NEXT);
    for (const r of done) {
      expect(r.version).toMatch(semver);
      expect(r.date, r.version).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    for (let i = 1; i < done.length; i++) expect(cmp(done[i - 1]!.version, done[i]!.version), `${done[i - 1]!.version} 이 ${done[i]!.version} 보다 위`).toBeGreaterThan(0);
  });
  it('맨 위에 나간 버전이 패키지 버전과 같다 (버전을 올리면 변경 기록에도 찍힌다)', () => {
    const latest = releases.find((r) => r.version !== NEXT)!;
    expect(latest.version).toBe(pkgVersion('web/ui'));
    expect(latest.version).toBe(pkgVersion('tokens'));
  });
  it('항목마다 종류 · 한 줄 설명, page 는 실제 문서 주소', () => {
    for (const r of releases) checkItems(r.version, r.items);
  });
});

describe('변경 기록 — 0.1.0 이전', () => {
  it('날짜는 YYYY-MM-DD, 최신이 위, 겹치지 않음', () => {
    const dates = history.map((d) => d.date);
    for (const d of dates) expect(d).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect([...dates].sort().reverse()).toEqual(dates);
    expect(new Set(dates).size).toBe(dates.length);
  });
  it('항목마다 종류 · 한 줄 설명, page 는 실제 문서 주소', () => {
    for (const day of history) checkItems(day.date, day.items);
  });
});
