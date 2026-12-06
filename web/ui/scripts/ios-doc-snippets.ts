/**
 * 문서 사이트의 SwiftUI 예제 조각(site/src/**\/*.tsx 의 `swift:` · `lang: 'swift', code:`)을 감싸 컴파일되는 Swift 파일로 만든다.
 *   ios/Tests/DocSnippets/Generated/<쪽>.swift — 조각마다 `struct DocSnippet_<쪽>_<n>: View { … }` 하나
 * 예제가 부품의 실제 API 와 갈라지면 DocSnippetsTests 테스트 타깃이 컴파일되지 않는다. web/ui/test/ios-doc-snippets.test.ts 가 커밋된 결과와 같은지 본다.
 *
 * 감싸기 규칙
 * - 맨 앞 칸의 @State · @AppStorage · @Environment · var · let · func 줄(과 그 몸)은 구조체 멤버로, struct · enum · extension 은 파일 맨 위로, 나머지는 body 로.
 * - 조각이 쓰는 `ts` · `openURL` · `dismiss` 는 선언이 없으면 환경 값으로 넣는다.
 * - 앱 쪽 자료 · 함수(post.title · open(post) · $open …)는 예제 밖에 있으므로 편집기 자리표시(<#…#>)로 바꾼다 — 형은 둘레에서 추론되어
 *   부품 쪽 이름 · 인자 · 형이 틀리면 그대로 오류가 난다. 바꿀 이름은 ios-doc-snippets-free.json 의 목록(앱 쪽 이름)만. 조각이 직접 묶은 이름(let · 클로저 인자 …)은 그대로.
 * - 말줄임(…)도 자리표시로 바꾼다. 그래도 감쌀 수 없는 조각(일부만 적은 것)은 조각 안에 `// snippet: partial` 을 달아 건너뛴다.
 * 테스트 타깃은 자리표시를 경고로 낮춰(-warn-on-editor-placeholder) 컴파일만 한다 — 실행하지 않는다.
 * 실행: pnpm --filter @tenseigo/ui ios-doc-snippets
 */
import { readdirSync, readFileSync, realpathSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = join(import.meta.dirname, '../../../');
export const OUT_DIR = 'ios/Tests/DocSnippets/Generated';
export const FREE_NAMES = 'web/ui/scripts/ios-doc-snippets-free.json';
const HEADER = '// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.';

export interface Snippet {
  /** 저장소 기준 경로 · 줄 */
  file: string;
  line: number;
  code: string;
}

/** JS 템플릿 글을 화면에 보이는 글로 — \\n · \\t · \\\\ · \\` · \\$ · \\u{…} */
const unescape = (s: string) =>
  s.replace(/\\(u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|[\s\S])/g, (_m, c: string) =>
    c.startsWith('u') && c.length > 1 ? String.fromCodePoint(parseInt(c.replace(/[u{}]/g, ''), 16)) : ({ n: '\n', t: '\t', r: '\r', '0': '\0' } as Record<string, string>)[c] ?? c,
  );

export function collectSnippets(root = repo): Snippet[] {
  const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
  const out: Snippet[] = [];
  for (const f of walk(join(root, 'site/src')).filter((f) => /\.tsx?$/.test(f)).sort()) {
    const src = readFileSync(f, 'utf8');
    const at = (i: number) => src.slice(0, i).split('\n').length;
    for (const m of src.matchAll(/\bswift\s*:\s*`((?:\\[\s\S]|[^`\\])*)`/g)) out.push({ file: relative(root, f), line: at(m.index), code: unescape(m[1]!) });
    for (const m of src.matchAll(/lang:\s*'swift',\s*code:\s*`((?:\\[\s\S]|[^`\\])*)`/g)) out.push({ file: relative(root, f), line: at(m.index), code: unescape(m[1]!) });
  }
  return out.filter((s) => !s.code.includes('${'));
}

export const PARTIAL = /\/\/\s*snippet:\s*partial\b/;
const MEMBER = /^(@State|@AppStorage|@Environment|@Binding|@FocusState|@AccessibilityFocusState|@Namespace|@ScaledMetric|private |fileprivate |var |let |func |static )/;
const FILE_LEVEL = /^(struct |enum |extension |final class |class |protocol |import |@main|@Observable)/;

/** 조각이 직접 묶은 이름 — 선언 · 클로저 인자 · for · if/guard let · 함수 인자 */
export function boundNames(code: string): Set<string> {
  const names = new Set<string>();
  const add = (s: string | undefined) => s?.split(/[\s,()]+/).filter((x) => /^[A-Za-z_]\w*$/.test(x) && x !== '_').forEach((x) => names.add(x));
  for (const m of code.matchAll(/\b(?:let|var|case let|case var)\s+\(?([\w\s,]+)\)?/g)) add(m[1]);
  for (const m of code.matchAll(/\{\s*\(?([\w\s,]*?)\)?\s+in\b/g)) add(m[1]);
  for (const m of code.matchAll(/\bfor\s+\(?([\w\s,]+?)\)?\s+in\b/g)) add(m[1]);
  for (const m of code.matchAll(/\b(?:func|struct|enum|class|protocol|typealias)\s+(\w+)/g)) add(m[1]);
  for (const m of code.matchAll(/\bfunc\s+\w+\s*(?:<[^>]*>)?\(([^)]*)\)/g)) for (const p of m[1]!.split(',')) add(p.split(':')[0]!.trim().split(/\s+/).at(-1));
  return names;
}

/** 글자 하나하나가 코드인지 — 글(보간 \( … ) 안은 코드) · 주석은 false */
function codeMask(code: string): boolean[] {
  const mask = new Array<boolean>(code.length).fill(true);
  let i = 0;
  const str = (start: number): number => {
    // 글 하나를 건너뛰고 끝 다음 자리를 돌려준다. 보간 안은 코드로 두되 그 안의 글도 다시 건너뛴다
    let k = start + 1;
    mask[start] = false;
    while (k < code.length && code[k] !== '"' && code[k] !== '\n') {
      if (code.startsWith('\\(', k)) {
        mask[k] = mask[k + 1] = false;
        let depth = 1;
        k += 2;
        while (k < code.length && depth > 0) {
          if (code[k] === '"') {
            k = str(k);
            continue;
          }
          if (code[k] === '(') depth++;
          else if (code[k] === ')' && --depth === 0) break;
          k++;
        }
        mask[k] = false;
        k++;
      } else {
        mask[k] = false;
        if (code[k] === '\\') mask[++k] = false;
        k++;
      }
    }
    if (k < code.length) mask[k] = false;
    return k + 1;
  };
  while (i < code.length) {
    if (code.startsWith('//', i)) {
      while (i < code.length && code[i] !== '\n') mask[i++] = false;
    } else if (code[i] === '"') i = str(i);
    else i++;
  }
  return mask;
}

/** start 의 여는 괄호와 짝인 닫는 괄호 자리 — 글 · 주석 속 괄호는 세지 않는다. 짝이 없으면 -1 */
function matching(code: string, mask: boolean[], start: number): number {
  const open = code[start]!;
  const close = ({ '(': ')', '[': ']', '{': '}' } as Record<string, string>)[open]!;
  let depth = 0;
  for (let k = start; k < code.length; k++) {
    if (!mask[k]) continue;
    if (code[k] === open) depth++;
    else if (code[k] === close && --depth === 0) return k;
  }
  return -1;
}

/** 앱 쪽 이름으로 시작하는 식(이름 · .멤버 · 호출 · 첨자 · 뒤 클로저 이어짐)을 자리표시로 */
export function placeholderize(input: string, free: ReadonlySet<string>): string {
  const bound = boundNames(input);
  // 중괄호 안이 말줄임뿐인 자리 — 클로저 인자가 있으면 살리고 뷰 자리로 둔다. on…: { … } 은 인자 하나짜리 동작
  let code = input.replace(/(\bon\w+:\s*)\{\s*…\s*\}/g, '$1{ _ in }');
  code = code.replace(/(ForEach\([^\n{}]*\)\s*)\{\s*…\s*\}/g, '$1{ _ in <#T##…##EmptyView#> }');
  code = code.replace(/\{(\s*[\w\s,]+\s+in)?\s*…\s*\}/g, (_m, params: string | undefined) => `{${params ?? ''} <#T##…##EmptyView#> }`);
  const mask = codeMask(code);
  code = [...code].map((c, i) => (c === '…' && mask[i] && code[i - 1] !== '#' ? '<#…#>' : c)).join('');
  const m2 = codeMask(code);
  const id = /(?<![\w.$#])(\$?)([A-Za-z_]\w*)/g;
  let out = '';
  let last = 0;
  for (let m = id.exec(code); m; m = id.exec(code)) {
    if (!m2[m.index]) continue;
    const [whole, dollar, name] = m as unknown as [string, string, string];
    const after = code.slice(m.index + whole.length);
    // 인자 이름(title:) 은 그대로 — :: 는 아니다
    if (/^\s*:(?!:)/.test(after)) continue;
    const isFree = free.has(dollar + name) || free.has(name);
    if (!isFree || (!dollar && bound.has(name))) continue;
    // 뒤 이어짐 — .member · (…) · […] · 같은 줄의 뒤 클로저 { … } 를 한 덩어리로
    let j = m.index + whole.length;
    const swallowed: [number, number][] = [];
    for (;;) {
      const rest = code.slice(j);
      const member = /^\??\.[A-Za-z_]\w*/.exec(rest);
      if (member) {
        j += member[0].length;
        continue;
      }
      // 뒤 클로저 — 조건문(if · guard · while · switch …)의 몸은 삼키지 않는다
      const brace = /\b(?:if|else|guard|while|switch|for|case)\b/.test(code.slice(code.lastIndexOf('\n', m.index) + 1, m.index)) ? null : /^[ \t]*\{/.exec(rest);
      if (rest[0] === '(' || rest[0] === '[' || brace) {
        const at = brace ? j + brace[0].length - 1 : j;
        const end = matching(code, m2, at);
        if (end < 0) break;
        if (brace) swallowed.push([at, end]);
        j = end + 1;
        continue;
      }
      break;
    }
    const expr = code.slice(m.index, j);
    // 대입 받는 자리(x = …)는 자리표시가 될 수 없다 — 버리는 자리(_)로 두고 오른쪽 식만 검사한다
    if (/^\s*(?:=(?!=)|[+\-*/]=)/.test(code.slice(j))) out += code.slice(last, m.index) + '_';
    else {
      // 삼킨 뒤 클로저 안의 $0 은 그 클로저 것이라 셈에서 뺀다
      const outer = swallowed.reduceRight((t, [a, b]) => t.slice(0, a - m.index) + t.slice(b + 1 - m.index), expr);
      out += code.slice(last, m.index) + hole(expr, outer, code.slice(0, m.index), code.slice(j));
    }
    last = j;
    id.lastIndex = j;
  }
  out += code.slice(last);
  // 글 보간 안의 자리표시는 글로
  return out.replace(/\\\(<#((?:(?!#>)[\s\S])*)#>\)/g, (whole, t: string) => (t.startsWith('T##') ? whole : `\\(<#T##${t}##String#>)`));
}

/**
 * 자리표시 하나 — 둘레에서 형을 추론할 수 없는 자리는 형을 붙인다.
 * ForEach · List 의 자료는 [DocItem](아무 멤버나 읽히는 가짜 자료, DocFixtures.swift), .indices 는 Range<Int>,
 * 대문자로 시작하는 호출(SceneArt() 같은 앱 쪽 뷰)은 EmptyView. 그 밖은 형 없이(둘레가 정한다)
 */
function hole(expr: string, outer: string, before: string, after: string): string {
  // 자리표시 글 — 줄바꿈 · 안쪽 자리표시 표시는 지운다(자리표시는 한 줄 글이다)
  const text = expr.replace(/<#|#>/g, '').replace(/\s*\n\s*/g, ' ');
  const line = before.slice(before.lastIndexOf('\n') + 1);
  // 식 안의 클로저 인자($0 …)는 자리표시 밖에도 남긴다 — 빠지면 클로저의 인자 수가 달라진다
  const args = [...new Set(outer.match(/\$\d/g) ?? [])].sort();
  const wrap = (h: string) => (args.length ? `(${h}, ${args.join(', ')}).0` : h);
  const typed = (t: string) => wrap(`<#T##${text}##${t}#>`);
  if (/\.indices$/.test(expr)) return typed('Range<Int>');
  if (/\.enumerated\(\)$/.test(expr)) return typed('EnumeratedSequence<[DocItem]>');
  if (/(?:ForEach|List)\(\s*$/.test(before) && !expr.startsWith('$')) return typed(/^\s*,\s*id:\s*\\\.self/.test(after) ? '[String]' : '[DocItem]');
  if (/\btags:\s*$/.test(before) && !expr.startsWith('$')) return typed('[String]');
  // 수 바꾸기(Double(x) · String(x)) — 여러 init 중 하나로
  if (/\b(?:Double|CGFloat|Int|String)\(\s*$/.test(before) && /^\s*\)/.test(after)) return typed('Int');
  // 없음과 견주는 자리(error == nil) — 글 또는 없음으로
  if (/^\s*[=!]=\s*nil\b/.test(after)) return typed('String?');
  // 글자 하나를 받는 자리 — Text("…") 의 여러 init 중 하나로 정해 준다
  if (/\bText\(\s*$/.test(before) && /^\s*,\s*format:\s*\.number/.test(after)) return typed('Double');
  if (/\bText\(\s*$/.test(before) && /^\s*\)/.test(after)) return typed('String');
  if (/\b(?:TLink|TTag|TChip|TListItem|Label)\(\s*$/.test(before) && /^\s*[,)]/.test(after)) return typed('String');
  if (/\bTLink\(.*\bhref:\s*$/.test(line) || /\b(?:query|accessibilityValue\(|accessibilityLabel\()\s*:?\s*$/.test(before)) return typed('String');
  // 같음을 비교하는 자리(.id · trigger · .animation 의 value · .onChange(of:)) — 수로
  if (/(?:\.id\(|\btrigger:\s*|\.onChange\(of:\s*)$/.test(before) || (/\.animation\(/.test(line) && /\bvalue:\s*$/.test(before))) return typed('Int');
  if (/^[A-Z]\w*[({]/.test(expr) || /^[A-Z]\w*\s*\{/.test(expr)) return typed('EmptyView');
  // 한 줄 · 중괄호 안에 홀로 선 이름(앱 쪽 뷰 · 본문 자리) — 뷰로
  if (/^[a-z]\w*$/.test(expr) && /(?:^|[{;]\s*)$/.test(line) && !/get:\s*\{\s*$/.test(line) && /^[ \t]*(?:[;}\n]|\/\/|$)/.test(after)) return `<#T##${text}##EmptyView#>`;
  return wrap(`<#${text}#>`);
}

export interface Wrapped {
  name: string;
  text: string;
}

export function wrap(s: Snippet, name: string, free: ReadonlySet<string>): Wrapped {
  const code = placeholderize(s.code, free);
  const members: string[] = [];
  const fileLevel: string[] = [];
  const body: string[] = [];
  let target = body;
  let depth = 0;
  for (const line of code.split('\n')) {
    // 환경 값(ts)을 읽는 let 은 body 안에 둔다 — 멤버 초기값에서는 환경을 읽을 수 없다.
    // `.` 으로 시작하는 줄은 앞 줄에 이어 붙는 수식어라 앞 줄의 자리(멤버 · body)에 그대로 둔다
    if (depth === 0 && !line.trim().startsWith('.')) target = FILE_LEVEL.test(line) ? fileLevel : MEMBER.test(line) && !/^let\s.*\bts\./.test(line) ? members : body;
    target.push(line);
    const stripped = line.replace(/"(?:[^"\\]|\\.)*"/g, '').replace(/\/\/.*$/, '');
    depth = Math.max(0, depth + (stripped.match(/[{([]/g) ?? []).length - (stripped.match(/[})\]]/g) ?? []).length);
  }
  const declared = (n: string) => new RegExp(`\\b(var|let)\\s+${n}\\b`).test(s.code);
  const env: string[] = [];
  if (!declared('ts')) env.push('@Environment(\\.tenseigo) private var ts');
  if (/\bopenURL\b/.test(s.code) && !declared('openURL')) env.push('@Environment(\\.openURL) private var openURL');
  if (/\bdismiss\b/.test(s.code) && !declared('dismiss')) env.push('@Environment(\\.dismiss) private var dismiss');
  // 앞을 줄여 수식어(.safeAreaInset …)로 시작하는 조각 — 받을 뷰를 둔다
  const firstCode = body.findIndex((l) => l.trim() && !l.trim().startsWith('//'));
  if (firstCode >= 0 && body[firstCode]!.trim().startsWith('.')) body.splice(firstCode, 0, 'EmptyView()');
  const indent = (lines: string[], pad: string) => lines.map((l) => (l.trim() ? pad + l : '')).join('\n');
  const parts = [
    `// ${s.file}:${s.line}`,
    ...(fileLevel.length ? [indent(fileLevel, '')] : []),
    `struct ${name}: View {`,
    ...(env.length || members.length ? [indent([...env, ...members], '  ')] : []),
    '  var body: some View {',
    indent(body.length && body.some((l) => l.trim()) ? body : ['EmptyView()'], '    '),
    '  }',
    '}',
  ];
  return { name, text: parts.join('\n') };
}

export interface Generated {
  files: Record<string, string>;
  compiled: number;
  skipped: { file: string; line: number }[];
}

export function generateDocSnippets(snippets = collectSnippets(), free: ReadonlySet<string> = readFree()): Generated {
  const byPage = new Map<string, Snippet[]>();
  for (const s of snippets) byPage.set(s.file, [...(byPage.get(s.file) ?? []), s]);
  const files: Record<string, string> = {};
  const skipped: Generated['skipped'] = [];
  let compiled = 0;
  for (const [file, list] of byPage) {
    // 쪽 이름 — site/src/pages/data-display/Card.page.tsx → DataDisplay_Card
    const page = relative('site/src', file)
      .replace(/^pages\//, '')
      .replace(/\.page\.tsx?$|\.tsx?$/, '')
      .split(/[/\-.]/)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join('_');
    const chunks: string[] = [];
    list.forEach((s, i) => {
      if (PARTIAL.test(s.code)) {
        skipped.push({ file: s.file, line: s.line });
        return;
      }
      chunks.push(wrap(s, `DocSnippet_${page}_${i + 1}`, free).text);
      compiled++;
    });
    if (chunks.length) files[`${OUT_DIR}/${page}.swift`] = `${HEADER}\n// swiftlint:disable all\nimport SwiftUI\nimport TenseigoUI\n\n${chunks.join('\n\n')}\n`;
  }
  const manifest = `${HEADER}\n\n/// 감싼 조각 수 · 건너뛴(// snippet: partial) 조각 — DocSnippetsTests 가 출력한다\nenum DocSnippetsManifest {\n  static let compiled = ${compiled}\n  static let skipped: [String] = [\n${skipped.map((k) => `    "${k.file}:${k.line}",`).join('\n')}\n  ]\n}\n`;
  files[`${OUT_DIR}/DocSnippetsManifest.swift`] = manifest;
  return { files, compiled, skipped };
}

/** 자리표시로 바꿀 이름 — 앱 쪽 이름(names)과 아직 패키지에 없는 부품 · 도구(pending, 테스트가 따로 알린다) */
export function readFree(root = repo): Set<string> {
  const json = JSON.parse(readFileSync(join(root, FREE_NAMES), 'utf8')) as { names: string[]; pending: string[] };
  return new Set([...json.names, ...json.pending]);
}

// 실행 파일과 비교 — 링크 경로(/tmp 등)로 실행해도 맞게 실제 경로로
if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) {
  const g = generateDocSnippets();
  rmSync(join(repo, OUT_DIR), { recursive: true, force: true });
  mkdirSync(join(repo, OUT_DIR), { recursive: true });
  for (const [path, text] of Object.entries(g.files)) writeFileSync(join(repo, path), text);
  console.log(`✓ ${OUT_DIR} — 조각 ${g.compiled}개 · 건너뜀 ${g.skipped.length}개 (${Object.keys(g.files).length} 파일)`);
}
