/**
 * 배포물 검사 — `pnpm check:pack` (CI). 실제로 npm 에 올라갈 묶음(pnpm pack)을 임시 폴더에 풀어, 쓰는 쪽처럼 가져와 본다.
 *   - 원본 web/ui/src 의 모든 부품·모듈이 `@tenseigo/ui/<분류>/<이름>` 으로 풀리고, 그 자리에 .js 와 .d.ts 가 있다
 *   - 원본 첫 줄이 'use client' 인 파일은 배포본 첫 줄도 같다
 *   - styles.css 는 부품을 훑는 @source 를 품고, 토큰 패키지의 내보내기도 모두 풀린다
 *   - package.json 에 workspace: 가 남지 않고, README · LICENSE · DESIGN.md · AI-GUIDE.md(ui) 가 들어 있다
 *   - 화면 본보기(web/ui/templates)가 모두 묶음에 실리고(복사용이라 가져오기 경로는 원본 조건에만 연다), 그 안의 `@tenseigo/…` 가져오기는 풀린다
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(import.meta.dirname, '..');
const tmp = mkdtempSync(join(tmpdir(), 'tenseigo-pack-'));
const problems: string[] = [];

try {
  const modules = join(tmp, 'node_modules');
  const dirs = ['tokens', ...readdirSync(join(root, 'web')).map((d) => `web/${d}`)].filter((d) => existsSync(join(root, d, 'package.json')));
  for (const dir of dirs) {
    const meta = JSON.parse(readFileSync(join(root, dir, 'package.json'), 'utf8')) as { name: string; private?: boolean };
    if (meta.private) continue;
    if (!['@tenseigo/design-tokens', '@tenseigo/ui'].includes(meta.name)) problems.push(`${meta.name}: 배포 패키지가 늘었습니다 — check-pack.ts 에 그 패키지의 가져오기 경로 검사를 더하세요`);
    const name = meta.name.replace('@tenseigo/', '');
    execFileSync('pnpm', ['pack', '--pack-destination', tmp], { cwd: join(root, dir), stdio: 'ignore' });
    const tgz = readdirSync(tmp).find((f) => f.startsWith(`tenseigo-${name}-`) && f.endsWith('.tgz'))!;
    const dest = join(modules, '@tenseigo', name);
    mkdirSync(dest, { recursive: true });
    execFileSync('tar', ['xzf', join(tmp, tgz), '-C', dest, '--strip-components=1']);
    const pkg = readFileSync(join(dest, 'package.json'), 'utf8');
    if (pkg.includes('workspace:')) problems.push(`@tenseigo/${name}: package.json 에 workspace: 가 남았습니다`);
    for (const f of ['README.md', 'LICENSE']) if (!existsSync(join(dest, f))) problems.push(`@tenseigo/${name}: ${f} 가 묶음에 없습니다`);
  }

  // 쓰는 쪽에서 가져올 이름들 — 원본 파일에서 만든다
  const src = join(root, 'web/ui/src');
  const specs: { spec: string; srcFile?: string }[] = [];
  for (const cat of readdirSync(src, { withFileTypes: true })) {
    if (!cat.isDirectory()) continue;
    for (const f of readdirSync(join(src, cat.name))) {
      const m = /^(.+)\.tsx?$/.exec(f);
      if (m) specs.push({ spec: `@tenseigo/ui/${cat.name}/${m[1]}`, srcFile: join(src, cat.name, f) });
    }
  }
  specs.push({ spec: '@tenseigo/ui/styles.css' }, { spec: '@tenseigo/ui/actions/Button.contract.json' }, { spec: '@tenseigo/ui/contract.schema.json' }, { spec: '@tenseigo/ui/package.json' }, { spec: '@tenseigo/ui/brand/favicon.svg' }, { spec: '@tenseigo/ui/DESIGN.md' }, { spec: '@tenseigo/ui/AI-GUIDE.md' });
  for (const s of ['', '/tokens.css', '/theme.css', '/tokens.json', '/swift', '/kotlin', '/package.json']) specs.push({ spec: `@tenseigo/design-tokens${s}` });
  // 화면 본보기 — 쓰는 앱이 복사해 가는 원본 그대로. 파일이 묶음에 있고, 그 파일이 가져오는 우리 패키지 경로가 배포본에서 풀려야 한다
  const templates = join(root, 'web/ui/templates');
  const templateFiles = readdirSync(templates, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.tsx'));
  if (!templateFiles.length) problems.push('web/ui/templates: 화면 본보기가 없습니다');
  for (const f of templateFiles) {
    if (!existsSync(join(modules, '@tenseigo/ui/templates', f))) problems.push(`templates/${f}: 묶음에 없습니다`);
    for (const m of readFileSync(join(templates, f), 'utf8').matchAll(/from '(@tenseigo\/[^']+)'/g)) if (!specs.some((s) => s.spec === m[1])) specs.push({ spec: m[1]! });
  }

  // 임시 폴더 안의 스크립트가 Node 의 exports 해석으로 풀어 본다
  const probe = join(tmp, 'probe.mjs');
  writeFileSync(probe, `import { fileURLToPath } from 'node:url'; const out = {}; for (const s of JSON.parse(process.argv[2])) { try { out[s] = fileURLToPath(import.meta.resolve(s)); } catch (e) { out[s] = null; } } console.log(JSON.stringify(out));`);
  const resolved = JSON.parse(execFileSync('node', [probe, JSON.stringify(specs.map((s) => s.spec))], { cwd: tmp, encoding: 'utf8' })) as Record<string, string | null>;

  for (const { spec, srcFile } of specs) {
    const file = resolved[spec];
    if (!file || !existsSync(file)) {
      problems.push(`${spec}: 풀리지 않습니다 (${file ?? '해석 실패'})`);
      continue;
    }
    if (!srcFile) continue;
    if (!existsSync(file.replace(/\.js$/, '.d.ts'))) problems.push(`${spec}: .d.ts 가 없습니다`);
    const clientIn = /^['"]use client['"];/.test(readFileSync(srcFile, 'utf8'));
    const clientOut = /^['"]use client['"];/.test(readFileSync(file, 'utf8'));
    if (clientIn !== clientOut) problems.push(`${spec}: 'use client' 가 원본(${clientIn})과 배포본(${clientOut})에서 다릅니다`);
  }
  // 문서 사이트가 쓰는 원본 조건(tenseigo-source)으로도 같은 이름이 원본 파일로 풀리는지 — web/ui 안에서 자기 이름으로 푼다
  const own = specs.filter((s) => s.srcFile);
  const fromSource = JSON.parse(
    execFileSync('node', ['--conditions=tenseigo-source', '--input-type=module', '-e', `import { fileURLToPath } from 'node:url'; const out = {}; for (const s of ${JSON.stringify(own.map((s) => s.spec))}) { try { out[s] = fileURLToPath(import.meta.resolve(s)); } catch { out[s] = null; } } console.log(JSON.stringify(out));`], { cwd: join(root, 'web/ui'), encoding: 'utf8' }),
  ) as Record<string, string | null>;
  for (const { spec, srcFile } of own) if (fromSource[spec] !== srcFile) problems.push(`${spec}: tenseigo-source 조건에서 원본(${srcFile})이 아니라 ${fromSource[spec] ?? '해석 실패'} 로 풀립니다`);

  // 디자인 정본 사본 — 원본과 내용이 같아야 한다(머리의 안내 주석만 다름)
  const design = resolved['@tenseigo/ui/DESIGN.md'];
  if (!design || !readFileSync(design, 'utf8').endsWith(readFileSync(join(root, 'DESIGN.md'), 'utf8'))) problems.push('@tenseigo/ui/DESIGN.md: 없거나 저장소 DESIGN.md 와 다릅니다');

  const css = resolved['@tenseigo/ui/styles.css'];
  if (css && !/@source "\.\/\*\*\/\*\.js";/.test(readFileSync(css, 'utf8'))) problems.push('@tenseigo/ui/styles.css: 부품을 훑는 @source 줄이 없습니다');

  if (problems.length) {
    console.error(`✗ 배포물 검사 (${problems.length})\n  ${problems.join('\n  ')}`);
    process.exitCode = 1;
  } else console.log(`✓ 배포물 검사 — ${specs.length}개 가져오기 경로(화면 본보기 ${templateFiles.length}개 포함), 'use client' · .d.ts · @source · README · LICENSE`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
