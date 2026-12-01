/**
 * 웹 부품의 기본 문구 사전(src/lib/uiText.ts 의 UI_MESSAGES — ko · ja)에서 SwiftUI 사전을 만든다.
 *   ios/Sources/TenseigoUI/Text/TenseigoMessages+Fields.swift — 키마다 Swift 칸(타입은 값 모양에서)
 *   ios/Sources/TenseigoUI/Resources/Text/ui-text.json        — 언어마다 값
 * 문구는 한 곳(uiText.ts)에서만 고치고 이 스크립트를 다시 돌린다. web/ui/test/ios-ui-text.test.ts 가 어긋남을 잡는다.
 * 실행: pnpm --filter @tenseigo/ui ios-ui-text
 */
import { realpathSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { UI_MESSAGES } from '../src/lib/uiText.ts';

const repo = join(import.meta.dirname, '../../../');
export const OUTPUTS = {
  swift: 'ios/Sources/TenseigoUI/Text/TenseigoMessages+Fields.swift',
  json: 'ios/Sources/TenseigoUI/Resources/Text/ui-text.json',
} as const;

// 묶음 → Swift 타입 이름. status · stamps 는 상태 코드 · 도장 id(native_review · taihen-yokudekimashita …)가 키라 칸이 아니라 사전으로 낸다
const GROUPS = { ui: 'UI', learn: 'Learn' } as const;
const KEYED = ['status', 'stamps'] as const;
const SWIFT_RESERVED = new Set(
  'associatedtype class deinit enum extension fileprivate func import init inout internal let open operator private precedencegroup protocol public rethrows static struct subscript typealias var break case catch continue default defer do else fallthrough for guard if in repeat return throw switch where while as Any false is nil self Self super throws true try'.split(' '),
);

/** 값 모양 → Swift 타입. 사전에 있는 모양만(글 · 글 목록 · 글 사전 · 글 목록 사전) — 새 모양이 생기면 멈춘다 */
export function swiftType(v: unknown, where: string): string {
  if (typeof v === 'string') return 'String';
  const isStrings = (x: unknown) => Array.isArray(x) && x.every((s) => typeof s === 'string');
  if (isStrings(v)) return '[String]';
  if (v && typeof v === 'object' && !Array.isArray(v)) {
    const vals = Object.values(v);
    if (vals.every((s) => typeof s === 'string')) return '[String: String]';
    if (vals.every(isStrings)) return '[String: [String]]';
  }
  throw new Error(`ios-ui-text: Swift 로 낼 수 없는 값 모양 — ${where}: ${JSON.stringify(v)?.slice(0, 80)}`);
}

export function field(key: string, where: string) {
  if (!/^[a-z][A-Za-z0-9]*$/.test(key)) throw new Error(`ios-ui-text: Swift 이름으로 쓸 수 없는 키 — ${where}.${key}`);
  return SWIFT_RESERVED.has(key) ? `\`${key}\`` : key;
}

// 화면에 나갈 글 — 짝 없는 서로게이트 · 제어 문자(줄바꿈 · 탭 빼고) · 보이지 않는 서식 문자는 JSON 이스케이프(\\u001b)로 숨어
// 숨은 글자 검사를 지나고, Swift JSONDecoder 는 짝 없는 서로게이트에서 사전 전체를 버린다 — 만들 때 막는다
// 범주로 막는다(제어 · 서식 · 사용자 정의 · 서로게이트 · 줄 · 문단 구분) — 목록으로 하나씩 적으면 빠지는 것이 생긴다(방향 격리 · 태그 문자).
// 한글 채움 · 변형 선택자처럼 범주 밖이지만 보이지 않는 글자도 함께. 줄바꿈 · 탭은 글 안에서 쓰므로 뺀다
const BAD_CHAR = /(?![\n\t])[\p{Cc}\p{Cf}\p{Co}\p{Cs}\p{Zl}\p{Zp}\u034F\u115F\u1160\u180E\u3164\uFE00-\uFE0F\uFFA0]/u;
// 짝 없는 서로게이트 — u 플래그 없이 코드 단위로 본다(String.isWellFormed 는 tsconfig 의 lib 밖)
const LONE_SURROGATE = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;
export function checkText(v: unknown, where: string): void {
  if (typeof v === 'string') {
    if (LONE_SURROGATE.test(v) || BAD_CHAR.test(v)) throw new Error(`ios-ui-text: 화면 글에 쓸 수 없는 글자 — ${where}: ${JSON.stringify(v).slice(0, 80)}`);
  } else if (Array.isArray(v)) v.forEach((x, i) => checkText(x, `${where}[${i}]`));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) {
    checkText(k, `${where} 의 키`);
    checkText(x, `${where}.${k}`);
  }
}

export function generateIosUiText(messages = UI_MESSAGES): Record<string, string> {
  // 언어가 늘면 SwiftUI 사전에서 조용히 빠진다 — TenseigoLanguage 와 함께 늘린다
  if (Object.keys(messages).sort().join() !== 'ja,ko') throw new Error(`ios-ui-text: 모르는 언어 — ${Object.keys(messages).join(', ')} (TenseigoLanguage 와 함께 더하세요)`);
  const { ko, ja } = messages;
  // 묶음이 늘면 Swift 에 칸이 없어 조용히 버려진다 — 아는 묶음만
  for (const lang of [ko, ja]) if (Object.keys(lang).sort().join() !== [...Object.keys(GROUPS), ...KEYED].sort().join()) throw new Error(`ios-ui-text: 모르는 묶음 — ${Object.keys(lang).join(', ')}`);
  checkText({ ko, ja }, 'UI_MESSAGES');
  const structs: string[] = [];
  for (const [group, type] of Object.entries(GROUPS) as [keyof typeof GROUPS, string][]) {
    const a = ko[group] as unknown as Record<string, unknown>;
    const b = ja[group] as unknown as Record<string, unknown>;
    const keys = Object.keys(a);
    // 두 언어가 같은 키 · 같은 모양이어야 한 타입으로 읽는다(TypeScript 가 이미 막지만 한 번 더)
    if (keys.join() !== Object.keys(b).join()) throw new Error(`ios-ui-text: ${group} 의 ko · ja 키가 다릅니다`);
    const fields = keys.map((k) => {
      const t = swiftType(a[k], `ko.${group}.${k}`);
      if (swiftType(b[k], `ja.${group}.${k}`) !== t) throw new Error(`ios-ui-text: ${group}.${k} 의 ko · ja 모양이 다릅니다`);
      const empty = t === 'String' ? '""' : t === '[String]' ? '[]' : '[:]';
      return { decl: `    public let ${field(k, group)}: ${t}`, read: `      ${field(k, group)} = c.read(${t}.self, "${k}", or: ${empty})` };
    });
    // 큰 묶음이라 값이 아니라 참조로 — 환경을 복사할 때마다 700개 가까운 글을 함께 복사하지 않게.
    // 빠진 키는 빈 값으로 읽는다(사전이 어긋나도 앱이 멈추지 않게 — 어긋남은 web/ui 테스트가 CI 에서 잡는다)
    structs.push(`  /// ${group} 묶음(uiText.ts 의 ${group === 'ui' ? 'UiText' : 'LearnText'})
  public final class ${type}: Sendable, Equatable, Decodable {
${fields.map((f) => f.decl).join('\n')}

    public required init(from decoder: any Decoder) throws {
      let c = try decoder.container(keyedBy: TextKey.self)
${fields.map((f) => f.read).join('\n')}
    }

    /// 같은 사전에서 나온 같은 묶음인지 — 내장 사전은 언어마다 하나라 참조로 견준다
    public static func == (a: ${type}, b: ${type}) -> Bool { a === b }
  }`);
  }
  for (const group of KEYED) {
    for (const lang of ['ko', 'ja'] as const) {
      if (swiftType(messages[lang][group], `${lang}.${group}`) !== '[String: String]') throw new Error(`ios-ui-text: ${group} 는 코드 → 글 사전이어야 합니다`);
    }
    if (Object.keys(ko[group]).join() !== Object.keys(ja[group]).join()) throw new Error(`ios-ui-text: ${group} 의 ko · ja 키가 다릅니다`);
  }

  const swift = `// web/ui/scripts/ios-ui-text.ts 가 web/ui/src/lib/uiText.ts 에서 만든 파일입니다. 손으로 고치지 말고 문구는 uiText.ts 에서 고친 뒤 스크립트를 다시 돌리세요.

extension TenseigoMessages {
${structs.join('\n\n')}
}
`;
  // 키 순서를 그대로 둔 JSON — 사람이 diff 로 문구 바뀜을 읽을 수 있게 들여쓰기
  const json = `${JSON.stringify({ ko, ja }, null, 2)}\n`;
  return { [OUTPUTS.swift]: swift, [OUTPUTS.json]: json };
}

// 실행 파일과 비교 — 링크 경로(/tmp 등)로 실행해도 맞게 실제 경로로(import.meta.main 은 Node 24.2 부터)
if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) {
  const out = generateIosUiText();
  for (const [path, text] of Object.entries(out)) writeFileSync(join(repo, path), text);
  console.log(`✓ ${Object.keys(out).join(' · ')}`);
}
