import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// 앱(iOS·Android)에도 같은 부품이 나오는 분류 — 예제 코드는 웹·SwiftUI·Compose 세 언어로 보여 준다.
// 백오피스는 웹 전용이라 뺀다.
const WEB_ONLY = new Set(['backoffice']);
const pagesDir = join(import.meta.dirname, '../src/pages');

/** 중괄호 짝을 세어 객체 리터럴 하나를 잘라 낸다 — 템플릿 문자열(`…`) 안의 괄호는 세지 않는다 */
function objectLiteral(s: string): string {
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '`') {
      for (i++; i < s.length && s[i] !== '`'; i++) if (s[i] === '\\') i++;
      continue;
    }
    if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) return s.slice(0, i + 1);
  }
  return s;
}

/** `<Example … code={…}>` 의 code 값 시작 부분만 본다 — 문자열 리터럴(`)이면 웹만 있는 것 */
function exampleCodes(src: string) {
  const out: { line: number; kind: 'string' | 'object' | 'other'; body: string }[] = [];
  for (const m of src.matchAll(/<Example\b/g)) {
    const tagEnd = src.indexOf('>', m.index);
    const attr = src.indexOf('code={', m.index);
    if (attr === -1 || (tagEnd !== -1 && attr > src.indexOf('</Example>', m.index))) continue;
    const after = src.slice(attr + 'code={'.length).trimStart();
    const line = src.slice(0, m.index).split('\n').length;
    if (after.startsWith('`')) out.push({ line, kind: 'string', body: '' });
    else if (after.startsWith('{')) out.push({ line, kind: 'object', body: objectLiteral(after) });
    else out.push({ line, kind: 'other', body: '' });
  }
  return out;
}

describe('예제 코드는 세 언어로 (웹 · SwiftUI · Compose)', () => {
  for (const folder of readdirSync(pagesDir, { withFileTypes: true })) {
    if (!folder.isDirectory() || WEB_ONLY.has(folder.name)) continue;
    for (const file of readdirSync(join(pagesDir, folder.name)).filter((f) => f.endsWith('.page.tsx'))) {
      const src = readFileSync(join(pagesDir, folder.name, file), 'utf8');
      const codes = exampleCodes(src);
      if (codes.length === 0) continue;
      it(`${folder.name}/${file}`, () => {
        for (const c of codes) {
          expect(c.kind, `${file}:${c.line} 예제 코드가 웹 문자열뿐 — { web, swift, kotlin } 로`).not.toBe('string');
          if (c.kind === 'object') {
            expect(c.body, `${file}:${c.line} swift 없음`).toMatch(/\bswift\s*:/);
            expect(c.body, `${file}:${c.line} kotlin 없음`).toMatch(/\bkotlin\s*:/);
          }
        }
      });
    }
  }
});
