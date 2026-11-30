// 쓰는 앱의 AI 가 읽는 AI-GUIDE.md 는 버전마다 그대로 배포된다 — 부품 이름을 바꾸면 없는 부품을 찾게 되므로 여기서 묶는다
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ui = fileURLToPath(new URL('../', import.meta.url));
const guide = readFileSync(`${ui}AI-GUIDE.md`, 'utf8');
const categories = readdirSync(`${ui}src`, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);

describe('AI-GUIDE.md', () => {
  it('예시로 든 부품 이름이 모두 있다', () => {
    const names = [...new Set([...guide.matchAll(/`([A-Z][A-Za-z]+)`/g)].map((m) => m[1]!))];
    expect(names.length).toBeGreaterThan(0);
    for (const n of names) expect(categories.some((c) => existsSync(`${ui}src/${c}/${n}.tsx`)), `${n} 부품이 없음`).toBe(true);
  });

  it('가져오기 경로가 모두 풀린다', () => {
    const paths = [...guide.matchAll(/'@tenseigo\/ui\/([\w-]+)\/(\w+)'/g)];
    expect(paths.length).toBeGreaterThan(0);
    for (const [, cat, name] of paths) expect(existsSync(`${ui}src/${cat}/${name}.tsx`), `${cat}/${name}`).toBe(true);
  });

  it('앱에 붙이는 연결 한 줄이 README · 시작하기 페이지와 같다', () => {
    const line = /```md\n(.+)\n```/.exec(guide)![1]!;
    const repo = `${ui}../../`;
    expect(readFileSync(`${repo}README.md`, 'utf8')).toContain(`\n${line}\n`);
    const page = readFileSync(`${repo}site/src/pages/foundations/GettingStarted.page.tsx`, 'utf8');
    const literal = /const AI_GUIDE_LINE =\s*("(?:[^"\\]|\\.)*");/.exec(page)![1]!;
    expect(JSON.parse(literal)).toBe(line);
  });

  it('이슈 제목 머리말이 AGENTS.md 의 관리자 절차와 같다', () => {
    expect(guide).toContain('`[개선 요청] <한 줄 요약>`');
    expect(readFileSync(`${ui}../../AGENTS.md`, 'utf8')).toContain('「[개선 요청]」 이슈');
  });

  it('가리키는 DESIGN.md 장 제목이 있다', () => {
    const design = readFileSync(`${ui}../../DESIGN.md`, 'utf8');
    expect(guide).toContain('5장 「컴포넌트 목록」');
    expect(design).toMatch(/^## 5\. 컴포넌트$/m);
    expect(design).toMatch(/^### 컴포넌트 목록$/m);
    expect(guide).toContain('3장 토큰');
    expect(design).toMatch(/^## 3\. 토큰/m);
  });
});
