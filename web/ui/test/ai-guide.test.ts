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

  // npm 에 실려 쓰는 앱의 AI 가 읽는 마크다운 — diff 에서 안 보이는 글자나 렌더하면 숨는 구문으로 지시가 들어오지 않게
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
  ];
  it.each(agentRead)('%s 에 숨은 글자 · 숨는 구문이 없다', (file) => {
    expect(hidingProblems(readFileSync(`${repo}${file}`, 'utf8'))).toEqual([]);
  });

  // 부품 주석(.d.ts) · 계약 · 토큰 · 스키마 · 그림 · 빌드 스크립트가 써 넣는 글과 빌드된 배포물도 AI 가 읽는다 — 코드라 구문(<, &)이 흔하니 글자만 본다
  // 점으로 시작하는 경로(로컬 도구 상태 등 git 이 무시하는 것)는 배포되지 않는다
  const walk = (dir: string, keep: RegExp) =>
    readdirSync(`${repo}${dir}`, { recursive: true, encoding: 'utf8' })
      .filter((f) => keep.test(f) && !/(^|\/)\./.test(f))
      .map((f) => `${dir}/${f}`);
  // 빌드 산출물만 없을 수 있다(빌드 전에 이 파일만 돌릴 때). CI 는 turbo 가 ui#build 뒤에 돌리므로 있어야 한다 — 아래 테스트가 확인
  const builtDirs: [string, RegExp][] = [
    ['web/ui/dist', /\.(js|ts|css|json)$/],
    ['tokens/dist', /\.(js|ts|css|json|swift|kt)$/],
  ];
  const built = (dir: string, keep: RegExp) => (existsSync(`${repo}${dir}`) ? walk(dir, keep) : []);
  const shipped = [
    ...walk('web/ui/src', /\.(tsx?|css|json)$/),
    ...walk('web/ui/scripts', /\.ts$/),
    ...walk('web/ui/brand', /\.svg$/),
    ...walk('tokens/tokens', /\.json$/),
    ...walk('tokens/scripts', /\.ts$/),
    'web/ui/contract.schema.json',
    'web/ui/package.json',
    'web/ui/LICENSE',
    'tokens/package.json',
    'tokens/LICENSE',
    // 실제로 나가는 빌드 결과 — turbo.json 의 @tenseigo/ui#test 가 build 를 기다린다
    ...builtDirs.flatMap(([dir, keep]) => built(dir, keep)),
  ];
  it.each(builtDirs)('CI 에서는 빌드 산출물 %s 이 있어 검사된다', (dir, keep) => {
    if (!process.env.CI) return;
    expect(built(dir, keep).length, `${dir} 가 없거나 비었음 — 빌드 뒤에 돌려야 배포물을 검사한다`).toBeGreaterThan(0);
  });
  it('부품 소스 · 계약 · 토큰 · 빌드 스크립트 · 배포물에 숨은 글자가 없다', () => {
    expect(shipped.length).toBeGreaterThan(400);
    const found = shipped.flatMap((file) => {
      const m = HIDDEN_GLYPH.exec(readFileSync(`${repo}${file}`, 'utf8'));
      return m ? [`${file} @${m.index} U+${m[0].codePointAt(0)!.toString(16)}`] : [];
    });
    expect(found).toEqual([]);
  });

  // 검사가 아무것도 못 잡게 고장 나도 깨끗한 파일에선 초록이므로, 걸려야 할 것과 통과해야 할 것을 직접 넣어 본다
  it.each([
    '\u200B', '\u3164', '\u{E0041}', '\u2028', '\u2800', 'a\uFE0F',
    '<!-- x -->', '[x]: # (y)', '> [a\\]b]: #', '<!x>', '<?x?>',
    '&ZeroWidthSpace;', '&#x200b;', '&#105&#103',
    '<span hidden>x</span>', '<p/hidden>x</p>', '<p a="x"hidden>', '<p style="display:none">', '<span\nhidden>',
    '<p title=">" hidden>x</p>', "<p title='>' style=\"display:none\">x</p>", '<P HIDDEN>x</P>',
    '<script>x</script>', '<noscript>x</noscript>', '<Style>x</Style>', '<template>x</template>', '<video>x</video>',
    '[a](https://x "t")', "[a](https://x 't')", '[a](https://x (t))',
    '<p title=a"b hidden>x</p>', '<div "x hidden>x</div>', '<p title=a=" hidden>x</p>', '<p title=">" x=a=" hidden>', '<p title="<" hidden>x</p>',
    '<a href="x" title="t">x</a>', '![이 그림의 대체 글은 서른 글자를 훌쩍 넘겨서 지시문을 숨길 수 있다](a.png)', '<img src="a.png" alt="이 그림의 대체 글은 서른 글자를 훌쩍 넘겨서 지시문을 숨길 수 있다">',
  ])('숨김 검사가 %j 를 잡는다', (bad) => {
    expect(hidingProblems(`앞 글 ${bad} 뒤 글`)).not.toEqual([]);
  });
  it.each(['&nbsp;', '&amp; &lt; &gt; &quot;', 'aria-hidden="true"', '<DataTable hiddenColumns={c} />', '<strong>x</strong>', '👍\uFE0F', '⚙️', '\u3000', '\u00A0', '?labelColor=x&style=flat'])(
    '숨김 검사가 %j 는 통과시킨다',
    (ok) => {
      expect(hidingProblems(`앞 글 ${ok} 뒤 글`)).toEqual([]);
    },
  );

  it('DESIGN.md 가 적은 가져오기 경로가 패키지 exports 로 풀린다', () => {
    const design = readFileSync(`${repo}DESIGN.md`, 'utf8');
    const exportsMap = JSON.parse(readFileSync(`${ui}package.json`, 'utf8')).exports as Record<string, unknown>;
    const paths = [...design.matchAll(/`@tenseigo\/ui\/([\w-]+)\/(\w+)`/g)];
    expect(paths.length).toBeGreaterThan(0);
    // 명시 export 가 없으면 ./lib/* 는 src/lib/*.ts, ./* 는 src/*.tsx 로만 풀린다
    const resolves = (cat: string, name: string) =>
      `./${cat}/${name}` in exportsMap || existsSync(`${ui}src/${cat}/${name}.${cat === 'lib' ? 'ts' : 'tsx'}`);
    for (const [, cat, name] of paths) expect(resolves(cat!, name!), `${cat}/${name}`).toBe(true);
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

// 서식 · 기본 무시 · 사설 · 미배정 문자, 줄 · 문단 구분, 제어 문자, 빈칸처럼 보이는 특수 공백 — 그림 문자 바로 뒤 이모지 표시(U+FE0F)만 허용. NBSP · 전각 공백은 실제로 쓴다
const HIDDEN_GLYPH =
  /(?!(?<=\p{Extended_Pictographic})\uFE0F)[\p{Cf}\p{Default_Ignorable_Code_Point}\p{Co}\p{Cn}\p{Zl}\p{Zp}\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F\u1680\u2000-\u200A\u202F\u205F\u2800]/u;

/** 마크다운에서 diff 에 안 보이거나 렌더하면 사라지는 것 — 걸린 종류 이름 목록 */
function hidingProblems(text: string): string[] {
  const checks: [string, boolean][] = [
    ['숨은 글자', HIDDEN_GLYPH.test(text)],
    ['HTML 주석', text.includes('<!--')],
    // 링크 참조 정의는 이스케이프한 ] · 인용 · 목록 안에도 둘 수 있어 꼴을 가리지 않는다. 코드 예시면 { [k: string]: T } 대신 Record<string, T>
    ['링크 참조 정의', text.includes(']:')],
    ['HTML 선언 · 처리 지시', /<[!?]/.test(text)],
    // 숫자 참조는 세미콜론 없이도 풀리므로 &# 자체를, 이름 참조는 흔한 다섯 개만 허용(배지 주소의 &style= 같은 쿼리는 세미콜론이 없어 통과)
    ['문자 참조', /&(?:#|(?!(?:amp|lt|gt|quot|nbsp);)[a-z][a-z0-9]*;)/i.test(text)],
    // HTML 은 / 나 닫는 따옴표 바로 뒤도 새 속성으로 읽는다
    // 태그를 정규식으로 정확히 자르면 따옴표 · = 섞기로 매번 빠져나가므로, 태그가 열린 뒤 문단 끝(빈 줄)까지 어디든 나오면 막는다
    ['숨김 속성', /<[a-z](?:(?!\n[ \t]*\n)[\s\S])*?[\s/"'=](?:hidden\b|style\s*=|title\s*=)/i.test(text)],
    // 그림이 뜨면 대체 글은 화면에서 사라진다 — 짧게(30자) 묶어 긴 지시를 못 싣게
    ['긴 그림 대체 글', /!\[[^\]]{31,}\]|\balt\s*=\s*(?:"[^"]{31,}"|'[^']{31,}')/i.test(text)],
    // dialog 는 넣지 않는다 — 부품 <Dialog> 와 대소문자만 다르다
    ['내용째 지워지는 요소', /<(?:script|style|template|noscript|iframe|object|embed|textarea|xmp|noembed|noframes|plaintext|title|svg|math|video|audio|canvas)\b/i.test(text)],
    ['링크 제목', /\]\([^)\s]*\s+["'(]/.test(text)],
  ];
  return checks.filter(([, hit]) => hit).map(([name]) => name);
}
