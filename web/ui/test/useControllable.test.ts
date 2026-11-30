// lib/useControllable — 제어 · 비제어 상태 하나로. inputs/hooks · backoffice/table · overlays/floating(useOpenState) 이 이것을 그대로 내보낸다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { useControllable as fromInputs } from '../src/inputs/hooks.ts';
import { useControllable } from '../src/lib/useControllable.ts';
import { useControllable as fromTable } from '../src/backoffice/table.ts';
import { useOpenState } from '../src/overlays/floating.ts';

/** 첫 그림 중에 한 번 set 을 부르고(렌더 중 갱신 → 다시 그림), 그려진 값 · 부른 onChange · set 이 같은 함수였는지 모은다 */
function probe<T>(hook: (v: T | undefined, d: T, on?: (v: T) => void) => readonly [T, (v: T) => void], value: T | undefined, defaultValue: T, next: T) {
  const calls: string[] = [];
  const setters: unknown[] = [];
  let renders = 0;
  function Probe() {
    renders++;
    const n = renders;
    // 그릴 때마다 새 onChange — 마지막 것이 불리는지 본다
    const [v, set] = hook(value, defaultValue, (x) => calls.push(`r${n}:${String(x)}`));
    setters.push(set);
    if (n === 1) set(next);
    return h('i', null, String(v));
  }
  const html = renderToStaticMarkup(h(Probe));
  return { html, calls, sameSetter: setters.length > 1 && setters.every((s) => s === setters[0]) };
}

describe('useControllable', () => {
  it('비제어 — 안에서 값을 바꾸고 onChange 를 부른다', () => {
    const r = probe(useControllable<string>, undefined, 'a', 'b');
    expect(r.html).toBe('<i>b</i>');
    expect(r.calls).toEqual(['r1:b']);
  });
  it('제어 — 값은 부모 것 그대로, onChange 만 부른다', () => {
    const r = probe(useControllable<string>, 'p', 'a', 'b');
    expect(r.html).toBe('<i>p</i>');
    expect(r.calls).toEqual(['r1:b']);
  });
  it('null 도 제어 값이다 (undefined 만 비제어)', () => {
    const r = probe(useControllable<string | null>, null, 'a', 'b');
    expect(r.html).toBe('<i>null</i>');
  });
  it('onChange 가 그릴 때마다 새 함수여도 set 은 같은 함수 (useOpenState 방식)', () => {
    expect(probe(useControllable<string>, undefined, 'a', 'b').sameSetter).toBe(true);
  });
});

describe('옛 자리에서 내보내는 것도 같은 훅', () => {
  it('inputs/hooks · backoffice/table · floating.useOpenState', () => {
    for (const hook of [fromInputs<string>, fromTable<string>]) {
      const r = probe(hook, undefined, 'a', 'b');
      expect(r.html).toBe('<i>b</i>');
      expect(r.sameSetter).toBe(true);
    }
    const o = probe(useOpenState, undefined, false, true);
    expect(o.html).toBe('<i>true</i>');
    expect(o.calls).toEqual(['r1:true']);
    expect(probe(useOpenState, false, false, true).html).toBe('<i>false</i>');
  });
});
