// Wave 1 겹침·행동 정리 — 같은 일을 하던 여러 벌을 하나로 모은 뒤에도 보이는 것과 하는 일이 같은지
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import * as ButtonModule from '../src/actions/Button.tsx';
import { Button } from '../src/actions/Button.tsx';
import { CopyButton } from '../src/actions/CopyButton.tsx';
import { SocialButton } from '../src/actions/SocialButton.tsx';
import { BulkActionBar } from '../src/backoffice/BulkActionBar.tsx';
import { CommandPalette } from '../src/backoffice/CommandPalette.tsx';
import { useHydrated } from '../src/lib/useHydrated.ts';
import * as floating from '../src/overlays/floating.ts';
import * as modal from '../src/overlays/modal.ts';

const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);

describe('Q1 — 버튼 로딩 고리는 Spinner', () => {
  it('Button: 장식 Spinner(sm · 글자색)를 가운데 겹치고 예전 고리(animate-spin)는 없다', () => {
    const out = html(h(Button, { loading: true }, '저장'));
    expect(out).not.toContain('animate-spin');
    expect(out).toMatch(/<span aria-hidden="true" class="[^"]*text-current[^"]*absolute inset-0 m-auto[^"]*" style="width:16px;height:16px">/);
    expect(out).toContain('stroke-dasharray');
    expect(out).not.toContain('role="status"');
    expect(out).toContain('aria-busy="true"');
    expect(out).toContain('저장');
  });
  it('링크 모양 Button 도 같은 Spinner', () => {
    const out = html(h(Button, { loading: true, href: '/x' }, '가기'));
    expect(out).toContain('stroke-dasharray');
    expect(out).not.toContain('animate-spin');
  });
  it('SocialButton: Button 과 같은 Spinner', () => {
    const out = html(h(SocialButton, { provider: 'kakao', loading: true, children: '카카오 로그인' }));
    expect(out).toMatch(/<span aria-hidden="true" class="[^"]*text-current[^"]*absolute inset-0 m-auto[^"]*" style="width:16px;height:16px">/);
    expect(out).not.toContain('animate-spin');
  });
});

describe('A:G4 — SocialButton 은 Button 의 껍데기(ButtonShell)를 쓴다', () => {
  it('ButtonShell 을 내보낸다', () => expect(typeof (ButtonModule as Record<string, unknown>).ButtonShell).toBe('function'));
  it('로딩이 아니면 고리가 없고, 비활성은 disabled', () => {
    const out = html(h(SocialButton, { provider: 'google', disabled: true, children: 'Google 계정으로 계속' }));
    expect(out).toMatch(/<button[^>]*\sdisabled=""/);
    expect(out).not.toContain('stroke-dasharray');
  });
});

describe('A:H4 — useMounted 는 useHydrated 하나', () => {
  it('같은 함수', () => expect(floating.useMounted).toBe(useHydrated));
});

// ── modalHandlers: 가짜 이벤트로 본다 (DOM 없이) ──
interface FakeNode {
  name: string;
  toaster?: boolean;
  closest: (sel: string) => FakeNode | null;
}
const node = (name: string, toaster = false): FakeNode => {
  const n: FakeNode = { name, toaster, closest: (sel) => (sel === `[${floating.TOASTER_ATTR}]` && n.toaster ? n : null) };
  return n;
};
const root = node('root');
const panel = node('panel');
const inPanel = node('in-panel');
const backdrop = node('backdrop');
const toast = node('toast', true);
const outsideDom = node('portal');
// root 안: root · panel · in-panel · backdrop · toast. panel 안: panel · in-panel
const rootEl = { contains: (n: unknown) => n === root || n === panel || n === inPanel || n === backdrop || n === toast };
const panelEl = { contains: (n: unknown) => n === panel || n === inPanel };

const ev = (target: FakeNode, extra: Partial<{ key: string; keyCode: number; isComposing: boolean; defaultPrevented: boolean; currentTarget: unknown }> = {}) => {
  const e = {
    key: extra.key ?? '',
    keyCode: extra.keyCode ?? 0,
    shiftKey: false,
    target,
    currentTarget: extra.currentTarget ?? rootEl,
    nativeEvent: { target, defaultPrevented: extra.defaultPrevented ?? false, key: extra.key ?? '', keyCode: extra.keyCode ?? 0, isComposing: extra.isComposing ?? false },
    preventDefault: vi.fn(),
    stopPropagation: vi.fn(),
  };
  return e;
};
type Handlers = ReturnType<typeof modal.modalHandlers>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const call = (hs: Handlers, name: keyof Handlers, e: ReturnType<typeof ev>) => (hs[name] as any)?.(e);

describe('A:G25 — modalHandlers (Dialog · Sheet · Lightbox · CommandPalette 공용 처리기)', () => {
  const make = (o: Partial<Parameters<typeof modal.modalHandlers>[0]> = {}) => {
    const onEscape = vi.fn();
    const onOutside = vi.fn();
    const hs = modal.modalHandlers({ open: true, onEscape, onOutside, panelRef: { current: panelEl as unknown as HTMLElement }, ...o });
    return { hs, onEscape, onOutside };
  };

  it('Esc: 이 창 것이면 막고 닫기 요청', () => {
    const { hs, onEscape } = make();
    const e = ev(inPanel, { key: 'Escape' });
    call(hs, 'onKeyDown', e);
    expect(e.preventDefault).toHaveBeenCalled();
    expect(onEscape).toHaveBeenCalledTimes(1);
    expect(e.stopPropagation).not.toHaveBeenCalled();
  });
  it('Esc: 입력기 변환 중 · 안쪽 부품이 이미 쓴 키 · 토스트 안 · 층 밖(portal)은 넘긴다', () => {
    const { hs, onEscape } = make();
    call(hs, 'onKeyDown', ev(inPanel, { key: 'Escape', isComposing: true }));
    call(hs, 'onKeyDown', ev(inPanel, { key: 'Escape', keyCode: 229 }));
    call(hs, 'onKeyDown', ev(inPanel, { key: 'Escape', defaultPrevented: true }));
    call(hs, 'onKeyDown', ev(toast, { key: 'Escape' }));
    call(hs, 'onKeyDown', ev(outsideDom, { key: 'Escape' }));
    expect(onEscape).not.toHaveBeenCalled();
  });
  it('Esc: 닫히는 중(open=false)이면 막기만 하고 다시 부르지 않는다', () => {
    const { hs, onEscape } = make({ open: false });
    const e = ev(inPanel, { key: 'Escape' });
    call(hs, 'onKeyDown', e);
    expect(e.preventDefault).toHaveBeenCalled();
    expect(onEscape).not.toHaveBeenCalled();
  });
  it('stopEscape 면 위로 올려 보내지 않는다 (Sheet)', () => {
    const { hs } = make({ stopEscape: true });
    const e = ev(inPanel, { key: 'Escape' });
    call(hs, 'onKeyDown', e);
    expect(e.stopPropagation).toHaveBeenCalled();
  });
  it('cancel(뒤로 가기·Esc 의 기본 닫힘)은 늘 막고, 이 창 것이며 열려 있을 때만 닫기 요청', () => {
    const { hs, onEscape } = make();
    const mine = ev(root);
    call(hs, 'onCancel', mine);
    expect(mine.preventDefault).toHaveBeenCalled();
    expect(onEscape).toHaveBeenCalledTimes(1);
    call(hs, 'onCancel', ev(outsideDom));
    expect(onEscape).toHaveBeenCalledTimes(1);
    const closing = make({ open: false });
    call(closing.hs, 'onCancel', ev(root));
    expect(closing.onEscape).not.toHaveBeenCalled();
  });
  it('바깥 누름: 바깥에서 누르고 바깥에서 뗀 것만. 안에서 눌러 밖으로 끌어 뗀 것은 아니다', () => {
    const { hs, onOutside } = make();
    call(hs, 'onPointerDown', ev(backdrop));
    call(hs, 'onClick', ev(backdrop));
    expect(onOutside).toHaveBeenCalledTimes(1);
    call(hs, 'onPointerDown', ev(inPanel));
    call(hs, 'onClick', ev(backdrop));
    expect(onOutside).toHaveBeenCalledTimes(1);
  });
  it('바깥 누름: 토스트 안 · 층 밖 · 닫히는 중은 아니다. 막을 누르면 포커스가 창에 남는다(mousedown 막음)', () => {
    const { hs, onOutside } = make();
    call(hs, 'onPointerDown', ev(toast));
    call(hs, 'onClick', ev(toast));
    call(hs, 'onPointerDown', ev(outsideDom));
    call(hs, 'onClick', ev(outsideDom));
    expect(onOutside).not.toHaveBeenCalled();
    const down = ev(backdrop);
    call(hs, 'onMouseDown', down);
    expect(down.preventDefault).toHaveBeenCalled();
    const inside = ev(inPanel);
    call(hs, 'onMouseDown', inside);
    expect(inside.preventDefault).not.toHaveBeenCalled();
    const closing = make({ open: false });
    call(closing.hs, 'onPointerDown', ev(backdrop));
    call(closing.hs, 'onClick', ev(backdrop));
    expect(closing.onOutside).not.toHaveBeenCalled();
  });
  it('패널이 창 자신이면(CommandPalette) 창 자신(::backdrop)을 누른 것만 바깥', () => {
    const onOutside = vi.fn();
    // 막을 누르면 target 이 창 자신이다
    const self: FakeNode & { contains: (n: unknown) => boolean } = Object.assign(node('self'), { contains: (n: unknown) => n === self || n === inPanel });
    const hs = modal.modalHandlers({ open: true, onEscape: () => {}, onOutside, panelRef: { current: self as unknown as HTMLElement } });
    call(hs, 'onPointerDown', ev(self, { currentTarget: self }));
    call(hs, 'onClick', ev(self, { currentTarget: self }));
    expect(onOutside).toHaveBeenCalledTimes(1);
    call(hs, 'onPointerDown', ev(inPanel, { currentTarget: self }));
    call(hs, 'onClick', ev(inPanel, { currentTarget: self }));
    expect(onOutside).toHaveBeenCalledTimes(1);
  });
  it('onOutside 를 주지 않으면 누름 처리기를 달지 않는다 (Lightbox)', () => {
    const hs = modal.modalHandlers({ open: true, onEscape: () => {} });
    expect(hs.onPointerDown).toBeUndefined();
    expect(hs.onMouseDown).toBeUndefined();
    expect(hs.onClick).toBeUndefined();
  });
  it('그 밖의 키는 onKey 로 넘긴다 (Lightbox ←→)', () => {
    const onKey = vi.fn();
    const hs = modal.modalHandlers({ open: true, onEscape: () => {}, onKey, trap: false });
    call(hs, 'onKeyDown', ev(inPanel, { key: 'ArrowRight' }));
    expect(onKey).toHaveBeenCalledTimes(1);
    call(hs, 'onKeyDown', ev(outsideDom, { key: 'ArrowRight' }));
    expect(onKey).toHaveBeenCalledTimes(1);
  });
});

describe('A:R5 — BulkActionBar 는 Toolbar', () => {
  it('Toolbar 의 막대(한 줄, 칸 사이 space.2)로 그린다', () => {
    const out = html(h(BulkActionBar, { count: 2, onClear: () => {}, children: h(Button, { size: 'sm' }, '공개') }));
    const cls = out.match(/<div role="toolbar"[^>]*class="([^"]+)"/)?.[1]?.split(' ') ?? [];
    // min-w-0 · flex-row 는 Toolbar 막대의 바탕 — 한 줄로 두어(flex-nowrap!, cn 은 겹친 클래스를 정리하지 않는다) 지우기 단추가 아래로 내려가지 않는다
    expect(cls).toEqual(expect.arrayContaining(['min-w-0', 'flex-row', 'flex-nowrap!', 'gap-2', 'bg-accent-soft']));
  });
});

describe('C:H9 — CopyButton 은 공용 알림 영역(announce)으로 알린다', () => {
  it('부품마다 두던 aria-live 칸을 그리지 않는다', () => {
    expect(html(h(CopyButton, { text: 'x' }))).not.toContain('aria-live');
    expect(html(h(CopyButton, { text: 'x', appearance: 'button' }))).not.toContain('aria-live');
  });
});

describe('C:M6 — CommandPalette', () => {
  it('열린 팔레트의 서버 그림은 그대로 dialog 를 그린다', () => {
    const out = html(h(CommandPalette, { open: true, onOpenChange: () => {}, commands: [{ id: 'a', label: '장면', onSelect: () => {} }], hotkey: false }));
    expect(out).toContain('<dialog');
    expect(out).toContain('role="combobox"');
    expect(out).toContain('1개');
  });
});
