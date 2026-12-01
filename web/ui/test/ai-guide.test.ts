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
    const listed = listedNames();
    const names = categories.flatMap((c) =>
      readdirSync(`${ui}src/${c}`).filter((f) => f.endsWith('.contract.json')).map((f) => f.replace('.contract.json', '')),
    );
    // 관리 화면 부품은 웹 전용이라 계약이 없다 — 파일 이름으로 모은다
    names.push(...readdirSync(`${ui}src/backoffice`).filter((f) => /^[A-Z]\w*\.tsx$/.test(f)).map((f) => f.slice(0, -4)));
    expect(names.length).toBeGreaterThan(200);
    expect(names.filter((n) => !listed.has(n)), '목록에 제 항목이 없는 부품').toEqual([]);
  });

  it('DESIGN.md 「컴포넌트 목록」의 부품 이름은 실제 부품 파일이나 내보낸 이름이다', () => {
    const real = new Set<string>();
    for (const c of categories) {
      for (const f of readdirSync(`${ui}src/${c}`).filter((f) => /\.tsx?$/.test(f))) {
        real.add(f.replace(/\.tsx?$/, ''));
        const src = readFileSync(`${ui}src/${c}/${f}`, 'utf8');
        for (const m of src.matchAll(/export (?:default )?(?:function|const|class) (\w+)/g)) real.add(m[1]!);
      }
    }
    // 항목 이름에 더해, 설명 괄호 안에 든 부품 꼴 이름(대문자 마디 둘 이상 — FieldFrame · LineChart)도 본다
    const inProse = sectionLines().flatMap((l) => l.match(/\b[A-Z][a-z0-9]+(?:[A-Z][A-Za-z0-9]*)+\b/g) ?? []);
    expect([...new Set([...listedNames(), ...inProse])].filter((n) => !real.has(n)), '없는 부품 이름').toEqual([]);
  });

  // npm 에 실려 쓰는 앱의 AI 가 읽는 글 — diff 에서 안 보이는 글자나 렌더하면 숨는 구문으로 지시가 들어오지 않게
  const repo = `${ui}../../`;
  const agentRead = [
    'DESIGN.md',
    'web/ui/AI-GUIDE.md',
    'README.md',
    'web/ui/README.md',
    'tokens/README.md',
    'web/ui/CHANGELOG.md',
    'tokens/CHANGELOG.md',
    ...readdirSync(`${repo}.changeset`).filter((f) => f.endsWith('.md')).map((f) => `.changeset/${f}`),
    ...categories.flatMap((c) =>
      readdirSync(`${ui}src/${c}`).filter((f) => f.endsWith('.contract.json')).map((f) => `web/ui/src/${c}/${f}`),
    ),
  ];
  // 서식 · 기본 무시 · 사설 · 미배정 문자, 줄 · 문단 구분, 제어 문자 — 그림 문자 바로 뒤 이모지 표시(U+FE0F)만 허용
  const hidden = /(?!(?<=\p{Extended_Pictographic})\uFE0F)[\p{Cf}\p{Default_Ignorable_Code_Point}\p{Co}\p{Cn}\p{Zl}\p{Zp}\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/u;
  it.each(agentRead)('%s 에 숨은 글자 · 숨는 구문이 없다', (file) => {
    const text = readFileSync(`${repo}${file}`, 'utf8');
    expect(hidden.exec(text)?.index, '숨은 글자 위치').toBeUndefined();
    expect(text.includes('<!--'), 'HTML 주석').toBe(false);
    expect(/^\s{0,3}\[[^\]]*\]:/m.test(text), '링크 참조 정의([//]: # 주석)').toBe(false);
    expect(/<[!?]/.test(text), 'HTML 선언 · 처리 지시').toBe(false);
    expect(/&#x?[0-9a-f]+;/i.test(text), '숫자 문자 참조').toBe(false);
  });
});

function sectionLines(): string[] {
  const design = readFileSync(`${ui}../../DESIGN.md`, 'utf8');
  const start = design.indexOf('\n### 컴포넌트 목록\n');
  expect(start).toBeGreaterThan(0);
  return design.slice(start, design.indexOf('\n### ', start + 1)).split('\n');
}

/** 「컴포넌트 목록」의 항목 이름 — 다른 항목의 설명에 이름만 나온 것은 치지 않는다. 표는 첫 칸만(「(…)」 로 시작하는 넓힘 · 기본 문구 · 부품이 아닌 것 행 제외), 나열 줄은 괄호 설명을 지운 뒤 */
function listedNames(): Set<string> {
  const itemText = sectionLines().map((l) => {
    if (l.startsWith('|')) {
      const first = l.split('|')[1]!.trim();
      return first.startsWith('(') ? '' : first;
    }
    let t = l;
    for (let prev = ''; prev !== t; ) [prev, t] = [t, t.replace(/\([^()]*\)/g, '')];
    return t;
  });
  return new Set(itemText.flatMap((t) => t.match(/[A-Z][A-Za-z0-9]*/g) ?? []));
}
