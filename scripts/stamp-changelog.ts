/**
 * 문서 사이트 변경 기록(site/src/changelog/entries.ts)의 「다음 버전」 묶음에 새 버전 번호와 오늘 날짜를 찍는다.
 * `pnpm version-packages`(changeset version 다음)가 부른다. 「다음 버전」 묶음이 없으면 실패한다 — 사람이 읽을 기록 없이 버전만 오르지 않게.
 *
 * Swift 패키지 설치 예시(README · 시작하기 페이지)의 판도 새 minor 로 올린다.
 *
 * `--check`: 파일을 고치지 않고, 쌓인 changeset 이 있는데 「다음 버전」 묶음이 없으면 실패한다 (PR 검사용).
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const file = join(root, 'site/src/changelog/entries.ts');
const code = readFileSync(file, 'utf8');
const NEXT_LINE = /^(\s*)version: NEXT,\n/m;

if (process.argv.includes('--check')) {
  const pending = readdirSync(join(root, '.changeset')).filter((f) => f.endsWith('.md') && f !== 'README.md');
  if (pending.length && !NEXT_LINE.test(code)) {
    console.error(`✗ changeset ${pending.length}개가 있는데 site/src/changelog/entries.ts 에 「다음 버전」(version: NEXT) 묶음이 없습니다 — 같은 변경을 거기에도 한 줄 적어 주세요`);
    process.exit(1);
  }
  console.log(`✓ 변경 기록 확인 (changeset ${pending.length}개)`);
  process.exit(0);
}

const { version } = JSON.parse(readFileSync(join(root, 'web/ui/package.json'), 'utf8')) as { version: string };
if (code.includes(`version: '${version}',`)) {
  console.log(`✓ 변경 기록에 ${version} 이 이미 있습니다`);
  process.exit(0);
}
const m = NEXT_LINE.exec(code);
if (!m) {
  console.error(`✗ ${version} 으로 올렸지만 entries.ts 에 「다음 버전」(version: NEXT) 묶음이 없습니다 — 사람이 읽을 변경 기록을 먼저 적어 주세요`);
  process.exit(1);
}
const today = new Date().toISOString().slice(0, 10);
writeFileSync(file, code.replace(NEXT_LINE, `${m[1]}version: '${version}',\n${m[1]}date: '${today}',\n`));
console.log(`✓ 변경 기록 「다음 버전」 → ${version} (${today})`);

// Swift 패키지 설치 예시의 판(upToNextMinor)을 새 minor 로 — web/ui/test/ai-guide.test.ts 가 어긋남을 잡고, release.yml 은 이 숫자만 바뀐 줄을 통과시킨다
const [major, minor] = version.split('.');
for (const doc of ['README.md', 'site/src/pages/foundations/GettingStarted.page.tsx']) {
  const path = join(root, doc);
  const text = readFileSync(path, 'utf8');
  const next = text.replace(/\.upToNextMinor\(from: "\d+\.\d+\.0"\)/g, `.upToNextMinor(from: "${major}.${minor}.0")`);
  if (next !== text) {
    writeFileSync(path, next);
    console.log(`✓ ${doc} 의 Swift 설치 예시 → ${major}.${minor}.0`);
  }
}
