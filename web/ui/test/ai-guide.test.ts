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

  it('계약이 있는 부품과 관리 화면 부품은 모두 DESIGN.md 「컴포넌트 목록」에 제 항목이 있다', () => {
    const design = readFileSync(`${ui}../../DESIGN.md`, 'utf8');
    const start = design.indexOf('\n### 컴포넌트 목록\n');
    expect(start).toBeGreaterThan(0);
    const lines = design.slice(start, design.indexOf('\n### ', start + 1)).split('\n');
    // 다른 항목의 설명에 이름만 나온 것은 항목으로 치지 않는다 — 표는 첫 칸만((넓힘) 행 제외), 나열 줄은 괄호 설명을 지운 뒤
    const itemText = lines.map((l) => {
      if (l.startsWith('|')) {
        const first = l.split('|')[1]!.trim();
        return first.startsWith('(') ? '' : first;
      }
      let t = l;
      for (let prev = ''; prev !== t; ) [prev, t] = [t, t.replace(/\([^()]*\)/g, '')];
      return t;
    });
    const listed = new Set(itemText.flatMap((t) => t.match(/[A-Z][A-Za-z0-9]*/g) ?? []));
    const names = categories.flatMap((c) =>
      readdirSync(`${ui}src/${c}`).filter((f) => f.endsWith('.contract.json')).map((f) => f.replace('.contract.json', '')),
    );
    // 관리 화면 부품은 웹 전용이라 계약이 없다 — 파일 이름으로 모은다
    names.push(...readdirSync(`${ui}src/backoffice`).filter((f) => /^[A-Z]\w*\.tsx$/.test(f)).map((f) => f.slice(0, -4)));
    expect(names.length).toBeGreaterThan(200);
    expect(names.filter((n) => !listed.has(n)), '목록에 제 항목이 없는 부품').toEqual([]);
  });
});
