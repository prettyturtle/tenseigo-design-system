/**
 * 문서 사이트 규칙 검사:
 *  - 페이지는 src/pages/<분류>/<부품이름>.page.tsx, 분류 폴더는 알려진 이름
 *  - export const meta: PageMeta 와 export default 가 있다
 *  - 색 값을 직접 쓰지 않는다 (#hex · rgb()) — 토큰만
 */
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { CATEGORIES } from '../src/kit/types.ts';

const root = new URL('../src/pages/', import.meta.url).pathname;
const known = new Set<string>(CATEGORIES.map((c) => c.id));
const problems: string[] = [];

for (const dir of await readdir(root, { withFileTypes: true })) {
  if (!dir.isDirectory()) continue;
  if (!known.has(dir.name)) problems.push(`pages/${dir.name}: 알려진 분류가 아닙니다 (${[...known].join(', ')})`);
  for (const f of await readdir(join(root, dir.name))) {
    const rel = `pages/${dir.name}/${f}`;
    if (!f.endsWith('.page.tsx')) {
      if (f.endsWith('.tsx') || f.endsWith('.ts')) continue; // 페이지 전용 도우미 파일은 허용
      continue;
    }
    if (!/^[A-Z][A-Za-z0-9]*\.page\.tsx$/.test(f)) problems.push(`${rel}: 파일 이름은 <부품이름>.page.tsx (PascalCase)`);
    const code = await readFile(join(root, dir.name, f), 'utf8');
    if (!/export const meta\s*:\s*PageMeta\s*=/.test(code)) problems.push(`${rel}: export const meta: PageMeta = { … } 가 없습니다`);
    if (!/export default function/.test(code)) problems.push(`${rel}: export default function 이 없습니다`);
    if (!new RegExp(`category:\\s*'${dir.name}'`).test(code)) problems.push(`${rel}: meta.category 가 폴더 이름 '${dir.name}' 과 다릅니다`);
    const body = code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    const raw = /(?<![\w-])#[0-9a-fA-F]{6}\b|\brgba?\(/.exec(body);
    if (raw) problems.push(`${rel}: 색 값을 직접 썼습니다 (${raw[0]}) — 토큰 클래스를 쓰세요`);
    // 하위 경로(GitHub Pages)에서 깨지지 않게 public 자산은 asset() 로. 예제 코드(템플릿 문자열) 안은 쓰는 앱의 모양이라 그대로 둔다
    const { code: outside, runtimeTemplates } = blankTemplates(body);
    const bare = /(?<!\basset\()['"]\/(?:audio|characters|video)\//.exec(outside) ?? runtimeTemplates[0];
    if (bare) problems.push(`${rel}: public 자산 주소를 그대로 썼습니다 (${typeof bare === 'string' ? bare : bare[0]}) — asset('/characters/…') 로 감싸세요`);
  }
}

/**
 * 템플릿 문자열의 글자 부분을 빈칸으로 지운다(${…} 안의 식은 남긴다). 예제 코드는 템플릿이라 그 안의 경로는 검사하지 않기 위해서.
 * 글자가 /audio · /characters · /video 로 시작하고 ${…} 가 섞인 템플릿(실행 중에 만드는 주소)은 따로 모은다.
 */
function blankTemplates(code: string): { code: string; runtimeTemplates: string[] } {
  const out = code.split('');
  const runtimeTemplates: string[] = [];
  const quoted = (i: number) => {
    const q = code[i];
    for (i++; i < code.length && code[i] !== q; i++) if (code[i] === '\\') i++;
    return i;
  };
  const template = (i: number): number => {
    const start = i;
    let hasExpr = false;
    for (i++; i < code.length && code[i] !== '`'; i++) {
      if (code[i] === '\\') {
        out[i] = out[i + 1] = ' ';
        i++;
      } else if (code[i] === '$' && code[i + 1] === '{') {
        hasExpr = true;
        i = expression(i + 2);
      } else if (code[i] !== '\n') out[i] = ' ';
    }
    // asset(`/characters/${id}.png`) 처럼 이미 감싼 것은 괜찮다
    if (hasExpr && /^`\/(?:audio|characters|video)\//.test(code.slice(start, start + 13)) && !code.slice(0, start).endsWith('asset(')) runtimeTemplates.push(code.slice(start, start + 30));
    return i;
  };
  // ${ 다음부터 짝이 맞는 } 까지 — 안의 문자열·템플릿도 따라간다
  const expression = (i: number): number => {
    for (let depth = 1; i < code.length; i++) {
      const c = code[i];
      if (c === "'" || c === '"') i = quoted(i);
      else if (c === '`') i = template(i);
      else if (c === '{') depth++;
      else if (c === '}' && --depth === 0) return i;
    }
    return i;
  };
  for (let i = 0; i < code.length; i++) {
    const c = code[i];
    if (c === "'" || c === '"') i = quoted(i);
    else if (c === '`') i = template(i);
  }
  return { code: out.join(''), runtimeTemplates };
}

if (problems.length) {
  console.error(`✗ @tenseigo/design lint (${problems.length})\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log('✓ @tenseigo/design lint');
