// MatchPairs 긴 낱말(이슈 #34) — 글자 수 · 후리가나 여유는 렌더할 때 정해 서버 그림에 실린다.
// 크기 · 줄 바꿈 셈(styles.css match-word)은 브라우저에서만 풀리므로 스모크(「긴 낱말」 예제, 세 밀도 × 열 폭, Chromium · WebKit)가 본다
import { readFileSync } from 'node:fs';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MatchPairs } from '../src/learning/MatchPairs.tsx';
import { graphemes } from '../src/lib/graphemes.ts';
import { parseRuby } from '../src/lib/ruby.ts';

const semantic = JSON.parse(readFileSync(new URL('../../../tokens/tokens/semantic.json', import.meta.url), 'utf8'));
const rubyScale = Number(semantic.type.ruby.scale.$value);

const words = ['はじめまして', '{一緒|いっしょ}に{行|い}きましょう', '{猫|ねこ}', '{承|うけたまわ}っております'];
const styles = (list: string[] = words): Record<string, string>[] =>
  [...renderToStaticMarkup(h(MatchPairs, { pairs: list.map((word, i) => ({ id: String(i), word, meaning: '뜻' })) })).matchAll(/class="[^"]*\bmatch-word\b[^"]*" style="([^"]*)"/g)].map((m) =>
    Object.fromEntries(m[1]!.split(';').map((d) => [d.slice(0, d.indexOf(':')), d.slice(d.indexOf(':') + 1)])),
  );
// CSS 식을 풀어 수(px)로 — 토큰(밝게, 앱 · 관리 화면 밀도) · match-word(styles.css) 선언 · 낱말 상자의 인라인 변수를 이어 붙이고,
// rem 은 16px, em 은 낱말 글자 크기, cqi 는 MatchPairs 뿌리 폭(width)의 1%. var() · calc · min · max · clamp · round(down) 과 사칙연산만 나온다
const declarations = (css: string) => {
  const own: Record<string, string> = {};
  for (const m of css.matchAll(/^\s*(--[\w-]+):\s*([^;]+);/gm)) own[m[1]!] ??= m[2]!.trim();
  return own;
};
const tokensCss = readFileSync(new URL('../../../tokens/dist/tokens.css', import.meta.url), 'utf8');
const themeCss = readFileSync(new URL('../../../tokens/dist/theme.css', import.meta.url), 'utf8');
const stylesCss = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const matchWord = /@utility match-word \{([\s\S]*?)\n\}/.exec(stylesCss)![1]!;
const props = Object.fromEntries([...matchWord.matchAll(/^\s*([a-z][\w-]*):\s*([^;]+);/gm)].map((m) => [m[1]!, m[2]!.trim()]));
// 등록한 변수(@property) — 값이 무효가 되면 브라우저처럼 처음 값
const registered = Object.fromEntries([...stylesCss.matchAll(/@property (--[\w-]+) \{[^}]*initial-value: ([^;]+);/g)].map((m) => [m[1]!, m[2]!.trim()]));
const densityVars = {
  app: { ...declarations(themeCss), ...declarations(tokensCss.slice(0, tokensCss.indexOf('}'))) },
  admin: { ...declarations(themeCss), ...declarations(tokensCss.slice(0, tokensCss.indexOf('}'))), ...declarations(/:root\[data-density="admin"\] \{([^}]*)\}/.exec(tokensCss)![1]!) },
};
const cssVars = { ...densityVars.app, ...declarations(matchWord) };
function resolve(expr: string, vars: Record<string, string>, depth = 0): string {
  if (depth > 20) throw new Error(`var() 순환: ${expr}`);
  let out = '';
  for (let i = 0; i < expr.length; ) {
    if (!expr.startsWith('var(', i)) {
      out += expr[i++];
      continue;
    }
    let level = 0;
    let j = i + 3;
    for (; j < expr.length; j++) {
      if (expr[j] === '(') level++;
      else if (expr[j] === ')' && --level === 0) break;
    }
    const inner = expr.slice(i + 4, j);
    const comma = inner.indexOf(',');
    const name = (comma < 0 ? inner : inner.slice(0, comma)).trim();
    const fallback = comma < 0 ? undefined : inner.slice(comma + 1).trim();
    let value: string;
    try {
      // 정의 안 된 변수 · 안에 정의 안 된 변수가 있어 무효인 변수는 등록했으면 처음 값, 아니면 이 var() 의 대체 값
      if (vars[name] === undefined) throw new Error(`정의 안 된 변수 ${name}`);
      value = resolve(vars[name]!, vars, depth + 1);
    } catch (e) {
      if (registered[name] !== undefined) value = registered[name]!;
      else if (fallback !== undefined) value = resolve(fallback, vars, depth + 1);
      else throw e;
    }
    out += `(${value})`;
    i = j + 1;
  }
  return out;
}
// 식 하나를 (글자 크기, 뿌리 폭) → px 함수로 — 한 번 풀어 여러 폭에서 쓴다
const compileCss = (expr: string, vars: Record<string, string>) =>
  Function(
    'calc', 'min', 'max', 'clamp', 'round', 'down', 'em', 'cqi',
    `return ${resolve(expr, vars)
      .replace(/(\d*\.?\d+)rem\b/g, (_, n) => `(${n} * 16)`)
      .replace(/(\d*\.?\d+)em\b/g, (_, n) => `(${n} * em)`)
      .replace(/(\d*\.?\d+)cqi\b/g, (_, n) => `(${n} * cqi)`)
      .replace(/(\d*\.?\d+)px\b/g, '$1')}`,
  ).bind(null, (x: number) => x, Math.min, Math.max, (a: number, b: number, c: number) => Math.max(a, Math.min(b, c)), (_: number, a: number, b: number) => Math.floor(a / b + 1e-9) * b, 0) as (em: number, cqi: number) => number;
const evalCss = (expr: string, vars: Record<string, string>, em: number, width: number) => compileCss(expr, vars)(em, width / 100);
// 낱말 하나를 뿌리 폭 width · 글자 크기 em 으로 — 후리가나 크기 · 여유 · 글 자리(px)
const cell = (word: string, width: number, em: number) => {
  const inline = styles([word])[0]!;
  const vars = { ...cssVars, ...inline };
  const at = (name: string) => evalCss(`var(${name})`, vars, em, width);
  // 후리가나가 없는 낱말은 크기 변수를 싣지 않는다(등록한 처음 값 0px 이 되고 쓰이지 않음)
  return { ruby: inline['--match-r-line'] ? at('--match-ruby-size') : NaN, over: at('--match-ruby'), room: at('--match-room'), chars: Number(inline['--match-chars']) };
};
// 예전 식(본문 × type.ruby.scale)만 아는 --match-ruby-ja 같은 값을 길이로 — 0px · max(0px, …) 와 사칙연산
const evalRuby = (expr: string, em: number, ja = em) =>
  Function(
    `return ${expr
      .replaceAll('var(--type-ruby-scale)', String(rubyScale))
      .replaceAll('var(--type-ja-line-size)', String(ja))
      .replace(/(\d*\.?\d+)em\b/g, (_, n) => `${n} * ${em}`)
      .replace(/(\d*\.?\d+)px\b/g, '$1')
      .replaceAll('max(', 'Math.max(')}`,
  )() as number;
const ruby = (word: string, width: number, em: number) => cell(word, width, em).ruby;

describe('MatchPairs 긴 낱말', () => {
  it('낱말 상자에 후리가나를 뺀 글자 수가 서버 그림부터 실린다', () => {
    expect(styles().map((s) => Number(s['--match-chars']))).toEqual([6, 9, 1, 7]);
  });
  it('후리가나 여유 = 한자보다 넓은 읽기가 한쪽에 나가는 폭(지금 후리가나 크기로 잰 길이) — 읽기가 한자 폭 이하면 0', () => {
    // 768 뿌리 · 22px: 후리가나 11 — 承(22) 위 うけたまわ(55) → 16.5 · 一緒(44) 위 いっしょ(44) → 0 · 猫 위 ねこ → 0
    expect(words.map((w) => cell(w, 768, 22).over)).toEqual([0, 0, 0, 16.5]);
  });
  // 후리가나 바닥(type.ruby.minSize 10px) — 칸에 들어가면 본문 × 0.5 가 10 밑이어도 10 으로 그리고 여유도 그 크기로 센다
  it('넓은 칸에서는 작은 글자의 후리가나가 바닥 크기(10px)', () => {
    expect(words.slice(1).map((w) => ruby(w, 768, 17))).toEqual([10, 10, 10]);
    expect(words.slice(1).map((w) => ruby(w, 768, 14))).toEqual([10, 10, 10]);
    // 17px: うけたまわ(50) - 承(17) → 16.5 · いっしょ(40) - 一緒(34) → 3 · ねこ(20) - 猫(17) → 1.5
    expect(words.map((w) => cell(w, 768, 17).over)).toEqual([0, 3, 1.5, 16.5]);
    // 22px 은 0.5배(11)가 바닥보다 커 그대로
    expect(ruby('{猫|ねこ}', 768, 22)).toBe(11);
  });
  // 칸에 안 들어갈 때만 들어갈 만큼 줄인다 — 예전 크기(본문 × 0.5) 아래로는 안 줄인다
  it('좁은 칸(248 · 250)의 다섯 글자 낱말은 한 줄을 지키는 만큼만 키운다 — 10 밑이되 예전 0.5배 이상', () => {
    for (const width of [248, 250]) {
      const c = cell('{初|はじ}めまして', width, 17);
      expect(c.ruby).toBeLessThan(10);
      expect(c.ruby).toBeGreaterThanOrEqual(17 * rubyScale);
      // 한 줄 폭(글자 + 양옆 여유)이 글 자리 안
      expect(c.chars * 17 + 2 * c.over).toBeLessThanOrEqual(c.room + 1e-6);
    }
    // 넓으면 바닥 그대로
    expect(ruby('{初|はじ}めまして', 300, 17)).toBe(10);
  });
  it('줄 바꾼 긴 낱말은 읽기 묶음이 글 자리를 넘지 않을 만큼만 — 240 · 252 · 292 에서 10 밑, 예전 0.5배 이상', () => {
    const w = '{一生懸命|いっしょうけんめい}に{頑張|がんば}ります';
    for (const width of [240, 252, 292]) {
      const c = cell(w, width, 17);
      expect(c.ruby).toBeLessThan(10);
      expect(c.ruby).toBeGreaterThanOrEqual(17 * rubyScale);
      // 一生懸命(4 × 17) + 양옆 여유 + 읽기 자간(넉넉히) 이 글 자리 안
      expect(4 * 17 + 2 * c.over + 9 * 0.02 * 17).toBeLessThanOrEqual(c.room + 1e-6);
    }
    // 예전 크기로도 안 들어가는 칸에서는 예전 크기(줄이지 않음)
    expect(ruby(w, 200, 17)).toBe(17 * rubyScale);
  });
  it('후리가나가 없는 낱말은 여유 0', () => {
    expect(styles(['はじめまして'])[0]!['--match-ruby']).toBe('0px');
  });
  it('jaLine 으로 들어가는지 볼 때의 여유(--match-ruby-ja)는 예전 크기(type.jaLine × type.ruby.scale)로 센다 — jaLine/body 판정이 바닥 전과 같다', () => {
    expect(styles().map((s) => evalRuby(s['--match-ruby-ja']!, 17, 22))).toEqual([0, 0, 0, 16.5]);
    // admin jaLine 16: うけたまわ(5 × 8 = 40) - 承(16) → 12 · 나머지는 읽기가 한자 폭 이하
    expect(styles().map((s) => evalRuby(s['--match-ruby-ja']!, 14, 16))).toEqual([0, 0, 0, 12]);
  });
  // 이슈 #37 — 후리가나가 붙은 한자 묶음은 줄에서 나뉘지 않으므로, 줄 바꾼 상자가 그 묶음보다 좁아지면 도장 자리로 넘친다
  it('후리가나가 붙은 가장 긴 한자 묶음의 글자 수가 --match-group 으로 실린다 — 후리가나가 없으면 0', () => {
    const group = (list: string[]) =>
      [...renderToStaticMarkup(h(MatchPairs, { pairs: list.map((word, i) => ({ id: String(i), word, meaning: '뜻' })) })).matchAll(/\bmatch-word\b[^"]*" style="[^"]*--match-group:(\d+)/g)].map((m) => Number(m[1]));
    expect(group(['{一生懸命|いっしょうけんめい}に{頑張|がんば}ります', '{承|うけたまわ}っております', 'はじめまして', 'consonant'])).toEqual([4, 1, 0, 0]);
    // 묶음 폭에 후리가나 자간(type.ruby.tracking)까지 넣으려고 가장 긴 읽기의 글자 수도 싣는다 — 긴 읽기가 줄 끝에서 도장 자리로 넘치지 않게
    const reading = (list: string[]) =>
      [...renderToStaticMarkup(h(MatchPairs, { pairs: list.map((word, i) => ({ id: String(i), word, meaning: '뜻' })) })).matchAll(/\bmatch-word\b[^"]*" style="[^"]*--match-group-reading:(\d+)/g)].map((m) => Number(m[1]));
    expect(reading(['{一生懸命|いっしょうけんめい}に{頑張|がんば}ります', '{承|うけたまわ}っております', 'はじめまして', 'consonant'])).toEqual([9, 5, 0, 0]);
  });
  // 이슈 #37 — 줄 폭을 한 글자(1em) 단위로 깎는 것은 글자가 모두 1em 네모일 때만. 라틴 낱말을 깎으면 들어가는 낱말이 중간에서 끊긴다
  it('글자가 모두 가나 · 한자 · 전각 부호(1em 네모)인 낱말만 --match-square 1, 라틴 · 숫자 · 반각 부호가 섞이면 0', () => {
    const square = (list: string[]) =>
      [...renderToStaticMarkup(h(MatchPairs, { pairs: list.map((word, i) => ({ id: String(i), word, meaning: '뜻' })) })).matchAll(/\bmatch-word\b[^"]*" style="[^"]*--match-square:(\d)/g)].map((m) => Number(m[1]));
    expect(square(['ありがとうございます', '{承|うけたまわ}っております', 'コーヒー', '「はい」'])).toEqual([1, 1, 1, 1]);
    // 결합 탁점(NFD) · 반탁점 · 이체자 선택자가 붙은 글자, 확장 B 한자도 한 글자 네모
    expect(square(['\u304b\u3099', '\u304b\u309a', '\u845b\u{E0100}', '\u{20B9F}る', '㈱', '㍻'])).toEqual([1, 1, 1, 1, 1, 1]);
    expect(square(['consonant', 'Tシャツ', '100円', 'thank you'])).toEqual([0, 0, 0, 0]);
    // 반각 가나 · 라틴 · 이모지 · 반각 부호
    expect(square(['\uff76', 'a', '\u{1F600}', 'T', 'はい!'])).toEqual([0, 0, 0, 0, 0]);
  });
  // 이슈 #38 — 띄어 쓴 라틴 구는 줄을 바꿔도 상자 왼쪽에 붙지 않고 줄마다 가운데. 네모 글자 낱말은 줄 시작을 맞춘 채(#34 · #37)
  it('네모 글자 낱말만 줄 시작을 맞추고(text-start), 그 밖의 낱말은 칸의 가운데 맞춤을 그대로 이어받는다', () => {
    const start = (list: string[]) =>
      [...renderToStaticMarkup(h(MatchPairs, { pairs: list.map((word, i) => ({ id: String(i), word, meaning: '뜻' })) })).matchAll(/class="([^"]*\bmatch-word\b[^"]*)"/g)].map((m) => m[1]!.split(' ').includes('text-start'));
    expect(start(['ありがとうございます', '{承|うけたまわ}っております', 'This is a pen.', 'consonant', 'はい!'])).toEqual([true, true, false, false, false]);
  });
});

// 후리가나 최소 크기를 넣기 전의 match-word 식(styles.css · MatchPairs.tsx, 0.15 까지) — 줄 수 · 한 줄 글자 수 · 크기 단계를 이것과 견준다
const OLD = {
  own: {
    '--match-room': 'calc((100cqi - var(--spacing) * 3) / 2 - var(--choice-key-size) - var(--spacing))',
    '--match-even': 'calc(var(--match-room) + var(--spacing) - var(--choice-key-size))',
    '--match-width': 'calc(var(--match-chars) + 2 * var(--match-ruby))',
    '--match-fit': 'calc(var(--match-room) - var(--match-width) * var(--type-ja-line-size))',
  },
  fontSize: 'calc(var(--type-body-size) + clamp(0px, var(--match-fit) * 1000 + var(--type-ja-line-size) - var(--type-body-size), var(--type-ja-line-size) - var(--type-body-size)))',
  maxWidth:
    'max(round(down, var(--match-even) + 0.5em - var(--match-ruby) * 2em, 1em) + var(--match-ruby) * 2em, var(--match-group) * 1em + var(--match-ruby) * 2em + var(--match-group-reading) * var(--type-ruby-scale) * var(--type-ruby-tracking), var(--match-room) - var(--match-square) * clamp(0px, (var(--match-width) * 1em - var(--match-room)) * 1000, var(--match-room)))',
  // 예전 --match-ruby: 글자 수 단위(×1em 해서 쓴다)
  ruby: (word: string) => {
    const over = [...new Set(parseRuby(word).filter((x) => x.reading).map((x) => `(${graphemes(x.reading!, 'ja').length} * var(--type-ruby-scale) - ${graphemes(x.text, 'ja').length}) / 2`))];
    return over.length ? `max(0, ${over.join(', ')})` : '0';
  },
};
const SWEEP_WORDS = [
  ...words,
  '{日本|にほん}',
  '{駅|えき}まで{歩|ある}いて{行|い}きます',
  '{日本|にほん}のおみやげをかいました',
  '{一生懸命|いっしょうけんめい}に{頑張|がんば}ります',
  '{初|はじ}めまして',
  '{東京駅|とうきょうえき}',
  '{今日|きょう}はいい{天気|てんき}ですね、{散歩|さんぽ}しましょう',
  '{志|こころざし}',
  '{日本|にほん}{語|ご}{学校|がっこう}{留学生|りゅうがくせい}',
  '{羨|うらや}ましい',
  // 읽기 모양(읽기 글자 수, 한자 글자 수)이 여섯 가지
  '{今日|きょう}と{明日|あした}、{東京駅|とうきょうえき}で{一緒|いっしょ}に{日本語|にほんご}を{勉強|べんきょう}します',
  'consonant',
  'はい!{猫|ねこ}',
];
// container.matchPairs 보다 좁으면 낱말은 body 크기(@max-match-pairs:text-body)
const NARROW_BELOW = Number(/^(\d+)px$/.exec(semantic.container.matchPairs.$value)![1]);

describe('MatchPairs 후리가나 최소 크기 — 칸 모양은 넣기 전 식과 같다', () => {
  it('폭 180~900(0.5 간격) · 앱과 관리 화면에서 글자 크기 단계 · 한 줄 여부 · 줄 바꾼 낱말의 한 줄 글자 수가 같고, 후리가나는 예전 크기와 최소 크기 사이', () => {
    const problems: string[] = [];
    for (const density of ['app', 'admin'] as const) {
      const tokenVars = densityVars[density];
      const body = compileCss('var(--type-body-size)', tokenVars)(0, 0);
      for (const word of SWEEP_WORDS) {
        const inline = styles([word])[0]!;
        const now = { ...tokenVars, ...declarations(matchWord), ...inline };
        const old = { ...tokenVars, ...OLD.own, ...inline, '--match-ruby': OLD.ruby(word) };
        const f = {
          fsOld: compileCss(OLD.fontSize, old),
          fsNow: compileCss(props['font-size']!, now),
          mwOld: compileCss(OLD.maxWidth, old),
          mwNow: compileCss(props['max-width']!, now),
          rubyOld: compileCss('calc(var(--match-ruby) * 1em)', old),
          rubyNow: compileCss('var(--match-ruby)', now),
          size: compileCss('var(--match-ruby-size)', now),
          room: compileCss('var(--match-room)', now),
        };
        const n = Number(inline['--match-chars']);
        const hasRuby = inline['--match-r-line'] !== undefined;
        for (let width = 180; width <= 900; width += 0.5) {
          const cqi = width / 100;
          const fsOld = width < NARROW_BELOW ? body : f.fsOld(0, cqi);
          const fsNow = width < NARROW_BELOW ? body : f.fsNow(0, cqi);
          const at = `${density} ${word} ${width}px`;
          if (Math.abs(fsOld - fsNow) > 1e-6) problems.push(`${at} 글자 크기 ${fsOld} → ${fsNow}`);
          const em = fsOld;
          const room = f.room(em, cqi);
          const [rO, rN] = [f.rubyOld(em, cqi), f.rubyNow(em, cqi)];
          const [mO, mN] = [f.mwOld(em, cqi), f.mwNow(em, cqi)];
          const [wO, wN] = [n * em + 2 * rO, n * em + 2 * rN];
          const oneOld = wO <= Math.min(room, mO) + 1e-6;
          const oneNow = wN <= Math.min(room, mN) + 1e-6;
          if (oneOld && !oneNow) problems.push(`${at} 한 줄이던 낱말이 줄을 바꿈 (${wN.toFixed(2)} > ${Math.min(room, mN).toFixed(2)})`);
          if (!oneOld) {
            const perLine = (box: number, r: number) => Math.floor((box - 2 * r) / em + 1e-9);
            const [lO, lN] = [perLine(Math.min(mO, wO), rO), perLine(Math.min(mN, wN), rN)];
            if (lO !== lN) problems.push(`${at} 한 줄 글자 수 ${lO} → ${lN}`);
          }
          if (hasRuby) {
            const size = f.size(em, cqi);
            if (size < em * rubyScale - 1e-6 || size > Math.max(10, em * rubyScale) + 1e-6) problems.push(`${at} 후리가나 ${size.toFixed(2)}px 가 예전 크기 · 최소 크기 밖`);
          }
        }
      }
    }
    expect(problems.slice(0, 10)).toEqual([]);
  });
  it('후리가나가 없는 낱말은 크기 변수 없이도 상자 폭이 넣기 전과 같다', () => {
    const inline = styles(['はじめまして'])[0]!;
    expect(inline['--match-r-line']).toBeUndefined();
    const now = compileCss(props['max-width']!, { ...cssVars, ...inline })(17, 2.52);
    const old = compileCss(OLD.maxWidth, { ...densityVars.app, ...OLD.own, ...inline, '--match-ruby': '0' })(17, 2.52);
    expect(now).toBeCloseTo(old, 6);
  });
  it('토큰 판이 어긋나 type.ruby.minSize 가 없어도 후리가나 크기 식이 풀린다 — 최소 크기 없이 예전 크기', () => {
    const furi = /@utility furi-r \{[^}]*font-size: ([^;]+);/.exec(stylesCss)![1]!;
    const { ['--type-ruby-min-size']: _, ...skew } = densityVars.app;
    expect(compileCss(furi, skew)(17, 0)).toBe(17 * rubyScale);
    const inline = styles(['{初|はじ}めまして'])[0]!;
    expect(compileCss('var(--match-ruby-size)', { ...skew, ...declarations(matchWord), ...inline })(17, 7.68)).toBe(17 * rubyScale);
  });
});
