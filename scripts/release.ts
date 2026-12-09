/**
 * npm 배포 — 아직 npm 에 없는 버전만 올린다. 세 단계로 나눠, npm 에 올릴 권한(OIDC)을 가진 단계에서는 npm CLI 말고 아무것도 돌지 않게 한다.
 *
 *   node scripts/release.ts pack     빌드된 패키지를 .release/ 에 묶는다 (pnpm pack — workspace:^ 를 실제 범위로). 의존성 코드가 도는 단계
 *   node scripts/release.ts publish  .release/ 의 묶음을 npm publish 로 올린다. node 내장 모듈과 npm CLI 만 쓴다 — CI 에서는 --provenance
 *   node scripts/release.ts tag      올라간 버전마다 git 태그 <이름>@<버전> 과 GitHub 릴리스를 만든다(원격에 없을 때만).
 *                                    @tenseigo/ui 가 올라가면 Swift 패키지 태그 v<버전> 도 단다 — SwiftPM 은 이 태그로 판을 고른다(두 패키지는 늘 같은 버전)
 *   node scripts/release.ts          내 컴퓨터에서 한 번에 (첫 배포용) — 커밋 안 된 변경이 있으면 멈춘다. 태그는 만들기만 하고 push 는 사람이
 *   --dry-run                         pack 뒤 npm publish --dry-run 까지만
 *
 * 배포할 패키지는 tokens 와 web/* 중 private 이 아닌 것. 토큰이 먼저다 — ui 가 토큰에 기댄다.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const out = join(root, '.release');
const planFile = join(out, 'plan.json');
const ci = process.env.GITHUB_ACTIONS === 'true';
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const step = args.find((a) => !a.startsWith('--')) ?? 'all';

interface Pkg {
  dir: string;
  name: string;
  version: string;
  tarball?: string;
}

const run = (cmd: string, argv: string[], cwd = root) => execFileSync(cmd, argv, { cwd, stdio: ['ignore', 'pipe', 'inherit'], encoding: 'utf8' }).trim();
const tagOf = (p: Pkg) => `${p.name}@${p.version}`;

function packages(): Pkg[] {
  const web = existsSync(join(root, 'web')) ? readdirSync(join(root, 'web')).map((d) => `web/${d}`) : [];
  return ['tokens', ...web]
    .filter((dir) => existsSync(join(root, dir, 'package.json')))
    .map((dir) => ({ dir, ...(JSON.parse(readFileSync(join(root, dir, 'package.json'), 'utf8')) as { name: string; version: string; private?: boolean }) }))
    .filter((p) => !p.private)
    .map(({ dir, name, version }) => ({ dir, name, version }));
}

/** npm 에 이 버전이 있는가. 없음(E404)만 false — 네트워크·인증 오류는 "확인 못 함" 이라 멈춘다 */
function published(p: Pkg): boolean {
  try {
    return execFileSync('npm', ['view', tagOf(p), 'version'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8' }).trim() === p.version;
  } catch (e) {
    const err = String((e as { stderr?: string }).stderr ?? e);
    if (/E404|404 Not Found/.test(err)) return false;
    throw new Error(`npm view ${tagOf(p)} 실패 — npm 에 있는지 확인하지 못했습니다\n${err}`);
  }
}

function pack(): Pkg[] {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out);
  const plan: Pkg[] = [];
  for (const p of packages()) {
    if (published(p)) {
      console.log(`· ${tagOf(p)} 은 이미 npm 에 있습니다`);
      continue;
    }
    const before = new Set(readdirSync(out));
    run('pnpm', ['pack', '--pack-destination', out], join(root, p.dir));
    const tarball = readdirSync(out).find((f) => !before.has(f) && f.endsWith('.tgz'));
    if (!tarball) throw new Error(`${p.name}: pnpm pack 결과를 찾지 못했습니다`);
    plan.push({ ...p, tarball });
    console.log(`▸ 묶음 ${tarball}`);
  }
  writeFileSync(planFile, JSON.stringify(plan, null, 2));
  if (process.env.GITHUB_OUTPUT) writeFileSync(process.env.GITHUB_OUTPUT, `count=${plan.length}\n`, { flag: 'a' });
  console.log(plan.length ? `✓ ${plan.length}개 묶음` : '✓ 올릴 새 버전이 없습니다');
  return plan;
}

function publish(): Pkg[] {
  const plan = JSON.parse(readFileSync(planFile, 'utf8')) as Pkg[];
  for (const p of plan) {
    // 다시 돌릴 때(앞 패키지만 올라가고 실패) 이미 올라간 것은 건너뛴다
    if (!dryRun && published(p)) {
      console.log(`· ${tagOf(p)} 은 이미 npm 에 있습니다`);
      continue;
    }
    const argv = ['publish', join(out, p.tarball!), '--access', 'public', ci ? '--provenance' : '--provenance=false', ...(dryRun ? ['--dry-run'] : [])];
    console.log(`▸ npm ${argv.join(' ')}`);
    execFileSync('npm', argv, { cwd: root, stdio: 'inherit' });
  }
  console.log(`✓ ${plan.length}개 배포${dryRun ? ' (연습)' : ''}`);
  return plan;
}

const localTag = (tag: string) => {
  try {
    run('git', ['rev-parse', '-q', '--verify', `refs/tags/${tag}`]);
    return true;
  } catch {
    return false;
  }
};
/** 원격에 태그가 있는가. 없음(exit 2)만 false — 네트워크·인증 오류는 멈춘다 */
const remoteTag = (tag: string) => {
  try {
    run('git', ['ls-remote', '--exit-code', '--tags', 'origin', `refs/tags/${tag}`]);
    return true;
  } catch (e) {
    if ((e as { status?: number }).status === 2) return false;
    throw e;
  }
};
const hasRelease = (tag: string) => {
  try {
    execFileSync('gh', ['release', 'view', tag], { cwd: root, stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
};

/** 이 버전의 CHANGELOG.md 절 — GitHub 릴리스 본문 */
function notes(p: Pkg): string {
  const log = readFileSync(join(root, p.dir, 'CHANGELOG.md'), 'utf8').replace(/\r\n/g, '\n');
  const m = new RegExp(`^## ${p.version.replace(/\./g, '\\.')}\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, 'm').exec(log);
  const body = m?.[1]?.trim() ?? '';
  if (!body) throw new Error(`${p.dir}/CHANGELOG.md 에 ${p.version} 절이 없습니다 — 릴리스 본문을 만들 수 없습니다`);
  return `${body}\n\n이전 버전에서 올리는 법: https://prettyturtle.github.io/tenseigo-design-system/changelog\n`;
}

/**
 * npm 에 올라간 버전마다 태그. CI 에서는 main 에 올라올 때마다 돌며 빠진 것을 메운다 —
 * 원격 태그가 없으면 만들어 push 하고, GitHub 릴리스가 없으면 만든다(앞 실행이 중간에 실패했어도 다음 실행이 채운다)
 */
function tag() {
  for (const p of packages()) {
    const t = tagOf(p);
    // 막 올린 버전은 npm 조회에 1~3분 늦게 잡힌다 — CI 에서는 최대 5분 기다린다
    for (let i = 0; ci && i < 15 && !published(p); i++) execFileSync('sleep', ['20']);
    if (!published(p)) {
      const msg = `${t} 이 아직 npm 에 안 보여 태그를 건너뜁니다 — 잠시 뒤 node scripts/release.ts tag`;
      console.log(ci ? `::warning::${msg}` : `· ${msg}`);
      continue;
    }
    if (ci) {
      if (hasRelease(t)) continue;
      if (!remoteTag(t)) {
        if (!localTag(t)) run('git', ['tag', t]);
        run('git', ['push', 'origin', `refs/tags/${t}`]);
      }
      const file = join(out, `${p.name.replace(/[@/]/g, '_')}-notes.md`);
      mkdirSync(out, { recursive: true });
      writeFileSync(file, notes(p));
      run('gh', ['release', 'create', t, '--title', t, '--notes-file', file, '--verify-tag']);
      console.log(`▸ 태그 · 릴리스 ${t}`);
    } else if (!localTag(t)) {
      run('git', ['tag', t]); // 실패(커밋 없음 등)는 그대로 멈춘다
      console.log(`▸ 태그 ${t} — git push origin --tags 로 올리세요`);
    }
  }
}

/** Swift 패키지(저장소 맨 위 Package.swift)의 판 — @tenseigo/ui 와 같은 번호에 v 를 붙인 태그. 웹 패키지가 npm 에 오른 뒤에만 단다 */
function swiftTag() {
  const ui = packages().find((p) => p.name === '@tenseigo/ui');
  if (!ui) throw new Error('@tenseigo/ui 패키지를 찾지 못했습니다 — Swift 태그 v<버전> 을 정할 수 없습니다');
  const t = `v${ui.version}`;
  if (!published(ui)) {
    const msg = `${tagOf(ui)} 이 아직 npm 에 안 보여 Swift 태그 ${t} 를 건너뜁니다`;
    console.log(ci ? `::warning::${msg}` : `· ${msg}`);
    return;
  }
  if (ci) {
    if (remoteTag(t)) return;
    if (!localTag(t)) run('git', ['tag', t]);
    run('git', ['push', 'origin', `refs/tags/${t}`]);
    console.log(`▸ Swift 태그 ${t}`);
  } else if (!localTag(t)) {
    run('git', ['tag', t]);
    console.log(`▸ Swift 태그 ${t} — git push origin --tags 로 올리세요`);
  }
}

if (step === 'pack') pack();
else if (step === 'publish') publish();
else if (step === 'tag') {
  tag();
  swiftTag();
}
else if (step === 'all') {
  if (ci) throw new Error('CI 에서는 pack · publish · tag 를 단계별 job 으로 나눠 부릅니다');
  if (!dryRun && run('git', ['status', '--porcelain'])) throw new Error('커밋하지 않은 변경이 있습니다 — 배포는 커밋된 상태에서만 합니다');
  if (!dryRun) run('git', ['rev-parse', '--verify', 'HEAD']); // 커밋이 하나도 없으면 태그를 만들 수 없다
  if (pack().length) publish();
  if (!dryRun) {
    tag();
    swiftTag();
  }
} else throw new Error(`모르는 단계: ${step} (pack · publish · tag)`);
