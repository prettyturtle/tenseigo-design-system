import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

// 문서 예제 · 계약 메모의 SwiftUI · Compose 코드가 DESIGN.md 「이름 규칙」대로 실제 토큰 이름만 쓰는지 본다.
// 부품은 T<이름>, 토큰은 Tenseigo<묶음>(상수) · 환경의 ts.<묶음> / Tenseigo.<묶음>(모드마다 다른 값)
const root = join(import.meta.dirname, '../..');
const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));

interface Snippet {
  where: string;
  lang: 'swift' | 'kotlin';
  code: string;
}

function snippets(): Snippet[] {
  const out: Snippet[] = [];
  for (const f of walk(join(root, 'site/src')).filter((f) => /\.tsx?$/.test(f))) {
    const src = readFileSync(f, 'utf8');
    const at = (i: number) => `${relative(root, f)}:${src.slice(0, i).split('\n').length}`;
    for (const m of src.matchAll(/\b(swift|kotlin)\s*:\s*`((?:\\[\s\S]|[^`\\])*)`/g)) out.push({ where: at(m.index), lang: m[1] as Snippet['lang'], code: m[2]! });
    for (const m of src.matchAll(/lang:\s*'(swift|kotlin)',\s*code:\s*`((?:\\[\s\S]|[^`\\])*)`/g)) out.push({ where: at(m.index), lang: m[1] as Snippet['lang'], code: m[2]! });
  }
  for (const f of walk(join(root, 'web/ui/src')).filter((f) => f.endsWith('.contract.json'))) {
    const p = JSON.parse(readFileSync(f, 'utf8')).platform ?? {};
    for (const [key, lang] of [['swiftui', 'swift'], ['compose', 'kotlin']] as const) if (p[key]) out.push({ where: `${relative(root, f)} platform.${key}`, lang, code: JSON.stringify(p[key]) });
  }
  return out;
}

/**
 * 생성된 토큰 파일에서 타입 → 멤버 이름. 타입 이름으로 바로 쓰는 멤버(static · case · object 멤버)와
 * 환경 값으로만 닿는 인스턴스 멤버(ts.colors.textMuted 의 textMuted)를 나눈다. 중첩 타입(TenseigoComponent.Button)은 점으로 잇는다
 */
interface Index {
  statics: Map<string, Set<string>>;
  instances: Map<string, Set<string>>;
}
const put = (m: Map<string, Set<string>>, t: string, n: string) => (m.get(t) ?? m.set(t, new Set()).get(t)!).add(n);

function swiftIndex(): Index {
  const idx: Index = { statics: new Map(), instances: new Map() };
  const stack: { name: string; indent: number }[] = [];
  for (const line of readFileSync(join(root, 'ios/Sources/TenseigoTokens/Tokens.swift'), 'utf8').split('\n')) {
    const indent = line.length - line.trimStart().length;
    if (stack.length && indent <= stack.at(-1)!.indent && line.trim() === '}') stack.pop();
    const owner = stack.map((s) => s.name).join('.');
    const type = /^\s*(?:public )?(?:enum|struct|extension) (\w+)/.exec(line);
    if (type) {
      const name = owner ? `${owner}.${type[1]}` : type[1]!;
      if (owner) put(idx.statics, owner, type[1]!);
      idx.statics.get(name) ?? idx.statics.set(name, new Set());
      if (line.trimEnd().endsWith('{')) stack.push({ name: type[1]!, indent });
      for (const c of /\{\s*case ([\w, ]+)\}/.exec(line)?.[1]?.split(',') ?? []) put(idx.statics, name, c.trim());
      continue;
    }
    const member = /^\s*(?:public )?(static )?(?:let|var|func) (\w+)/.exec(line);
    if (owner && member) put(member[1] ? idx.statics : idx.instances, owner, member[2]!);
    const cases = /^\s*case ([\w, ]+)$/.exec(line);
    if (owner && cases) for (const n of cases[1]!.split(',')) put(idx.statics, owner, n.trim());
  }
  return idx;
}

function kotlinIndex(): Index {
  const idx: Index = { statics: new Map(), instances: new Map() };
  let owner = '';
  let dataClass = false;
  let companion = -1;
  for (const line of readFileSync(join(root, 'tokens/dist/Tokens.kt'), 'utf8').split('\n')) {
    const type = /^(object|data class|enum class|class) (\w+)(?:\((.*)\))?/.exec(line);
    if (type) {
      owner = type[2]!;
      dataClass = type[1] === 'data class';
      companion = -1;
      idx.statics.get(owner) ?? idx.statics.set(owner, new Set());
      for (const p of type[3]?.matchAll(/val (\w+)/g) ?? []) put(idx.instances, owner, p[1]!);
      for (const c of /\{\s*([A-Z][\w, ]+)\}/.exec(line)?.[1]?.split(',') ?? []) put(idx.statics, owner, c.trim());
      continue;
    }
    // 동반 객체 안(들여쓰기로 범위를 잰다)의 멤버만 타입 이름으로 쓴다
    const indent = line.length - line.trimStart().length;
    if (/^\s+companion object/.test(line) && !line.trimEnd().endsWith('}')) companion = indent;
    else if (companion >= 0 && indent === companion && line.trim() === '}') companion = -1;
    // 데이터 클래스의 멤버는 인스턴스 값(ts.colors.x 처럼 환경으로), 동반 객체와 object 의 멤버는 타입 이름으로 쓴다
    const member = /^\s+(?:const )?(val|fun) (?:<[^>]+> )?(\w+)/.exec(line);
    if (owner && member) put(dataClass && companion < 0 ? idx.instances : idx.statics, owner, member[2]!);
  }
  return idx;
}

// 토큰을 T 로 줄인 옛 이름 · 없는 단수형 · 앞글자 없는 묶음 이름. T<이름> 은 부품 자리라 토큰과 섞지 않는다
const OLD_NAMES = /\b((?:T(?:Space|Type|Color|Colors|Radius|Motion|Size|Font|Ease|Duration|State|Elevation|Haptic|Springs|Tokens)|Tenseigo(?:Color|Type|Font))(?!\w)|TenseigoTokens(?=\.[a-z])|(?:space|Space|radius|Radius|Breakpoint|Motion|Typography)(?=\.[A-Za-z0-9])|Color\.t(?=[A-Z]))/;
// SwiftUI 의 .t<이름> 수식어 · 값은 부품 것만(.tDialog · .tSheet) — .tCaption · .tGentle 같은 토큰 줄임은 쓰지 않는다
const components = new Set(walk(join(root, 'web/ui/src')).filter((f) => f.endsWith('.contract.json')).map((f) => f.split('/').at(-1)!.replace('.contract.json', '')));
const SWIFT_T_MEMBER_EXTRA = new Set(['Toaster']);
// 모드 · 밀도마다 다른 값은 환경에서 — Swift `@Environment(\.tenseigo) var ts`, Compose `Tenseigo` CompositionLocal.
// 값은 멤버를 확인할 토큰 타입, 'index' 는 ts.elevation[1] 처럼 번호로만(멤버는 TenseigoElevation 의 것), 'fonts' 는 글꼴 묶음 이름(TenseigoFontFamily 의 경우),
// 'mode' 는 지금 모드 값(ts.theme · ts.reduceMotion 처럼 — ios/Sources/TenseigoUI/Theme.swift 의 TenseigoEnvironment), 'messages' 는 문구 사전(ts.messages.ui · learn · status · stamps)
const ENV = {
  swift: { colors: 'TenseigoColors', type: 'TenseigoTypeScale', springs: 'TenseigoSprings', elevation: 'index', theme: 'mode', season: 'mode', density: 'mode', reduceMotion: 'mode', language: 'mode', messages: 'messages' },
  kotlin: { colors: 'TenseigoColors', type: 'TenseigoTypeScale', springs: 'TenseigoSprings', elevation: 'index', fonts: 'fonts' },
} as const;
// 토큰이 아닌 진입점 — SwiftUI 는 모듈 이름(.tenseigo(...) 수식어가 루트), Compose 는 테마 제공자.
// TenseigoMessages 는 문구 사전(TenseigoUI) — 토큰이 아니라 fill · fillJosa · josa · builtin 을 쓴다
const RUNTIME = { swift: /^Tenseigo(UI|Tokens|Messages)$/, kotlin: /^TenseigoProvider$/ };

describe('네이티브 예제 · 계약 메모의 토큰 이름', () => {
  const all = snippets();
  const index = { swift: swiftIndex(), kotlin: kotlinIndex() };

  it('예제를 찾았다', () => {
    expect(all.filter((s) => s.lang === 'swift').length).toBeGreaterThan(300);
    expect(all.filter((s) => s.lang === 'kotlin').length).toBeGreaterThan(300);
    expect(index.swift.statics.get('TenseigoComponent.Button')?.has('heightMd')).toBe(true);
    expect(index.swift.instances.get('TenseigoColors')?.has('buttonPrimaryBg')).toBe(true);
    expect(index.swift.statics.get('TenseigoSprings')?.has('pressScale')).toBe(false);
    expect(index.kotlin.statics.get('TenseigoSpace')?.has('s4')).toBe(true);
    expect(index.kotlin.instances.get('TenseigoColors')?.has('textMuted')).toBe(true);
    expect(index.kotlin.statics.get('TenseigoColors')?.has('resolve')).toBe(true);
    expect(index.kotlin.instances.get('TenseigoElevation')?.has('blur')).toBe(true);
    expect(index.swift.statics.get('TenseigoFontFamily')?.has('mono')).toBe(true);
    // 규칙이 실제로 잡는지 — 옛 이름 · 앞글자 없는 묶음 · 토큰 줄임
    for (const l of ['TSpace.s2', 'TenseigoColor.text', 'Space.s3', 'spacing: space.4', 'RoundedCornerShape(radius.lg)', 'Color.tSurface2', 'radius = TRadius.Lg', 'let c: TColor?', '[TSpace]', 'TenseigoTokens.socialButtonBg']) expect(OLD_NAMES.test(l), l).toBe(true);
    for (const l of ['TenseigoSpace.s2', 'TButton(', 'ts.colors.text', 'TImageRadius.Lg', 'TColorPicker(', 'TStateView {', 'import TenseigoTokens', 'TenseigoTokens.TenseigoSpace.s2', '.padding(.horizontal, space)']) expect(OLD_NAMES.test(l), l).toBe(false);
    expect(components.has('Dialog') && !components.has('Caption')).toBe(true);
  });

  it('옛 이름(TSpace · TType · TenseigoColor 등)을 쓰지 않는다', () => {
    const bad = all.filter((s) => s.code.split('\n').some((l) => !/^\s*import /.test(l) && OLD_NAMES.test(l))).map((s) => `${s.where} — ${OLD_NAMES.exec(s.code)![1]}`);
    expect(bad).toEqual([]);
  });

  it('SwiftUI 의 .t<이름> 은 부품 수식어 · 값만(.tCaption · .tGentle 같은 토큰 줄임 없이)', () => {
    const bad = all
      .filter((s) => s.lang === 'swift')
      .flatMap((s) => [...s.code.matchAll(/\.t([A-Z]\w*)/g)].filter((m) => !components.has(m[1]!) && !SWIFT_T_MEMBER_EXTRA.has(m[1]!)).map((m) => `${s.where} — ${m[0]}`));
    expect(bad).toEqual([]);
  });

  it('Tenseigo<묶음>.<이름> 은 생성된 토큰 파일의 타입 멤버다(모드마다 다른 값은 환경으로)', () => {
    const bad: string[] = [];
    for (const s of all) {
      // Compose 토큰(Tokens.kt)은 아직 일부만 나온다 — 거기 없는 묶음은 SwiftUI 와 같은 이름이어야 한다(Android 토큰을 넓힐 때 그 이름으로 낸다)
      const idx = s.lang === 'kotlin' ? new Map([...index.swift.statics, ...index.kotlin.statics]) : index.swift.statics;
      for (const m of s.code.matchAll(/\b(Tenseigo[A-Z]\w*)((?:\.[A-Za-z]\w*)*)/g)) {
        if (RUNTIME[s.lang].test(m[1]!)) continue;
        if (!idx.has(m[1]!)) {
          bad.push(`${s.where} — ${m[1]} 타입이 없음`);
          continue;
        }
        let type = m[1]!;
        for (const seg of m[2]!.split('.').filter(Boolean)) {
          if (idx.has(`${type}.${seg}`)) type = `${type}.${seg}`;
          else {
            if (!idx.get(type)!.has(seg)) bad.push(`${s.where} — ${type}.${seg} 가 없음`);
            break;
          }
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it('SwiftUI 환경 값 목록(ENV.swift)이 TenseigoEnvironment 의 공개 값과 같다', () => {
    const theme = readFileSync(join(root, 'ios/Sources/TenseigoUI/Theme.swift'), 'utf8');
    const body = theme.split('public struct TenseigoEnvironment')[1]?.split('public init')[0] ?? '';
    const after = theme.split('public struct TenseigoEnvironment')[1] ?? '';
    // 저장 값(public let)과, 모드에서 꺼내는 값(public var x: T {) 둘 다
    const names = [...body.matchAll(/public let (\w+)/g), ...after.split('\n}\n')[0]!.matchAll(/public var (\w+): \w+ \{/g)].map((m) => m[1]);
    expect(names.sort()).toEqual(Object.keys(ENV.swift).sort());
  });

  it('SwiftUI 문구(ts.messages.ui.<이름> · TenseigoMessages.<함수>)는 생성된 사전에 있는 것만', () => {
    const fields = readFileSync(join(root, 'ios/Sources/TenseigoUI/Text/TenseigoMessages+Fields.swift'), 'utf8');
    const groupFields = (cls: string) => new Set([...(fields.split(`public final class ${cls}:`)[1]?.split('public required init')[0] ?? '').matchAll(/public let `?(\w+)`?:/g)].map((m) => m[1]));
    const known = { ui: groupFields('UI'), learn: groupFields('Learn') } as Record<string, Set<string | undefined>>;
    expect(known.ui!.has('cancel') && known.learn!.size > 10).toBe(true);
    const bad: string[] = [];
    for (const s of all.filter((x) => x.lang === 'swift')) {
      for (const m of s.code.matchAll(/\bts\.messages\.(ui|learn)\.(\w+)/g)) if (!known[m[1]!]!.has(m[2])) bad.push(`${s.where} — ${m[0]}`);
      for (const m of s.code.matchAll(/\bTenseigoMessages\.(\w+)/g)) if (!['fill', 'fillJosa', 'josa', 'builtin'].includes(m[1]!)) bad.push(`${s.where} — ${m[0]}`);
    }
    expect(bad).toEqual([]);
  });

  it('환경 값(ts.<묶음> · Tenseigo.<묶음>)은 정해 둔 묶음과 실제 멤버만', () => {
    const bad: string[] = [];
    for (const s of all) {
      const env = ENV[s.lang] as Record<string, string>;
      const re = s.lang === 'swift' ? /\bts\.(\w+)(?:\[\d\])?(?:\.(\w+))?/g : /\bTenseigo\.(\w+)(?:\[\d\])?(?:\.(\w+))?/g;
      for (const m of s.code.matchAll(re)) {
        const kind = env[m[1]!];
        const indexed = m[0].includes('[');
        if (!Object.hasOwn(env, m[1]!)) bad.push(`${s.where} — ${m[0]} (묶음은 ${Object.keys(env).join(' · ')})`);
        else if (kind === 'index' && !indexed && m[2]) bad.push(`${s.where} — ${m[0]} (번호로만: ${m[1]}[0])`);
        else if (kind === 'index' && indexed && m[2] && !index[s.lang].instances.get('TenseigoElevation')?.has(m[2])) bad.push(`${s.where} — ${m[0]} 가 없음`);
        else if (kind === 'fonts' && !index.swift.statics.get('TenseigoFontFamily')?.has(m[2] ?? '')) bad.push(`${s.where} — ${m[0]} (글꼴은 TenseigoFontFamily 의 묶음)`);
        else if (kind === 'mode' && m[2] && m[2] !== 'rawValue') bad.push(`${s.where} — ${m[0]} (모드 값에는 멤버가 없다)`);
        else if (kind === 'messages' && m[2] && !['ui', 'learn', 'status', 'stamps'].includes(m[2])) bad.push(`${s.where} — ${m[0]} (문구 묶음은 ui · learn · status · stamps)`);
        else if (kind !== 'index' && kind !== 'fonts' && kind !== 'mode' && kind !== 'messages' && m[2] && !index[s.lang].instances.get(kind!)?.has(m[2])) bad.push(`${s.where} — ${m[0]} 가 없음`);
      }
      if (s.lang === 'swift')
        for (const m of s.code.matchAll(/\bfamily:\s*\.(\w+)/g)) if (!index.swift.statics.get('TenseigoFontFamily')?.has(m[1]!)) bad.push(`${s.where} — family: .${m[1]} (글꼴은 TenseigoFontFamily)`);
    }
    expect(bad).toEqual([]);
  });

  it('SwiftUI 일본어 대사(ts.type.jaLine)는 일본어 글꼴로 — 웹 .jp 와 같게 family: .jp', () => {
    const bad = all.filter((s) => s.lang === 'swift').flatMap((s) => [...s.code.matchAll(/\.tenseigoText\(ts\.type\.jaLine\b[^)]*\)/g)].filter((m) => !/family:\s*\.jp\b/.test(m[0])).map((m) => `${s.where} — ${m[0]}`));
    expect(bad).toEqual([]);
  });

  it('SwiftUI 글자 스타일은 .tenseigoText(ts.type.<역할>) — Font 가 아니라 행간 · 자간까지 담는다', () => {
    // 시스템 글꼴(.font(.title) · .font(.system(…)))은 두고, 토큰 글자 역할을 .font 로 입히는 것만 막는다
    const TOKEN_FONT = /\.font\(\s*(?:ts\.type|Tenseigo|type\.|(?:display|title|headline|jaLine|body|label|caption|pron)\b)|\.fontDesign\(\s*\.?(?:sans|jp|mono)\b/;
    for (const l of ['.font(.title)', '.font(.system(size: 12))', '.fontDesign(.monospaced)']) expect(TOKEN_FONT.test(l), l).toBe(false);
    for (const l of ['.font(type.title)', '.font(ts.type.body)', '.font(caption.bold())', '.fontDesign(jp)', '.fontDesign(.mono)']) expect(TOKEN_FONT.test(l), l).toBe(true);
    const bad = all.filter((s) => s.lang === 'swift' && TOKEN_FONT.test(s.code)).map((s) => s.where);
    expect(bad).toEqual([]);
  });
});
