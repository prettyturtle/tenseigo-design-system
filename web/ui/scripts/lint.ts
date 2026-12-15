/**
 * @tenseigo/ui 규칙 검사 (README 의 품질 기준 중 기계로 볼 수 있는 것):
 *  - src/<분류>/<이름>.tsx 는 이름과 같은 export function 을 하나 둔다 (부품 하나 = 파일 하나)
 *  - 훅·브라우저 기능을 쓰면 첫 줄이 'use client'
 *  - 값을 직접 쓰지 않는다 — 색(#hex · rgb()), 임의 길이·시간([18px] · [700ms]), 간격 눈금 밖(px-4.5 · gap-7), cubic-bezier( — 토큰만
 *  - 사용자에게 보이는 부품은 같은 이름의 .contract.json 을 둔다 (backoffice 는 예외)
 *  - templates/ 의 화면 본보기도 'use client' · 토큰만 규칙을 지킨다 (한 파일에 여러 부품을 둘 수 있다)
 */
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const src = new URL('../src/', import.meta.url).pathname;
const NOT_COMPONENT_DIRS = new Set(['lib', 'theme', 'icons']);
const NO_CONTRACT = new Set(['backoffice']);
const problems: string[] = [];
const SPACE_STEPS = new Set(['0', '1', '2', '3', '4', '5', '6', '8', '10', '12', '16']);
// 간격·크기 유틸리티 뒤의 숫자 (top-1/2 같은 분수는 제외)
const SPACING_UTIL = /(?<=[\s'"`:])-?(?:p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml|gap|gap-x|gap-y|space-x|space-y|inset|inset-x|inset-y|top|right|bottom|left|w|h|size|min-w|min-h|max-w|max-h)-\d+(?:\.\d+)?(?=[\s'"`])/g;

/** 'use client' · 색 값 — 모든 파일. tokens 면 임의 값 · 간격 눈금 · 곡선까지 */
function checkSource(rel: string, code: string, tokens: boolean) {
  const body = code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  // 문자열 템플릿 안(예: <head> 에 넣을 스크립트 문자열)은 실행 코드가 아니므로 빼고 본다
  const usesClient = /\buse[A-Z]\w*\(|\bwindow\.|\bdocument\.|\blocalStorage\b|\bmatchMedia\b|createPortal/.test(body.replace(/`[\s\S]*?`/g, '``'));
  if (usesClient && !/^'use client';/.test(code)) problems.push(`${rel}: 훅·브라우저 기능을 쓰므로 첫 줄에 'use client'; 가 필요합니다`);
  const raw = /(?<![\w-])#[0-9a-fA-F]{3,8}\b|\brgba?\(/.exec(body);
  if (raw) problems.push(`${rel}: 색 값을 직접 썼습니다 (${raw[0]}) — 토큰 클래스(bg-surface, text-accent-strong …)를 쓰세요`);
  if (!tokens) return;
  const arbitrary = /\[[^\]\s'"`]*?\d(?:\.\d+)?(?:px|ms|rem|em|s)\b[^\]\s'"`]*\]/.exec(body);
  if (arbitrary) problems.push(`${rel}: 임의 값 ${arbitrary[0]} — 토큰 변수(예: h-(--button-height-md), duration-fast)를 쓰거나 토큰 추가를 요청하세요`);
  const offScale = [...body.matchAll(SPACING_UTIL)].map((m) => m[0].trim()).filter((u) => !SPACE_STEPS.has(u.split('-').at(-1)!));
  if (offScale.length) problems.push(`${rel}: 간격 눈금(space.*) 밖의 값 ${[...new Set(offScale)].join(' ')} — 0 1 2 3 4 5 6 8 10 12 16 만`);
  if (/cubic-bezier\(|linear\(\d/.test(body)) problems.push(`${rel}: 곡선을 직접 썼습니다 — ease-standard · spring-snappy · useMotionTokens() 를 쓰세요`);
}

for (const dir of await readdir(src, { withFileTypes: true })) {
  if (!dir.isDirectory()) continue;
  const files = await readdir(join(src, dir.name));
  for (const f of files.filter((x) => x.endsWith('.tsx') || x.endsWith('.ts'))) {
    const rel = `${dir.name}/${f}`;
    const code = await readFile(join(src, dir.name, f), 'utf8');
    // 백오피스는 웹 전용이라 토큰 규칙을 강제하지 않는다
    checkSource(rel, code, !NO_CONTRACT.has(dir.name));
    if (NOT_COMPONENT_DIRS.has(dir.name) || !f.endsWith('.tsx')) continue;
    const name = f.replace(/\.tsx$/, '');
    if (!/^[A-Z][A-Za-z0-9]*$/.test(name)) problems.push(`${rel}: 부품 파일 이름은 PascalCase`);
    if (!new RegExp(`export function ${name}\\b`).test(code)) problems.push(`${rel}: export function ${name} 이 없습니다`);
    if (!NO_CONTRACT.has(dir.name) && !files.includes(`${name}.contract.json`)) problems.push(`${rel}: ${name}.contract.json (플랫폼 계약) 이 없습니다`);
  }
}

// 쓰는 앱이 복사해 가는 화면 본보기 — 복사한 코드가 토큰 규칙을 그대로 지키도록 백오피스지만 토큰 규칙까지 본다
const templates = new URL('../templates/', import.meta.url).pathname;
for (const f of await readdir(templates, { recursive: true })) {
  if (f.endsWith('.tsx') || f.endsWith('.ts')) checkSource(`templates/${f}`, await readFile(join(templates, f), 'utf8'), true);
}

if (problems.length) {
  console.error(`✗ @tenseigo/ui lint (${problems.length})\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log('✓ @tenseigo/ui lint');
