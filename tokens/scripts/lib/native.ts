/**
 * 토큰 값을 Swift · Kotlin 소스에 그대로 박기 전에 모양을 확인한다.
 * 토큰 JSON 은 사람이 데이터로 읽고 넘기기 쉬워, 숫자 자리에 코드 조각이 들어와도 생성 파일로 숨어 들어가지 않게 한다.
 */

/** 숫자 또는 「숫자+허용한 단위」 문자열만 받는다 — 단위는 버리므로, 다른 단위(예: px 자리에 em)는 막는다 */
export function strictNumber(v: unknown, where: string, units: readonly string[] = ['px', 'em', 'ms']): number {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  const m = typeof v === 'string' ? /^(-?(?:\d+(?:\.\d+)?|\.\d+))([a-z]*)$/.exec(v.trim()) : null;
  const n = m ? parseFloat(m[1]!) : NaN;
  // 아주 긴 숫자는 Infinity 가 된다 — 소스에 그 글자가 박히지 않게 유한한지도 본다
  if (m && Number.isFinite(n) && (m[2] === '' || units.includes(m[2]!))) return n;
  throw new Error(`네이티브 출력: ${JSON.stringify(where)} 의 값이 ${units.length ? `숫자(${units.join(' · ')})` : '단위 없는 숫자'}가 아닙니다 — ${JSON.stringify(v)}`);
}

// Swift · Kotlin 예약어 — 토큰 이름이 이렇게 되면 생성 파일이 컴파일에서 늦게 깨지므로 빌드에서 먼저 막는다
const RESERVED = new Set(
  'as associatedtype break case catch class continue default defer deinit do else enum extension fallthrough false fileprivate for func fun guard if import in init inout interface internal is let nil null object operator package precedencegroup private protocol public repeat rethrows return self static struct subscript super switch this throw throws true try typealias typeof val var when where while Type Self Protocol'.split(' '),
);

/** 점 경로 조각 → camelCase 식별자(season.spring → seasonSpring). 영문자로 시작하는 영숫자만 */
export function nativeIdent(path: string): string {
  const id = path.replace(/\.(\w)/g, (_, c: string) => c.toUpperCase());
  if (!/^[a-z][A-Za-z0-9]*$/.test(id) || RESERVED.has(id)) throw new Error(`네이티브 출력: 식별자로 쓸 수 없는 이름 — ${JSON.stringify(path)}`);
  return id;
}

/** 부품 묶음 이름 → 대문자로 시작하는 타입 이름(switch → Switch). Swift 가 막는 타입 이름(Type · Self · Protocol)은 막는다 */
export function nativeTypeName(group: string): string {
  if (!/^[a-z][A-Za-z0-9]*$/.test(group)) throw new Error(`네이티브 출력: 타입 이름으로 쓸 수 없는 묶음 — ${JSON.stringify(group)}`);
  const name = group[0]!.toUpperCase() + group.slice(1);
  // Swift 예약 타입 이름과, 부품 묶음 안에서 가려지면 곤란한 표준 · SwiftUI 타입 이름
  if (['Type', 'Self', 'Protocol', 'Any', 'Color', 'Double', 'CGFloat', 'String', 'Font', 'Int', 'Bool', 'Animation'].includes(name)) throw new Error(`네이티브 출력: 타입 이름으로 쓸 수 없는 묶음 — ${JSON.stringify(group)}`);
  return name;
}

/** Swift · Kotlin 문자열 리터럴 — 글꼴 이름 · 플랫폼 API 이름처럼 짧은 ASCII 만 */
export function plainString(v: unknown, where: string): string {
  if (typeof v !== 'string' || !/^[A-Za-z0-9 ._-]{1,80}$/.test(v)) throw new Error(`네이티브 출력: ${where} 의 문자열을 그대로 쓸 수 없습니다 — ${JSON.stringify(v)}`);
  return `"${v}"`;
}

// 숫자 조각은 겹치지 않는 꼴로(\d*\.?\d+ 는 맞지 않는 긴 입력에서 되감기가 폭발한다)
const DIM = /^-?(?:\d+(?:\.\d+)?|\.\d+)(px|em|rem)?$/;
const CH = '\\s*(?:\\d+(?:\\.\\d+)?|\\.\\d+)\\s*';
const COLOR = new RegExp(`^(#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?|rgba?\\(${CH},${CH},${CH}(,${CH})?\\))$`);
const finite = (n: unknown) => typeof n === 'number' && Number.isFinite(n);
const isDim = (v: unknown) => finite(v) || (typeof v === 'string' && DIM.test(v.trim()) && Number.isFinite(parseFloat(v)));

/**
 * 토큰을 읽는 자리에서 종류($type)별 모양을 한 번에 확인한다 — CSS · JSON · Swift · Kotlin 이 모두 확인된 값만 보게.
 * 출력마다 따로 감싸면 빠뜨린 칸이 생긴다(스프링 값이 그랬다). 모르는 종류는 막는다.
 */
export function checkTokenValue(type: string | undefined, v: unknown, where: string): void {
  const bad = (why: string) => {
    throw new Error(`토큰 값 모양: ${JSON.stringify(where)} (${JSON.stringify(type)}) — ${why}: ${JSON.stringify(v)?.slice(0, 80)}`);
  };
  switch (type) {
    case 'color':
      if (typeof v !== 'string' || !COLOR.test(v.trim())) bad('#RRGGBB(AA) · rgb() · rgba() 만');
      return;
    case 'dimension':
      if (!isDim(v)) bad('숫자 또는 숫자+px · em · rem 만');
      return;
    case 'number':
      if (!finite(v)) bad('유한한 숫자만');
      return;
    case 'fontWeight':
      if (!finite(v) || !Number.isInteger(v) || (v as number) < 100 || (v as number) > 900) bad('100–900 정수만');
      return;
    case 'duration':
      if (!((finite(v) && (v as number) >= 0) || (typeof v === 'string' && /^(?:\d+(?:\.\d+)?|\.\d+)ms$/.test(v.trim()) && Number.isFinite(parseFloat(v))))) bad('0 이상의 숫자 또는 숫자+ms 만');
      return;
    case 'cubicBezier':
      if (!Array.isArray(v) || v.length !== 4 || !v.every(finite)) bad('숫자 네 개만');
      return;
    case 'spring': {
      const o = v as Record<string, unknown>;
      if (!o || typeof o !== 'object' || Object.keys(o).sort().join() !== 'dampingFraction,response' || !finite(o.response) || !finite(o.dampingFraction) || (o.response as number) <= 0 || (o.dampingFraction as number) <= 0)
        bad('{ response, dampingFraction } 양수 두 개만');
      return;
    }
    case 'shadow':
      for (const s of Array.isArray(v) ? v : [v]) {
        const o = s as Record<string, unknown>;
        if (!o || typeof o !== 'object') bad('그림자 객체만');
        for (const [k, x] of Object.entries(o)) {
          if (k === 'color') checkTokenValue('color', x, `${where}.color`);
          else if (['offsetX', 'offsetY', 'blur', 'spread'].includes(k)) checkTokenValue('dimension', x, `${where}.${k}`);
          else if (k !== 'inset' || typeof x !== 'boolean') bad(`모르는 칸 ${k}`);
        }
      }
      return;
    case 'fontFamily':
      for (const f of Array.isArray(v) ? v : [v]) plainString(f, where);
      return;
    case 'haptic': {
      const o = v as Record<string, unknown>;
      if (!o || typeof o !== 'object' || Object.keys(o).sort().join() !== 'android,ios,web') bad('{ ios, android, web } 만');
      if (typeof o.ios !== 'string' || !/^[A-Za-z][A-Za-z.]{0,79}$/.test(o.ios)) bad('ios 는 UIKit 이름만');
      if (typeof o.android !== 'string' || !/^[A-Za-z][A-Za-z._]{0,79}$/.test(o.android)) bad('android 는 상수 이름만');
      if (!(o.web === null || (Array.isArray(o.web) && o.web.every(finite)))) bad('web 은 null 또는 숫자 목록만');
      return;
    }
    default:
      bad('모르는 종류 — lib/native.ts 의 checkTokenValue 에 모양을 더하세요');
  }
}

/** 문서 주석으로 낼 설명 — 제어 · 서식 문자(줄바꿈 · 방향 제어 등)를 지우고 한 줄 · 200자로. 블록 주석(KDoc 등)에 실려도 닫히지 않게 * / 사이를 띄운다(자르기는 끝을 버리기만 해 새로 만들지 못한다) */
export function docLine(d: string | undefined): string {
  if (!d) return '';
  return d
    .replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\*\//g, '* /')
    .replace(/\/\*/g, '/ *')
    // 코드포인트로 자른다 — UTF-16 으로 자르면 이모지 반쪽(짝 잃은 서로게이트)이 남는다
    .match(/[\s\S]/gu)!
    .slice(0, 200)
    .join('')
    .trimEnd();
}

/** 간격 단계 — 숫자만(s4 처럼 이름이 된다), 작은 것부터 */
export function spaceSteps(steps: string[]): string[] {
  for (const n of steps) if (!/^\d+$/.test(n)) throw new Error(`네이티브 출력: 간격 단계 ${JSON.stringify(n)} 는 숫자여야 합니다`);
  return [...steps].sort((a, b) => Number(a) - Number(b));
}

/** 모서리 단계 — 식별자로 쓸 수 있는 이름만. 토큰 키로도 쓰므로 바꾸지 않고 그대로 돌려준다 */
export function radiusSteps(steps: string[]): string[] {
  for (const r of steps) nativeIdent(r);
  return steps;
}

/** Kotlin Int 자리에 박을 0 이상의 정수 — 소수 · 지수 표기(1e+21) · Int 범위 밖은 컴파일에서 늦게 깨지므로 먼저 막는다 */
export function strictInt(v: unknown, where: string): number {
  const n = strictNumber(v, where, []);
  if (!Number.isInteger(n) || n < 0 || n > 2147483647) throw new Error(`네이티브 출력: ${JSON.stringify(where)} 는 0–2147483647 정수여야 합니다 — ${n}`);
  return n;
}
