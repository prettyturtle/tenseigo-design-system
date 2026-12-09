import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// SwiftUI 부품도 토큰만 — 웹 lint(scripts/lint.ts)의 「값을 직접 쓰지 않는다」를 Swift 소스에. 색 · 간격 · 모서리 · 크기 · 시간 · 곡선 · 글자 · 투명도.
// 꼭 써야 하는 값은 그 줄 끝 주석에 `// tokens-only: <이유>`(네 글자 이상)를 단다 — 한 줄에 위반 하나만 가린다.
// vitest 에 두는 까닭: turbo 의 ui#test 는 ios/** 를 입력으로 봐서 Swift 만 바뀌어도 다시 돈다(lint 작업은 그렇지 않다).
// 한계: 정규식이라 값을 함수로 감싸 넘기는 것까지 따라가지는 않는다 — 리뷰가 본다
const repo = new URL('../../../', import.meta.url);
const SOURCES = 'ios/Sources/TenseigoUI';
// 카탈로그 앱도 같은 규칙 — 부품을 보여 주는 화면이 값을 지어내면 부품이 맞는지 볼 수 없다
const CATALOG = 'ios/Catalog/Sources';
// 생성 파일 — 정확한 경로와 머리말이 둘 다 맞을 때만 뺀다(이름 끝만 보면 손으로 쓴 Foo+Names.swift 도 빠진다)
const GENERATED = new Set([`${SOURCES}/Icons/TIcon+Names.swift`, `${SOURCES}/Text/TenseigoMessages+Fields.swift`]);
const GENERATED_HEADER = /^\/\/ web\/ui\/scripts\/ios-[\w-]+\.ts 가 .* 만든 파일입니다\. 손으로 고치지 말고/;

/**
 * 주석 · 문자열 · 정규식 리터럴을 왼쪽부터 한 번에 지운다(줄 수 그대로, 문자열은 양끝 " 를 남겨 Color("…") 를 알아보게).
 * 따로따로 지우면 문자열 속 "/*" 나 주석 속 """ 가 뒤 코드를 삼킨다. 닫히지 않은 것은 끝까지로 본다(되감기가 길이의 제곱이 되지 않게).
 * 진짜 줄 주석에 든 `tokens-only:` 만 예외로 기록한다
 */
export function codeOnly(source: string): { code: string; exempt: Set<number> } {
  const exempt = new Set<number>();
  const blank = (s: string) => s.replace(/[^\n]/g, ' ');
  const TOKEN = /\/\*[\s\S]*?(?:\*\/|$)|\/\/[^\n]*|(#+)\/[\s\S]*?\/\1|(#+)"""[\s\S]*?(?:"""\2|$)|"""[\s\S]*?(?:"""|$)|(#+)"[^\n]*?"\3|"(?:[^"\\\n]|\\.)*"?/g;
  const code = source.replace(TOKEN, (m, _a, _b, _c, offset: number) => {
    if (m.startsWith('//')) {
      if (/^\/\/\s*tokens-only:\s*\S.{3,}/.test(m)) exempt.add(source.slice(0, offset).split('\n').length);
      return blank(m);
    }
    if (m.startsWith('/*') || /^#+\//.test(m)) return blank(m);
    // 문자열 — 양끝 따옴표만 남긴다
    const body = blank(m);
    return m.length >= 2 ? `"${body.slice(1, -1)}"` : body;
  });
  return { code, exempt };
}

const NUM = String.raw`-?(?:\d+(?:\.\d*)?|\.\d+)`;
// 0 · 1 처럼 값이 아닌 숫자(없음 · 그대로)는 둔다
const NN = String.raw`(?!-?[01](?:\.0+)?(?![\d.]))${NUM}(?![\w.])`;
const NZ = String.raw`(?!-?0(?:\.0+)?(?![\d.]))${NUM}(?![\w.])`;
const SYSTEM_COLOR = 'red|orange|yellow|green|mint|teal|cyan|blue|indigo|purple|pink|brown|white|black|gray|primary|secondary|tertiary|quaternary|accentColor|\\w+Material';
const r = (s: string) => new RegExp(s, 'g');
const RULES: [RegExp, string][] = [
  [r(String.raw`\bColor(?:\.init)?\(\s*(?:red|white|hue|hex:|uiColor:|\.(?!sRGB\b|displayP3\b)\w|\.sRGB|\.displayP3|")|\bUIColor\(\s*(?:red|white|hue|named|displayP3Red)|#colorLiteral|\b(?:Color|UIColor)\w*\([^)\n]*?\b0x[0-9A-Fa-f_]{3,}`), '색을 직접 만들었습니다 — ts.colors.* 를 쓰세요'],
  [r(String.raw`\b(?:Color|UIColor)\.(?:${SYSTEM_COLOR}|label|systemBlue)\b`), '시스템 색 — ts.colors.* 를 쓰세요'],
  // 그림자 색(검정 + 토큰 투명도)은 둔다 — elevation 토큰이 투명도만 갖는다
  [r(String.raw`\.(?:foregroundStyle|foregroundColor|background|fill|stroke|strokeBorder|tint|accentColor|border|overlay)\([^)\n]*?(?<![\w.])\.(?:${SYSTEM_COLOR})\b`), '시스템 색 — ts.colors.* 를 쓰세요'],
  [r(String.raw`\.(?:padding|contentMargins|safeAreaPadding)\(\s*(?:\.\w+\s*,\s*|\[[^\]]*\]\s*,\s*)?${NN}\s*\)|\bEdgeInsets\([^)]*?\b(?:top|leading|bottom|trailing):\s*${NN}|\bspacing:\s*${NN}|\bSpacer\(\s*minLength:\s*${NN}`), '간격을 숫자로 — TenseigoSpace.s* 를 쓰세요'],
  [r(String.raw`\bcornerRadius:\s*${NN}`), '모서리를 숫자로 — TenseigoRadius.* 를 쓰세요'],
  [r(String.raw`\b(?:width|height|minWidth|minHeight|maxWidth|maxHeight|idealWidth|idealHeight|lineWidth):\s*${NN}|\.(?:offset|position)\([^)]*?\b(?:x|y):\s*${NN}|\.(?:blur|shadow)\([^)]*?\b(?:radius|x|y):\s*${NN}`), '크기 · 굵기 · 거리를 숫자로 — 부품 토큰(TenseigoComponent.*) · TenseigoSize · TenseigoSpace 를 쓰세요'],
  [r(String.raw`\b(?:duration|response|dampingFraction|bounce|blendDuration|delay):\s*${NZ}|\.delay\(\s*${NZ}\s*\)`), '시간 · 스프링 값을 숫자로 — TenseigoDuration · ts.springs · TenseigoEase 를 쓰세요'],
  [r(String.raw`(?:\banimation|\bwithAnimation)\(\s*\.(?:default|linear|easeIn|easeOut|easeInOut|spring|interactiveSpring|interpolatingSpring|snappy|bouncy|smooth)\b|\bAnimation\.(?:default|linear|easeIn|easeOut|easeInOut|spring|snappy|bouncy|smooth)\b|\.timingCurve\(|(?<![\w.])\.(?:easeIn|easeOut|easeInOut|interactiveSpring|interpolatingSpring)\b`), '시스템 곡선 · 스프링 — TenseigoEase · ts.springs 를 쓰세요'],
  [r(String.raw`\.system\(\s*(?:size:\s*${NUM}|\.)|\b(?:systemFont|monospacedSystemFont|monospacedDigitSystemFont|boldSystemFont|italicSystemFont)\(\s*ofSize:\s*${NUM}|\bFont\.custom\(|\bUIFont\(\s*name:|\.font\(\s*\.(?:largeTitle|title|title2|title3|headline|subheadline|body|callout|footnote|caption|caption2)\b|\.fontWeight\(|\.(?:lineSpacing|kerning|tracking)\(\s*${NN}\s*\)`), '글자를 직접 — .tenseigoText(ts.type.*) 를 쓰세요'],
  [r(String.raw`\.(?:opacity|scaleEffect|brightness|saturation|contrast)\([^()\n]*?(?<![\w.])${NN}`), '투명도 · 크기 비율을 숫자로 — TenseigoState · TenseigoMotion · ts.springs.pressScale 을 쓰세요'],
  // 숫자를 상수에 담아 쓰면 위 규칙을 모두 비켜 간다
  [r(String.raw`\b(?:let|var)\s+\w+\s*:\s*(?:CGFloat|Double|Float|TimeInterval)\s*=\s*${NN}`), '디자인 값을 상수로 — 토큰을 쓰거나 이유를 // tokens-only: 로 남기세요'],
];

export function problems(source: string): string[] {
  const { code, exempt } = codeOnly(source);
  const lineOf = (i: number) => code.slice(0, i).split('\n').length;
  const hits = new Map<number, string[]>();
  for (const [re, why] of RULES) {
    for (const m of code.matchAll(re)) {
      const line = lineOf(m.index);
      hits.set(line, [...(hits.get(line) ?? []), `${line}: ${m[0].replace(/\s+/g, ' ').trim()} — ${why}`]);
    }
  }
  const out: string[] = [];
  for (const [line, list] of [...hits].sort((a, b) => a[0] - b[0])) {
    // 예외는 그 줄의 위반 하나만 — 하나의 표시로 여러 값을 가리지 않게
    if (exempt.has(line) && list.length === 1) continue;
    out.push(...(exempt.has(line) ? list.map((l) => `${l} (예외 한 줄에 위반이 둘 이상)`) : list));
  }
  return out;
}

const walk = (dir: string): string[] =>
  readdirSync(new URL(dir, repo), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : e.name.endsWith('.swift') ? [`${dir}/${e.name}`] : []));

describe('SwiftUI 부품은 토큰만(색 · 간격 · 모서리 · 크기 · 시간 · 곡선 · 글자 · 투명도)', () => {
  const all = [...walk(SOURCES), ...walk(CATALOG)];
  const files = all.filter((f) => !GENERATED.has(f));

  it('검사할 손으로 쓴 Swift 파일이 있고, 빼는 파일은 정말 생성된 것', () => {
    expect(files.length).toBeGreaterThan(4);
    expect(files.some((f) => f.startsWith(CATALOG)), '카탈로그 소스도 검사').toBe(true);
    for (const g of GENERATED) {
      expect(all, g).toContain(g);
      expect(readFileSync(new URL(g, repo), 'utf8'), g).toMatch(GENERATED_HEADER);
    }
  });

  it.each(files)('%s', (file) => {
    expect(problems(readFileSync(new URL(file, repo), 'utf8'))).toEqual([]);
  });

  it('규칙이 실제로 잡는다', () => {
    const bad = [
      'Color(red: 1, green: 0, blue: 0)',
      'Color(.sRGB, red: 1, green: 0, blue: 0)',
      'Color.init(red: 1, green: 0, blue: 0)',
      'Color(hex: 0xFF0000)',
      'Color(uiColor: .systemRed)',
      'Color(.systemGray)',
      'Color("Brand")',
      'Text("a").foregroundStyle(.red)',
      '.foregroundStyle(ts.colors.text, .secondary)',
      '.background(.ultraThinMaterial)',
      'Color.accentColor',
      '.padding(16)',
      '.padding(.horizontal, 12)',
      '.padding([.top, .bottom], 8)',
      '.padding(EdgeInsets(top: 8, leading: 0, bottom: 0, trailing: 0))',
      '.padding(\n  16\n)',
      '.contentMargins(16)',
      'Spacer(minLength: 8)',
      'VStack(spacing: 8) {}',
      'RoundedRectangle(cornerRadius: 12)',
      '.frame(width: 44, height: 44)',
      '.stroke(c, lineWidth: 2)',
      '.offset(x: 4, y: 8)',
      '.shadow(color: c, radius: 6, y: 2)',
      '.animation(.easeInOut(duration: 0.3), value: x)',
      'withAnimation(.snappy) { }',
      'let a: Animation = .easeOut',
      '.spring(response: 0.3, dampingFraction: 0.8)',
      '.delay(0.2)',
      '.font(.system(size: 14))',
      '.font(.system(.body, design: .rounded))',
      'UIFont.systemFont(ofSize: 14)',
      '.font(.headline)',
      '.fontWeight(.bold)',
      '.tracking(1.2)',
      '.opacity(0.5)',
      '.opacity(0.05)',
      '.opacity(pressed ? 0.5 : 1)',
      '.scaleEffect(0.97)',
      'static let width: CGFloat = 2',
      'let g = "/*"\n.padding(16)\nlet h = "*/"',
      '// see /*\n.padding(16)\n// */',
      '// note """\n.padding(16)\n// """',
      '.padding(16); let s = "// tokens-only: 이유가 있음"',
      '.padding(16) /* // tokens-only: 이유가 있음 */',
      '.padding(16) // tokens-only: .',
      '.frame(width: 44).padding(12) // tokens-only: 둘을 한 번에 가림',
    ];
    for (const b of bad) expect(problems(b), b).not.toEqual([]);
  });

  it('토큰 · 0 · 1 · 계산 · 주석 · 글 · 예외 표시는 넘긴다', () => {
    const good = [
      '.padding(TenseigoSpace.s4)',
      '.padding(-FocusRingGeometry.outset)',
      'VStack(spacing: TenseigoSpace.s2) {}',
      '.frame(width: side, height: side)',
      '.frame(maxWidth: .infinity)',
      '.padding(0)',
      '.opacity(focused ? 1 : 0)',
      '.opacity(1.0)',
      '.scaleEffect(1)',
      '.scaleEffect(e.scale)',
      '.animation(ts.springs.snappy, value: x)',
      'var scale: CGFloat = 1',
      'var overlay: Double = 0',
      '.tenseigoText(ts.type.body)',
      'CGPoint(x: 0.5, y: 0.5)',
      'CGAffineTransform(scaleX: side / 24, y: side / 24)',
      'path.addArc(center: c, radius: 10, startAngle: a, endAngle: b, clockwise: true)',
      '.shadow(color: .black.opacity(e.opacity), radius: e.blur / 2, y: e.y)',
      'TIcon(.gift, size: 16)',
      'let mask = 0xFFFFFF00',
      '.delay(0)',
      '// .padding(16) 은 주석',
      'let s = "padding(16) 은 글"',
      'let t = """\n.padding(16)\n"""',
      'let u = #"a "q" .padding(16)"#',
      'let re = #/\\{(\\w+)\\}/#',
      'RoundedRectangle(cornerRadius: 3) // tokens-only: 포커스 고리는 웹 outline-offset-2 와 같은 고정 값',
    ];
    for (const g of good) expect(problems(g), g).toEqual([]);
  });

  it('닫히지 않은 주석 · 긴 숫자에서도 빨리 끝난다', () => {
    const t = performance.now();
    problems(`/* a ${'/* a '.repeat(20000)}`);
    problems(`.frame(width: ${'1'.repeat(50000)}a`);
    expect(performance.now() - t).toBeLessThan(1000);
  });
});
