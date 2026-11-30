// 겹쳐 뜨는 층(다이얼로그 · 시트 · 팝오버 · 메뉴 · 툴팁)과 그 주변 순수 규칙
import { readFile } from 'node:fs/promises';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { Toast } from '../src/feedback/Toast.tsx';
import { createLayerStack, createScrollLock, isEscapeKey, parseCssMs } from '../src/overlays/floating.ts';
import { resolveTabValue, Tabs } from '../src/navigation/Tabs.tsx';

describe('층 쌓기 — 맨 위 층만 Esc 를 받고, 토스트는 맨 위 모달 안에 뜬다', () => {
  it('나중에 연 층이 맨 위, 닫으면 그 아래가 다시 맨 위', () => {
    const s = createLayerStack();
    const outer = {};
    const inner = {};
    const offOuter = s.push(outer);
    const offInner = s.push(inner);
    expect(s.top()).toBe(inner);
    offInner();
    expect(s.top()).toBe(outer);
    offOuter();
    expect(s.top()).toBeUndefined();
  });
  it('가운데 층이 먼저 닫혀도 나머지 순서는 그대로', () => {
    const s = createLayerStack();
    const [a, b, c] = [{}, {}, {}];
    s.push(a);
    const offB = s.push(b);
    s.push(c);
    offB();
    expect(s.snapshot()).toEqual([a, c]);
    expect(s.top()).toBe(c);
  });
  it('맨 위 모달은 모달이 아닌 층을 건너뛰고 찾는다 (같은 값을 돌려 다시 그리지 않는다)', () => {
    const s = createLayerStack();
    const el = { tag: 'dialog' } as unknown as HTMLElement;
    s.push({ modal: el });
    s.push({});
    expect(s.topModal()).toBe(el);
    expect(s.topModal()).toBe(s.topModal());
  });
  it('안에 든 층은 나중에 올라온 바깥 층보다 위 — 처음부터 열린 팝오버가 대화상자보다 먼저 올라와도', () => {
    // 첫 그림에서는 안쪽(자식) 효과가 바깥(부모)보다 먼저 돈다
    const node = (parent?: { contains(n: unknown): boolean }) => {
      const self: { parent?: unknown; contains(n: unknown): boolean } = {
        parent,
        contains: (n) => {
          for (let x = n as { parent?: unknown } | undefined; x; x = x.parent as typeof x) if (x === self) return true;
          return false;
        },
      };
      return self as unknown as HTMLElement;
    };
    const dialogEl = node();
    const anchorInDialog = node(dialogEl);
    const elsewhere = node();
    const s = createLayerStack();
    const other = { el: elsewhere };
    const popover = { el: anchorInDialog };
    const dialog = { modal: dialogEl, el: dialogEl };
    s.push(other);
    s.push(popover);
    s.push(dialog);
    expect(s.snapshot()).toEqual([other, dialog, popover]);
    expect(s.top()).toBe(popover);
    expect(s.topModal()).toBe(dialogEl);
  });
  it('바뀔 때마다 구독자에게 알리고, 끊으면 더 알리지 않는다', () => {
    const s = createLayerStack();
    const l = vi.fn();
    const unsub = s.subscribe(l);
    const off = s.push({});
    off();
    expect(l).toHaveBeenCalledTimes(2);
    unsub();
    s.push({});
    expect(l).toHaveBeenCalledTimes(2);
  });
});

describe('Esc — 일본어 입력기 변환 중에는 닫지 않는다', () => {
  it('보통 Esc 는 Esc', () => expect(isEscapeKey({ key: 'Escape', keyCode: 27, isComposing: false })).toBe(true));
  it('변환 중(isComposing)의 Esc 는 입력기 몫', () => expect(isEscapeKey({ key: 'Escape', keyCode: 27, isComposing: true })).toBe(false));
  it('keyCode 229(Safari 변환 중) 도 입력기 몫', () => expect(isEscapeKey({ key: 'Escape', keyCode: 229, isComposing: false })).toBe(false));
  it('다른 키는 아니다', () => expect(isEscapeKey({ key: 'Enter', keyCode: 13, isComposing: false })).toBe(false));
});

describe('CSS 시간 토큰 읽기', () => {
  it('ms · s 단위를 모두 ms 로', () => {
    expect(parseCssMs('4000ms', 1)).toBe(4000);
    expect(parseCssMs('4s', 1)).toBe(4000);
    expect(parseCssMs(' .5s ', 1)).toBe(500);
  });
  it('값이 없거나 못 읽으면 기본값', () => {
    expect(parseCssMs('', 4000)).toBe(4000);
    expect(parseCssMs('auto', 4000)).toBe(4000);
  });
});

describe('Tabs — 고른 탭이 없으면 첫 켜진 탭', () => {
  const items = [
    { id: 'a', label: '가', disabled: true },
    { id: 'b', label: '나' },
    { id: 'c', label: '다' },
  ];
  it('있는 탭이면 그대로', () => expect(resolveTabValue(items, 'c')).toBe('c'));
  it('없는 id · 꺼진 탭 · 값 없음은 첫 켜진 탭', () => {
    expect(resolveTabValue(items, 'zzz')).toBe('b');
    expect(resolveTabValue(items, 'a')).toBe('b');
    expect(resolveTabValue(items, undefined)).toBe('b');
  });
  it('탭이 없으면 없음', () => expect(resolveTabValue([], 'a')).toBeUndefined());
  it('처음에 빈 목록이던 탭(비제어)도 Tab 으로 갈 수 있는 탭이 하나 있다', () => {
    const out = renderToStaticMarkup(createElement(Tabs, { label: '구역', items: items.map((i) => ({ ...i, content: i.label })), defaultValue: 'zzz' }));
    expect(out.match(/tabindex="0"/g)?.length).toBe(2); // 고른 탭 하나 + 그 패널 하나
    expect(out).toMatch(/aria-selected="true"[^>]*>.*?나/);
  });
  it('꺼진 탭은 공용 비활성 모양(disabled-state)을 쓴다', () => {
    expect(renderToStaticMarkup(createElement(Tabs, { label: '구역', items }))).toContain('disabled-state');
  });
});

describe('Toast — 알림은 늘 있는 알림 영역이 읽어 준다', () => {
  it('보통 토스트 한 장에는 role=status 를 따로 달지 않는다 (새로 끼운 status 는 안 읽힐 수 있다)', () => {
    expect(renderToStaticMarkup(createElement(Toast, { message: '저장했어요' }))).not.toContain('role="status"');
  });
});

describe('계약 — 웹 Dialog · Sheet 는 비제어(defaultOpen)도 된다', () => {
  const read = async (p: string) => JSON.parse(await readFile(new URL(`../src/${p}`, import.meta.url), 'utf8')) as { props: { name: string; required?: boolean }[]; platform: { web: string } };
  for (const p of ['overlays/Dialog.contract.json', 'overlays/Sheet.contract.json']) {
    it(`${p}: open · onRequestClose 는 필수가 아니고 defaultOpen 이 있다`, async () => {
      const c = await read(p);
      const prop = (n: string) => c.props.find((x) => x.name === n);
      expect(prop('open')?.required).toBeFalsy();
      expect(prop('onRequestClose')?.required).toBeFalsy();
      expect(prop('defaultOpen')).toBeDefined();
    });
  }
  it('IconButton: content 슬롯은 웹에서 children', async () => {
    expect((await read('actions/IconButton.contract.json')).platform.web).toMatch(/content.*children/);
  });
});

describe('모달이 떠 있으면 뒤 화면이 구르지 않고, 옆으로 밀리지도 않는다', () => {
  const root = (clientWidth: number) => ({ clientWidth, style: { overflow: '', paddingRight: '' } });
  it('스크롤 막대 폭만큼 오른쪽을 채우고, 닫으면 되돌린다', () => {
    const lock = createScrollLock();
    const r = root(1425);
    const release = lock(r, 1440, 0);
    expect(r.style).toEqual({ overflow: 'hidden', paddingRight: '15px' });
    release();
    expect(r.style).toEqual({ overflow: '', paddingRight: '' });
  });
  it('원래 오른쪽 여백에 더한다', () => {
    const r = root(1425);
    createScrollLock()(r, 1440, 8);
    expect(r.style.paddingRight).toBe('23px');
  });
  it('스크롤 막대가 화면 위에 겹쳐 뜨면(폭 0) 여백은 건드리지 않는다', () => {
    const r = root(390);
    createScrollLock()(r, 390, 0);
    expect(r.style).toEqual({ overflow: 'hidden', paddingRight: '' });
  });
  it('겹쳐 열면 마지막 모달이 닫힐 때 푼다 — 같은 해제를 두 번 불러도 한 번만 센다', () => {
    const lock = createScrollLock();
    const r = root(1425);
    const outer = lock(r, 1440, 0);
    // 안쪽 모달은 이미 잠긴 뒤라 폭이 0 으로 재진다 — 다시 재지 않는다
    r.clientWidth = 1440;
    const inner = lock(r, 1440, 0);
    inner();
    inner();
    expect(r.style).toEqual({ overflow: 'hidden', paddingRight: '15px' });
    outer();
    expect(r.style).toEqual({ overflow: '', paddingRight: '' });
  });
  it('styles.css 에는 화면을 미는 :has(dialog:modal) 잠금이 없다 (모달이 스크립트로 잠근다)', async () => {
    expect(await readFile(new URL('../src/styles.css', import.meta.url), 'utf8')).not.toMatch(/html:has\(dialog:modal\)/);
  });
  it('Dialog · Sheet · Lightbox · CommandPalette 가 열릴 때 잠근다 (공용 useModalDialog 가 showModal 앞에서 잠근다)', async () => {
    const modal = await readFile(new URL('../src/overlays/modal.ts', import.meta.url), 'utf8');
    const hook = modal.slice(modal.indexOf('export function useModalDialog'), modal.indexOf('export interface ModalHandlerOptions'));
    expect(hook).toMatch(/const unlock = modal \? lockScroll\(\) : undefined;\s*(\/\/.*\s*)?if \(modal && root instanceof HTMLDialogElement && !root\.open\) root\.showModal\(\);/);
    for (const p of ['overlays/Dialog.tsx', 'overlays/Sheet.tsx', 'overlays/Lightbox.tsx', 'backoffice/CommandPalette.tsx'])
      expect(await readFile(new URL(`../src/${p}`, import.meta.url), 'utf8'), p).toMatch(/useModalDialog\(/);
  });
});

describe('동작 줄이기 — 나타날 때는 visibility 를 천천히 바꾸지 않는다 (숨긴 채 포커스를 옮기면 들어가지 않는다)', () => {
  const rule = (css: string, selector: string) => css.slice(css.indexOf(selector)).split('}')[0]!;
  it('전체 규칙에는 visibility 가 없고, 숨는 쪽(.invisible)에만 남아 사라짐 전환은 그대로', async () => {
    const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
    const all = rule(css, '[data-motion="reduce"] *,');
    expect(all).toMatch(/transition-property:[^;]*opacity/);
    expect(all).not.toMatch(/visibility/);
    expect(rule(css, '[data-motion="reduce"] .invisible')).toMatch(/transition-property:[^;]*opacity[^;]*visibility/);
  });
});
