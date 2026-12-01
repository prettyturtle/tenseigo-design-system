import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fillJosa, josa } from '../src/lib/josa.ts';
import { fill, UI_MESSAGES } from '../src/lib/uiText.ts';
import { checkText, field, generateIosUiText, OUTPUTS, swiftType } from '../scripts/ios-ui-text.ts';
import cases from './fixtures/text-fill-cases.json' with { type: 'json' };

// SwiftUI 기본 문구는 웹 사전(uiText.ts)에서 만든다 — 문구를 고치고 스크립트를 안 돌리면 두 플랫폼 문구가 갈라진다
const repo = new URL('../../../', import.meta.url);

describe('SwiftUI 기본 문구 사전(ios-ui-text)', () => {
  it('커밋된 파일이 지금 uiText.ts 로 다시 만든 결과와 같다 — 다르면 pnpm --filter @tenseigo/ui ios-ui-text', () => {
    const out = generateIosUiText();
    expect(Object.keys(out).sort()).toEqual(Object.values(OUTPUTS).sort());
    for (const [path, text] of Object.entries(out)) expect(readFileSync(new URL(path, repo), 'utf8') === text, path).toBe(true);
  });

  // Swift TenseigoMessages.fill · fillJosa · josa 와 같은 규칙이어야 같은 문장이 나온다 — Swift MessagesTests 가 같은 표를 읽는다
  it.each(cases.fill as [string, Record<string, string>, string][])('fill(%j)', (t, v, want) => expect(fill(t, v)).toBe(want));
  it.each(cases.josa as [string, string, string, string][])('josa(%s, %s/%s)', (w, a, b, want) => expect(josa(w, a, b)).toBe(want));
  it.each(cases.fillJosa as [string, Record<string, string>, string][])('fillJosa(%j)', (t, v, want) => expect(fillJosa(t, v)).toBe(want));

  it('생성기는 Swift 로 낼 수 없는 키 · 모양 · 글자에서 멈춘다', () => {
    expect(swiftType('a', 'x')).toBe('String');
    expect(swiftType({ a: ['b'] }, 'x')).toBe('[String: [String]]');
    expect(() => swiftType(1, 'x')).toThrow(/값 모양/);
    expect(() => swiftType({ a: 1 }, 'x')).toThrow(/값 모양/);
    expect(field('continue', 'ui')).toBe('`continue`');
    expect(() => field('native_review', 'ui')).toThrow(/Swift 이름/);
    expect(() => checkText('짝 없는 \uD800', 'x')).toThrow(/쓸 수 없는 글자/);
    expect(() => checkText(['ESC \u001b'], 'x')).toThrow(/쓸 수 없는 글자/);
    expect(() => checkText({ 'a\u200B': 'b' }, 'x')).toThrow(/쓸 수 없는 글자/);
    expect(() => checkText('줄\n바꿈은 된다', 'x')).not.toThrow();
    const bad = { ko: { ...UI_MESSAGES.ko, extra: {} }, ja: { ...UI_MESSAGES.ja, extra: {} } };
    expect(() => generateIosUiText(bad as never)).toThrow(/모르는 묶음/);
  });
});
