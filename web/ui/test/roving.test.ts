// lib/roving — 부품마다 따로 있던 화살표 이동을 한 곳으로. 각 부품의 옛 코드(아래 「옛」)를 그대로 옮겨 두고,
// 같은 키·칸·꺼진 칸 조합에서 새 도우미가 같은 칸을 돌려주는지 전부 맞춰 본다. 옛 코드는 부품이 바뀌어도 이 파일에 남는다.
import { describe, expect, it } from 'vitest';
import { nearestEnabled, rovingAction, rovingIndex, stepIndex, type RovingItems } from '../src/lib/roving.ts';

const KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown', 'Enter', ' ', 'a', 'Tab'];

/** 길이 n 의 꺼짐 조합 전부 */
const patterns = (n: number): boolean[][] => Array.from({ length: 2 ** n }, (_, m) => Array.from({ length: n }, (_, i) => !!(m & (1 << i))));
const opts = (d: boolean[]) => d.map((disabled) => ({ disabled }));
const allOff = (d: boolean[]) => d.every(Boolean);

type Case = { key: string; index: number; items: RovingItems; label: string };
function sweep(cases: Case[], old: (c: Case) => number | null | undefined, now: (c: Case) => number | null | undefined) {
  const diff = cases.filter((c) => (old(c) ?? null) !== (now(c) ?? null)).map((c) => `${c.label} ${c.key}: 옛 ${old(c)} / 새 ${now(c)}`);
  expect(diff).toEqual([]);
  expect(cases.length).toBeGreaterThan(0);
}
const countCases = (ns: number[], from: (n: number) => number[]): Case[] =>
  ns.flatMap((n) => from(n).flatMap((index) => KEYS.map((key) => ({ key, index, items: n, label: `n=${n} i=${index}` }))));
const disabledCases = (ns: number[], from: (d: boolean[]) => number[], keep: (d: boolean[]) => boolean = () => true): Case[] =>
  ns.flatMap((n) =>
    patterns(n)
      .filter(keep)
      .flatMap((d) => from(d).flatMap((index) => KEYS.map((key) => ({ key, index, items: d, label: `${JSON.stringify(d)} i=${index}` })))),
  );
const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
const disabledOf = (items: RovingItems) => items as boolean[];

/* ── 옛 코드 (2026-11-27 그대로) ─────────────────────────── */

// actions/Toolbar.tsx toolbarMove
function oldToolbar(key: string, index: number, count: number, orientation: 'horizontal' | 'vertical', rtl: boolean): number | null {
  if (count <= 0) return null;
  const [prev, next] = orientation === 'vertical' ? ['ArrowUp', 'ArrowDown'] : rtl ? ['ArrowRight', 'ArrowLeft'] : ['ArrowLeft', 'ArrowRight'];
  if (key === next) return (index + 1) % count;
  if (key === prev) return (index - 1 + count) % count;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return null;
}
// inputs/SegmentedControl.tsx move (setValue 직전의 next)
function oldSegmented(key: string, i: number, disabled: boolean[]): number | null {
  const n = disabled.length;
  const keys: Record<string, [number, 1 | -1]> = { ArrowRight: [i, 1], ArrowDown: [i, 1], ArrowLeft: [i, -1], ArrowUp: [i, -1], Home: [-1, 1], End: [n, -1] };
  const k = keys[key];
  if (!k) return null;
  let next = k[0];
  for (let s = 0; s < n; s++) {
    next = (next + k[1] + n) % n;
    if (!disabled[next]) break;
  }
  return next;
}
// inputs/SwatchPicker.tsx swatchMove
function oldSwatch(key: string, index: number, disabled: boolean[]): number | null {
  const n = disabled.length;
  const keys: Record<string, [number, 1 | -1]> = { ArrowRight: [index, 1], ArrowDown: [index, 1], ArrowLeft: [index, -1], ArrowUp: [index, -1], Home: [-1, 1], End: [n, -1] };
  const k = keys[key];
  if (!k || n === 0) return null;
  let next = k[0];
  for (let s = 0; s < n; s++) {
    next = (next + k[1] + n) % n;
    if (!disabled[next]) return next;
  }
  return null;
}
// inputs/Rating.tsx ratingKey
function oldRating(key: string, value: number, max: number): number | undefined {
  const to: Record<string, number> = { ArrowRight: value + 1, ArrowUp: value + 1, ArrowLeft: value - 1, ArrowDown: value - 1, Home: 1, End: max };
  return key in to ? Math.max(1, Math.min(max, to[key]!)) : undefined;
}
// learning/ReportCard.tsx keys + clamp
function oldReportCard(key: string, g: number): number | undefined {
  const clamp = (x: number) => Math.max(1, Math.min(5, x));
  const keys: Record<string, (g: number) => number> = { ArrowRight: (g) => g + 1, ArrowUp: (g) => g + 1, ArrowLeft: (g) => g - 1, ArrowDown: (g) => g - 1, Home: () => 1, End: () => 5 };
  const k = keys[key];
  return k ? clamp(k(g)) : undefined;
}
// inputs/WheelPicker.tsx wheelKeyTarget · wheelStep
function oldWheelKey(key: string, index: number, count: number): number | undefined {
  const to: Record<string, number> = { ArrowUp: index + 1, ArrowDown: index - 1, PageUp: index + 5, PageDown: index - 5, Home: 0, End: count - 1 };
  return key in to ? Math.max(0, Math.min(count - 1, to[key]!)) : undefined;
}
function oldWheelStep(disabled: boolean[], index: number, dir: 1 | -1): number {
  for (const d of [dir, -dir]) for (let i = index; i >= 0 && i < disabled.length; i += d) if (!disabled[i]) return i;
  return index;
}
// overlays/Menu.tsx moveMenuFocus (list 는 이미 켜진 항목만)
function oldMenu(key: string, at: number, n: number): number | null {
  const to = key === 'ArrowDown' ? (at + 1) % n : key === 'ArrowUp' ? (at - 1 + n) % n : key === 'Home' ? 0 : key === 'End' ? n - 1 : -1;
  return to >= 0 ? to : null;
}
// navigation/Tabs.tsx move (enabled 는 켜진 탭만)
function oldTabs(key: string, i: number, n: number): number | null {
  const enabled = range(0, n);
  const next = key === 'ArrowRight' ? enabled[(i + 1) % n] : key === 'ArrowLeft' ? enabled[(i - 1 + n) % n] : key === 'Home' ? enabled[0] : key === 'End' ? enabled.at(-1) : undefined;
  return next ?? null;
}
// inputs/Select.tsx stepOption 과 Select · MultiSelect 의 화살표
function stepOption(disabled: boolean[], from: number, dir: 1 | -1): number {
  const n = disabled.length;
  for (let k = 1; k <= n; k++) {
    const i = (((from + dir * k) % n) + n) % n;
    if (!disabled[i]) return i;
  }
  return from;
}
function oldSelect(key: string, a: number, d: boolean[]): number | null {
  if (key === 'ArrowDown' || key === 'ArrowUp') return stepOption(d, a, key === 'ArrowDown' ? 1 : -1);
  if (key === 'Home' || key === 'End') return key === 'Home' ? stepOption(d, -1, 1) : stepOption(d, d.length, -1);
  return null;
}
function oldMultiSelect(key: string, a: number, d: boolean[]): number | null {
  if (key === 'ArrowDown' || key === 'ArrowUp') return stepOption(d, a < 0 && key === 'ArrowUp' ? 0 : a, key === 'ArrowDown' ? 1 : -1);
  if (key === 'Home' || key === 'End') return key === 'Home' ? stepOption(d, -1, 1) : stepOption(d, d.length, -1);
  return null;
}
// inputs/Cascader.tsx stepEnabled · cascaderKey 의 ↑↓ Home End (move: 같은 칸 · 음수면 null)
function stepEnabled(disabled: boolean[], from: number, dir: 1 | -1): number {
  for (let i = from + dir; i >= 0 && i < disabled.length; i += dir) if (!disabled[i]) return i;
  return from;
}
function oldCascader(key: string, cur: number, d: boolean[]): number | null {
  const first = stepEnabled(d, -1, 1);
  const i =
    key === 'ArrowDown' ? (cur < 0 ? first : stepEnabled(d, cur, 1))
    : key === 'ArrowUp' ? (cur < 0 ? stepEnabled(d, d.length, -1) : stepEnabled(d, cur, -1))
    : key === 'Home' ? first
    : key === 'End' ? stepEnabled(d, d.length, -1)
    : null;
  return i === null || i === cur || i < 0 ? null : i;
}
// data-display/Carousel.tsx onKey + go
function oldCarousel(key: string, active: number, count: number): number | null {
  const keys: Record<string, number> = { ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: count - 1 };
  const to = keys[key];
  return to === undefined ? null : Math.max(0, Math.min(count - 1, to));
}
// backoffice/TransferList.tsx onKey 의 go
function oldTransfer(key: string, at: number, length: number): number | null {
  const go = (i: number) => Math.min(length - 1, Math.max(0, i));
  if (key === 'ArrowDown') return go(at + 1);
  if (key === 'ArrowUp') return go(at - 1);
  if (key === 'Home') return go(0);
  if (key === 'End') return go(length - 1);
  return null;
}
// backoffice/SortableList.tsx keyTarget
function oldSortable(key: string, at: number, length: number): number | null {
  if (key === 'ArrowUp') return Math.max(0, at - 1);
  if (key === 'ArrowDown') return Math.min(length - 1, at + 1);
  if (key === 'Home') return 0;
  if (key === 'End') return length - 1;
  return null;
}
// backoffice/CommandPalette.tsx onKeyDown
function oldPalette(key: string, a: number, n: number): number | null {
  if (key === 'ArrowDown') return n ? (a + 1) % n : 0;
  if (key === 'ArrowUp') return n ? (a - 1 + n) % n : 0;
  if (key === 'Home') return 0;
  if (key === 'End') return Math.max(0, n - 1);
  return null;
}

/* ── 부품별 맞대기 ─────────────────────────────────────── */

describe('rovingIndex ≡ 옛 부품별 이동', () => {
  it('Toolbar — 가로(rtl 포함) · 세로, 돈다', () => {
    for (const orientation of ['horizontal', 'vertical'] as const)
      for (const rtl of [false, true])
        sweep(
          countCases(range(0, 7), (n) => range(0, n)),
          (c) => oldToolbar(c.key, c.index, c.items as number, orientation, rtl),
          (c) => rovingIndex(c.key, c.index, c.items, { orientation, rtl }),
        );
  });
  it('SegmentedControl — 네 방향, 돌고, 꺼진 칸은 건너뛴다', () => {
    sweep(
      disabledCases(range(1, 6), (d) => range(0, d.length).filter((i) => !d[i])),
      (c) => oldSegmented(c.key, c.index, disabledOf(c.items)),
      (c) => rovingIndex(c.key, c.index, opts(disabledOf(c.items)), { orientation: 'both' }),
    );
  });
  it('SwatchPicker — 네 방향, 돌고, 꺼진 칸 건너뜀, 다 꺼졌으면 null', () => {
    sweep(
      disabledCases(range(0, 6), (d) => range(0, d.length)),
      (c) => oldSwatch(c.key, c.index, disabledOf(c.items)),
      (c) => rovingIndex(c.key, c.index, disabledOf(c.items), { orientation: 'both' }),
    );
  });
  it('Rating — ↑ 가 올림, 끝에 머묾, 안 골랐으면(0) 첫 별', () => {
    const cases = range(1, 11).flatMap((max) => range(0, max + 1).flatMap((value) => KEYS.map((key) => ({ key, index: value, items: max, label: `max=${max} v=${value}` }))));
    sweep(
      cases,
      (c) => oldRating(c.key, c.index, c.items as number),
      (c) => {
        const i = rovingIndex(c.key, c.index - 1, c.items, { orientation: 'both', upIsNext: true, wrap: false, fromNone: 'first' });
        return i === null ? undefined : i + 1;
      },
    );
  });
  it('ReportCard — Rating 과 같은 규칙 (1 ~ 5)', () => {
    const cases = range(1, 6).flatMap((g) => KEYS.map((key) => ({ key, index: g, items: 5, label: `g=${g}` })));
    sweep(
      cases,
      (c) => oldReportCard(c.key, c.index),
      (c) => {
        const i = rovingIndex(c.key, c.index - 1, 5, { orientation: 'both', upIsNext: true, wrap: false, fromNone: 'first' });
        return i === null ? undefined : i + 1;
      },
    );
  });
  it('WheelPicker — ↑ 가 다음, PageUp · PageDown 다섯 칸, 끝에 머묾', () => {
    sweep(
      countCases(range(1, 14), (n) => range(-1, n)),
      (c) => oldWheelKey(c.key, c.index, c.items as number),
      (c) => rovingIndex(c.key, c.index, c.items, { orientation: 'vertical', upIsNext: true, wrap: false, page: 5, fromNone: 'first' }),
    );
  });
  it('WheelPicker wheelStep ≡ nearestEnabled ?? index', () => {
    for (const n of range(0, 6))
      for (const d of patterns(n))
        for (const index of range(-1, n + 1))
          for (const dir of [1, -1] as const) expect(nearestEnabled(index, dir, d) ?? index, `${JSON.stringify(d)} ${index} ${dir}`).toBe(oldWheelStep(d, index, dir));
  });
  it('Menu — 세로, 돈다 (켜진 항목만 센다)', () => {
    sweep(
      countCases(range(1, 7), (n) => range(0, n)),
      (c) => oldMenu(c.key, c.index, c.items as number),
      (c) => rovingIndex(c.key, c.index, c.items, { orientation: 'vertical' }),
    );
  });
  it('Tabs — 가로, 돈다 (켜진 탭만 센다)', () => {
    sweep(
      countCases(range(0, 7), (n) => range(0, n)),
      (c) => oldTabs(c.key, c.index, c.items as number),
      (c) => rovingIndex(c.key, c.index, c.items, { orientation: 'horizontal' }),
    );
  });
  it('Select — 세로, 돌고, 꺼진 칸 건너뜀 (다 꺼졌으면 그 자리)', () => {
    sweep(
      // 다 꺼졌을 때 옛 Home · End 는 -1 · n(없는 칸)을 짚는다 — 아래 「달라진 곳」
      disabledCases(range(1, 6), (d) => range(0, d.length), (d) => !allOff(d)),
      (c) => oldSelect(c.key, c.index, disabledOf(c.items)),
      (c) => (rovingAction(c.key, { orientation: 'vertical' }) ? (rovingIndex(c.key, c.index, opts(disabledOf(c.items)), { orientation: 'vertical' }) ?? c.index) : null),
    );
  });
  it('MultiSelect · Combobox · TagInput — 안 짚었을 때(-1) ↑ 는 끝 칸', () => {
    sweep(
      disabledCases(range(1, 6), (d) => range(-1, d.length), (d) => !allOff(d)),
      (c) => oldMultiSelect(c.key, c.index, disabledOf(c.items)),
      (c) => (rovingAction(c.key, { orientation: 'vertical' }) ? (rovingIndex(c.key, c.index, opts(disabledOf(c.items)), { orientation: 'vertical' }) ?? c.index) : null),
    );
  });
  it('Cascader — 세로, 끝에 머묾, 꺼진 칸 건너뜀, 안 짚었으면 ↓ 첫 칸 · ↑ 끝 칸', () => {
    sweep(
      disabledCases(range(0, 6), (d) => range(-1, d.length), (d) => !allOff(d)),
      (c) => oldCascader(c.key, c.index, disabledOf(c.items)),
      (c) => {
        const i = rovingIndex(c.key, c.index, opts(disabledOf(c.items)), { orientation: 'vertical', wrap: false });
        return i === null || i === c.index ? null : i;
      },
    );
  });
  it('Carousel — 가로, 끝에 머묾', () => {
    sweep(
      countCases(range(1, 7), (n) => range(0, n)),
      (c) => oldCarousel(c.key, c.index, c.items as number),
      (c) => rovingIndex(c.key, c.index, c.items, { orientation: 'horizontal', wrap: false }),
    );
  });
  it('TransferList · SortableList — 세로, 끝에 머묾', () => {
    const cases = countCases(range(1, 7), (n) => range(0, n));
    sweep(cases, (c) => oldTransfer(c.key, c.index, c.items as number), (c) => rovingIndex(c.key, c.index, c.items, { orientation: 'vertical', wrap: false }));
    sweep(cases, (c) => oldSortable(c.key, c.index, c.items as number), (c) => rovingIndex(c.key, c.index, c.items, { orientation: 'vertical', wrap: false }));
  });
  it('CommandPalette — 세로, 돈다, 빈 목록에서 화살표는 0', () => {
    sweep(
      [...countCases(range(1, 7), (n) => range(0, n)), ...KEYS.map((key) => ({ key, index: 0, items: 0, label: 'n=0' }))],
      (c) => oldPalette(c.key, c.index, c.items as number),
      (c) => rovingIndex(c.key, c.index, c.items, { orientation: 'vertical' }) ?? (rovingAction(c.key, { orientation: 'vertical' }) ? 0 : null),
    );
  });
});

describe('달라진 곳 — 옛 코드의 끝 칸 계산 실수만 바로잡는다', () => {
  it('돌아가는 목록에서 안 짚었을 때(-1) 앞으로(←·↑)는 끝 칸 — 옛 Toolbar · Menu · Tabs · Select 는 끝에서 두 번째였다', () => {
    expect(oldToolbar('ArrowLeft', -1, 5, 'horizontal', false)).toBe(3);
    expect(oldMenu('ArrowUp', -1, 5)).toBe(3);
    expect(oldSelect('ArrowUp', -1, [false, false, false, false, false])).toBe(3);
    expect(rovingIndex('ArrowLeft', -1, 5, { orientation: 'horizontal' })).toBe(4);
    expect(rovingIndex('ArrowUp', -1, 5, { orientation: 'vertical' })).toBe(4);
  });
  it('다 꺼진 목록의 Home · End 는 null — 옛 Select 는 -1 · n, 옛 Cascader End 는 n 을 짚었다', () => {
    expect(oldSelect('End', 0, [true, true])).toBe(2);
    expect(oldCascader('End', -1, [true, true])).toBe(2);
    expect(rovingIndex('End', 0, [true, true], { orientation: 'vertical' })).toBeNull();
    expect(rovingIndex('Home', -1, [true, true], { orientation: 'vertical', wrap: false })).toBeNull();
  });
});

describe('rovingAction · stepIndex', () => {
  it('방향별로 받는 키', () => {
    expect(rovingAction('ArrowLeft', { orientation: 'vertical' })).toBeNull();
    expect(rovingAction('ArrowDown', { orientation: 'horizontal' })).toBeNull();
    expect(rovingAction('ArrowDown', { orientation: 'vertical' })).toBe('next');
    expect(rovingAction('ArrowUp', { orientation: 'vertical', upIsNext: true })).toBe('next');
    expect(rovingAction('ArrowLeft', { orientation: 'horizontal', rtl: true })).toBe('next');
    expect(rovingAction('ArrowLeft', { orientation: 'both', rtl: true })).toBe('next');
    expect(rovingAction('ArrowUp', { orientation: 'both' })).toBe('prev');
    expect(rovingAction('Home', { orientation: 'vertical', homeEnd: false })).toBeNull();
    expect(rovingAction('PageUp', { orientation: 'vertical' })).toBeNull();
    expect(rovingAction('PageDown', { orientation: 'vertical', page: 5 })).toBe('pageNext');
  });
  it('stepIndex ≡ 옛 stepOption(돈다) · stepEnabled(멈춘다) — 못 찾으면 null', () => {
    for (const n of range(0, 6))
      for (const d of patterns(n))
        for (const from of range(-1, n + 1))
          for (const dir of [1, -1] as const) {
            const tag = `${JSON.stringify(d)} ${from} ${dir}`;
            expect(stepIndex(from, dir, d, true) ?? from, tag).toBe(stepOption(d, from, dir));
            expect(stepIndex(from, dir, d, false) ?? from, tag).toBe(stepEnabled(d, from, dir));
          }
  });
  it('항목 객체 · 수 · 불리언 배열 모두 받는다', () => {
    expect(rovingIndex('ArrowDown', 0, [{}, { disabled: true }, {}], { orientation: 'vertical' })).toBe(2);
    expect(rovingIndex('ArrowDown', 0, [false, true, false], { orientation: 'vertical' })).toBe(2);
    expect(rovingIndex('ArrowDown', 0, 3, { orientation: 'vertical' })).toBe(1);
    expect(rovingIndex('ArrowDown', 0, 0, { orientation: 'vertical' })).toBeNull();
  });
  it('page 는 꺼진 칸이면 그 방향, 없으면 반대 방향의 가장 가까운 켜진 칸', () => {
    expect(rovingIndex('PageDown', 0, [false, false, false, true, true, false], { orientation: 'vertical', wrap: false, page: 3 })).toBe(5);
    expect(rovingIndex('PageDown', 0, [false, false, true, true, true], { orientation: 'vertical', wrap: false, page: 3 })).toBe(1);
  });
});
