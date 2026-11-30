/**
 * @tenseigo/ui 배포물 빌드 — src/ → dist/
 *   - 파일마다 따로 JS + .d.ts 로 낸다(한 파일로 묶지 않는다). 그래야 부품 파일 첫 줄의 'use client' 가 파일마다 살아남는다
 *   - .d.ts 안의 상대 경로 import 도 .js 로 바꾼다 (tsc 는 JS 만 바꿔 준다)
 *   - styles.css 와 *.contract.json 을 같은 자리로 복사한다
 *   - 저장소 루트의 DESIGN.md 를 패키지 폴더로 복사한다(npm 에 같이 실림)
 *   - 끝에 'use client' 가 원본과 똑같이 남았는지 검사하고, 다르면 실패한다
 */
import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';

const root = join(import.meta.dirname, '..');
const src = join(root, 'src');
const dist = join(root, 'dist');

async function walk(dir: string): Promise<string[]> {
  const out: string[] = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}

await rm(dist, { recursive: true, force: true });
execFileSync('pnpm', ['exec', 'tsc', '-p', 'tsconfig.build.json'], { cwd: root, stdio: 'inherit' });

// 상대 경로(./ ../)로 끝이 .ts · .tsx 인 지정자만 바꾼다. 패키지 이름은 건드리지 않는다
const RELATIVE_TS = /(['"])(\.\.?\/[^'"]+?)\.tsx?\1/g;
const problems: string[] = [];

for (const file of await walk(dist)) {
  if (!file.endsWith('.d.ts')) continue;
  const code = await readFile(file, 'utf8');
  const fixed = code.replace(RELATIVE_TS, (_m, q: string, path: string) => `${q}${path}.js${q}`);
  if (fixed !== code) await writeFile(file, fixed);
}

for (const file of await walk(src)) {
  const rel = relative(src, file);
  if (file.endsWith('.css') || file.endsWith('.contract.json')) {
    await mkdir(dirname(join(dist, rel)), { recursive: true });
    await copyFile(file, join(dist, rel));
    continue;
  }
  if (!/\.tsx?$/.test(file)) continue;
  const out = join(dist, rel.replace(/\.tsx?$/, '.js'));
  const [srcCode, outCode] = await Promise.all([readFile(file, 'utf8'), readFile(out, 'utf8').catch(() => null)]);
  if (outCode === null) {
    problems.push(`${rel}: 빌드 결과(${relative(root, out)})가 없습니다`);
    continue;
  }
  const clientIn = /^['"]use client['"];/.test(srcCode);
  const clientOut = /^['"]use client['"];/.test(outCode);
  if (clientIn !== clientOut) problems.push(`${rel}: 'use client' 가 원본(${clientIn})과 빌드 결과(${clientOut})에서 다릅니다`);
  if (RELATIVE_TS.test(outCode)) problems.push(`${rel}: 빌드 결과에 .ts · .tsx 상대 경로 import 가 남았습니다`);
  RELATIVE_TS.lastIndex = 0;
}

// 디자인 정본을 패키지에 같이 싣는다 — 쓰는 프로젝트에서 node_modules/@tenseigo/ui/DESIGN.md 로 바로 읽게. 원본은 저장소 루트 하나뿐이고 이 사본은 git 에 올리지 않는다
await writeFile(
  join(root, 'DESIGN.md'),
  `<!-- @tenseigo/ui 에 함께 실린 사본입니다. 원본: https://github.com/prettyturtle/tenseigo-design-system/blob/main/DESIGN.md — 문서 속 경로(web/ui/…, tokens/… 등)는 저장소 기준입니다. -->\n\n${await readFile(join(root, '../../DESIGN.md'), 'utf8')}`,
);

// npm 으로 받은 쪽은 styles.css 를 가져오기만 하면 부품 클래스가 만들어지게 한다 — Tailwind 는 node_modules 를 기본으로 훑지 않는다.
// 원본 src/styles.css 에는 넣지 않는다: 워크스페이스 앱은 src 를 직접 @source 로 가리킨다
await writeFile(
  join(dist, 'styles.css'),
  `${await readFile(join(dist, 'styles.css'), 'utf8')}\n/* 부품 JS 안의 클래스 이름도 Tailwind 가 훑게 한다 (빌드가 붙인 줄) */\n@source "./**/*.js";\n`,
);

if (problems.length) {
  console.error(`✗ @tenseigo/ui build (${problems.length})\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log('✓ @tenseigo/ui build → dist/');
