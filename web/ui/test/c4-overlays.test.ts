// C4 — 시트 멈춤 높이 · 휴대폰에서 시트로 열기 · 풍부한 목록 칸 · ActionSheet · ContextMenu · HoverCard 의 규칙과 서버 그림
import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Combobox } from '../src/inputs/Combobox.tsx';
import { MultiSelect } from '../src/inputs/MultiSelect.tsx';
import { OptionRow, Select } from '../src/inputs/Select.tsx';
import { ActionSheet } from '../src/overlays/ActionSheet.tsx';
import { ContextMenu, isContextMenuKey } from '../src/overlays/ContextMenu.tsx';
import { HoverCard } from '../src/overlays/HoverCard.tsx';
import { Menu } from '../src/overlays/Menu.tsx';
import { cycleSnap, resolveSnapHeights, settleSnap, usesSheet } from '../src/overlays/Sheet.tsx';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);
const noop = () => {};

describe('Sheet 멈춤 높이', () => {
  it('half · full · 비율을 높이(px)로 — 낮은 것부터, 겹치면 하나', () => {
    expect(resolveSnapHeights(['half', 'full'], 800)).toEqual([400, 800]);
    expect(resolveSnapHeights([1, 0.3, 'half', 0.5], 800)).toEqual([240, 400, 800]);
  });
  it('0 이하·1 초과 비율은 잘라 낸다', () => {
    expect(resolveSnapHeights([0, -1, 2], 600)).toEqual([600]);
  });
  it('놓으면 가까운 높이로 — 빠르게 튕기면 그쪽으로 한 칸 더', () => {
    const heights = [400, 800];
    expect(settleSnap({ heights, height: 700, overshoot: 0, velocity: 0, dismissible: true })).toBe(1);
    expect(settleSnap({ heights, height: 500, overshoot: 0, velocity: 0, dismissible: true })).toBe(0);
    expect(settleSnap({ heights, height: 500, overshoot: 0, velocity: -900, dismissible: true })).toBe(1);
    expect(settleSnap({ heights, height: 700, overshoot: 0, velocity: 900, dismissible: true })).toBe(0);
  });
  it('가장 낮은 높이 아래로 끌어내리면 닫힌다 — 닫히지 않는 시트는 제자리', () => {
    const heights = [400, 800];
    expect(settleSnap({ heights, height: 400, overshoot: 130, velocity: 0, dismissible: true })).toBe('close');
    expect(settleSnap({ heights, height: 400, overshoot: 20, velocity: 900, dismissible: true })).toBe('close');
    expect(settleSnap({ heights, height: 400, overshoot: 20, velocity: 0, dismissible: true })).toBe(0);
    expect(settleSnap({ heights, height: 400, overshoot: 300, velocity: 900, dismissible: false })).toBe(0);
  });
  it('손잡이를 누르면 다음 높이, 가장 높으면 가장 낮은 높이로', () => {
    expect(cycleSnap(0, 3)).toBe(1);
    expect(cycleSnap(1, 3)).toBe(2);
    expect(cycleSnap(2, 3)).toBe(0);
    expect(cycleSnap(0, 1)).toBe(0);
  });
});

describe('휴대폰에서 시트로 열기 (presentation)', () => {
  it('기본은 지금처럼 겹침, auto 는 휴대폰일 때만 시트, sheet 는 늘 시트', () => {
    expect(usesSheet(undefined, true)).toBe(false);
    expect(usesSheet('popover', true)).toBe(false);
    expect(usesSheet('auto', false)).toBe(false);
    expect(usesSheet('auto', true)).toBe(true);
    expect(usesSheet('sheet', false)).toBe(true);
  });
  it("auto 의 서버·첫 그림은 기본(겹침)과 같다", () => {
    const options = [{ value: 'a', label: '하루' }];
    expect(html(h(Select, { label: '인물', options, presentation: 'auto' }))).toBe(html(h(Select, { label: '인물', options })));
    expect(html(h(Combobox, { label: '인물', options, presentation: 'auto' }))).toBe(html(h(Combobox, { label: '인물', options })));
    expect(html(h(MultiSelect, { label: '인물', options, presentation: 'auto' }))).toBe(html(h(MultiSelect, { label: '인물', options })));
    const trigger = (p: object) => h('button', p, '더 보기');
    expect(html(h(Menu, { label: '더 보기', items: [{ value: 'a', label: '가' }], onSelect: noop, trigger, presentation: 'auto' }))).toBe(
      html(h(Menu, { label: '더 보기', items: [{ value: 'a', label: '가' }], onSelect: noop, trigger })),
    );
  });
  it('sheet 로 여는 칸은 대화상자를 연다고 알린다', () => {
    expect(html(h(Select, { label: '인물', options: [], presentation: 'sheet' }))).toContain('aria-haspopup="dialog"');
  });
});

describe('풍부한 목록 칸 — 얼굴 · 작은 그림 · 설명', () => {
  const row = (option: Parameters<typeof OptionRow>[0]['option']) => html(h(OptionRow, { id: 'o', option, selected: false, active: false, onActive: noop, onChoose: noop }));
  it('얼굴(Avatar)과 설명을 함께 그린다 — 얼굴은 이름이 옆에 있어 읽지 않는다', () => {
    const out = row({ value: 'haru', label: '하루', avatar: { name: '하루' }, description: '중학교 1학년 · 주인공' });
    expect(out).toContain('중학교 1학년 · 주인공');
    expect(out).toMatch(/aria-hidden="true"[^>]*>|<span[^>]*aria-hidden/);
    expect(out).toContain('min-h-(--size-touch)');
  });
  it('작은 그림은 꾸밈 그림(alt="")', () => {
    expect(row({ value: 's', label: '교실', thumbnail: '/scene.png' })).toMatch(/<img[^>]*src="\/scene.png"[^>]*alt=""|<img[^>]*alt=""[^>]*src="\/scene.png"/);
  });
  it('설명은 칸의 읽어 주는 설명으로 이어진다', () => {
    const out = row({ value: 'haru', label: '하루', description: '주인공' });
    expect(out).toMatch(/aria-describedby="o-d"/);
    expect(out).toContain('id="o-d"');
  });
});

describe('Menu 항목 설명', () => {
  it('설명이 있으면 이름과 설명을 따로 읽는다', () => {
    const out = html(h(Menu, { label: '더 보기', defaultOpen: true, items: [{ value: 'share', label: '공유', description: '링크를 복사해요' }], onSelect: noop, trigger: (p: object) => h('button', p, '더 보기') }));
    expect(out).toContain('링크를 복사해요');
    expect(out).toMatch(/aria-labelledby="[^"]+-l"/);
    expect(out).toMatch(/aria-describedby="[^"]+-d"/);
  });
});

describe('ActionSheet', () => {
  it('서버 그림은 비어 있다 (시트는 브라우저에서 연다)', () => {
    expect(html(h(ActionSheet, { open: true, label: '사진', actions: [{ value: 'a', label: '앨범에서 고르기' }], onSelect: noop }))).toBe('');
  });
});

describe('ContextMenu', () => {
  it('Shift+F10 · ContextMenu 키로 연다', () => {
    expect(isContextMenuKey({ key: 'F10', shiftKey: true })).toBe(true);
    expect(isContextMenuKey({ key: 'ContextMenu', shiftKey: false })).toBe(true);
    expect(isContextMenuKey({ key: 'F10', shiftKey: false })).toBe(false);
    expect(isContextMenuKey({ key: 'Enter', shiftKey: true })).toBe(false);
  });
  it('대상에 키보드 지름길을 알리고, 닫혀 있으면 메뉴를 그리지 않는다', () => {
    const out = html(h(ContextMenu, { label: '대사 메뉴', items: [{ value: 'copy', label: '복사' }], onSelect: noop, children: (p: object) => h('div', { ...p, tabIndex: 0 }, '대사') }));
    expect(out).toContain('aria-keyshortcuts="Shift+F10"');
    expect(out).not.toContain('role="menu"');
  });
});

describe('HoverCard', () => {
  const trigger = (p: object) => h('a', { ...p, href: '/u/haru' }, '하루');
  it('닫혀 있으면 트리거만 — 펼침 상태를 알린다', () => {
    const out = html(h(HoverCard, { label: '하루 미리보기', trigger, children: '중1' }));
    expect(out).toContain('aria-expanded="false"');
    expect(out).not.toContain('중1');
  });
  it('처음부터 열면 서버도 같은 카드를 그린다', () => {
    const out = html(h(HoverCard, { label: '하루 미리보기', trigger, defaultOpen: true, children: h('button', null, '프로필 보기') }));
    expect(out).toContain('aria-expanded="true"');
    expect(out).toContain('role="group"');
    expect(out).toContain('프로필 보기');
  });
});
