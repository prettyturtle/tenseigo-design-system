import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// SwiftUI TextField · SecureField 에 prompt 를 주지 않거나 nil 이 될 수 있게 주면 이름(label)이 자리표시로 그려진다 —
// 웹은 placeholder 를 안 주면 비어 있다. 인증 번호 칸 첫 칸 위에 「인증 번호」가 겹쳐 그려진 결함(2026-12-02 실기기)
const root = new URL('../../../ios/Sources/TenseigoUI/', import.meta.url).pathname;

/** 찾기 칸은 이름(「검색」 등)이 곧 자리표시다 — iOS 찾기 칸 관례 */
const SEARCH_FIELDS = new Set(['Components/inputs/TCascader.swift', 'Components/inputs/TMultiSelect.swift', 'Components/inputs/TTreeSelect.swift']);

function swiftFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? swiftFiles(join(dir, e.name)) : e.name.endsWith('.swift') ? [join(dir, e.name)] : []));
}

/** 여는 괄호부터 짝 닫는 괄호까지 — 인자 안의 클로저 · 괄호를 건너뛴다 */
function call(src: string, open: number): string {
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    if (src[i] === '(') depth++;
    else if (src[i] === ')' && --depth === 0) return src.slice(open, i + 1);
  }
  return src.slice(open);
}

describe('SwiftUI 입력칸 자리표시', () => {
  it('TextField · SecureField 는 늘 prompt 를 준다(비우려면 Text("")) — 이름이 자리표시로 새지 않게', () => {
    const bad: string[] = [];
    for (const file of swiftFiles(root)) {
      const rel = file.slice(root.length);
      if (SEARCH_FIELDS.has(rel)) continue;
      const src = readFileSync(file, 'utf8');
      for (const m of src.matchAll(/\b(?:TextField|SecureField)\(/g)) {
        const args = call(src, m.index + m[0].length - 1);
        const line = src.slice(0, m.index).split('\n').length;
        if (!/\bprompt:/.test(args)) bad.push(`${rel}:${line} prompt 없음`);
        else if (/prompt:\s*[^,)]*\?\s*[^:]*:\s*nil\b|prompt:\s*nil\b|prompt:\s*\w+\.map\s*\{/.test(args)) bad.push(`${rel}:${line} prompt 가 nil 이 될 수 있음`);
      }
    }
    expect(bad).toEqual([]);
  });
});
