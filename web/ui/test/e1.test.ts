// E1 보강 — 모달 안으로 옮겨 온 토스트의 누름·Esc 는 그 모달을 닫지 않는다 · Menu 체크 항목 · Chip 행동 모드.
// 새 속성을 안 쓰면 서버 그림이 전과 같아야 한다 — 고치기 전에 찍은 스냅숏과 비교
import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Toast } from '../src/feedback/Toast.tsx';
import { Chip } from '../src/inputs/Chip.tsx';
import { ChatComposer } from '../src/learning/ChatComposer.tsx';
import * as floating from '../src/overlays/floating.ts';
import { Menu, MenuRow, type MenuEntry } from '../src/overlays/Menu.tsx';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);
const noop = () => {};
const trigger = (p: object) => h('button', p, '더 보기');

describe('E1 — 새 속성 없이 그리면 전과 같다 (서버 그림)', () => {
  const items: MenuEntry[] = [{ value: 'replay', label: '다시 듣기' }, 'separator', { value: 'delete', label: '지우기', danger: true, description: '되돌릴 수 없어요' }, { value: 'off', label: '끄기', disabled: true }];
  it('Menu 닫힘 · 열림 · 고르기 메뉴', () => {
    expect(html(h(Menu, { label: '더 보기', items, onSelect: noop, trigger }))).toMatchSnapshot();
    expect(html(h(Menu, { label: '더 보기', items, onSelect: noop, trigger, defaultOpen: true }))).toMatchSnapshot();
    expect(html(h(Menu, { label: '정렬', items, onSelect: noop, trigger, defaultOpen: true, selectedValue: 'replay' }))).toMatchSnapshot();
  });
  it('MenuRow 한 줄', () => {
    expect(html(h(MenuRow, { item: { value: 'a', label: '가' }, first: true, checkable: false, checked: false, onChoose: noop }))).toMatchSnapshot();
    expect(html(h(MenuRow, { item: { value: 'a', label: '가', description: '설명' }, first: false, checkable: true, checked: true, onChoose: noop, tabbable: true }))).toMatchSnapshot();
  });
  it('Chip 선택 · 필터 · 아이콘 · 비활성', () => {
    expect(html(h(Chip, { children: '부활동' }))).toMatchSnapshot();
    expect(html(h(Chip, { children: '부활동', defaultSelected: true }))).toMatchSnapshot();
    expect(html(h(Chip, { children: '게시됨', variant: 'filter', selected: true, count: 31 }))).toMatchSnapshot();
    expect(html(h(Chip, { children: '끔', disabled: true, lang: 'ja', className: 'x' }))).toMatchSnapshot();
  });
  it('ChatComposer 채우기 · 보내기 모드는 채우기만 그대로', () => {
    expect(html(h(ChatComposer, { onSend: noop, value: 'はい', onValueChange: noop, suggestions: ['はい', 'いいえ'] }))).toMatchSnapshot();
  });
  it('Toast 한 장', () => {
    expect(html(h(Toast, { message: '삭제했어요', action: { label: '실행 취소', onClick: noop } }))).toMatchSnapshot();
  });
});

describe('belongsToLayer — 층(모달) 처리기가 받을 이벤트인가', () => {
  // DOM 없이 흉내 낸 노드: closest 는 data-toaster 조상이 있는지만 본다
  const node = (inToaster: boolean) => ({ closest: (s: string) => (s === '[data-toaster]' && inToaster ? {} : null), parentElement: null });
  const root = (inside: boolean) => ({ contains: () => inside });
  const belongs = (floating as Record<string, unknown>).belongsToLayer as ((e: { target: unknown; defaultPrevented: boolean }, root: { contains(n: unknown): boolean }) => boolean) | undefined;
  it('있다', () => expect(typeof belongs).toBe('function'));
  it('층 안의 평범한 누름은 받는다', () => expect(belongs?.({ target: node(false), defaultPrevented: false }, root(true))).toBe(true));
  it('모달 안으로 옮겨 온 토스트 것은 받지 않는다', () => expect(belongs?.({ target: node(true), defaultPrevented: false }, root(true))).toBe(false));
  it('DOM 으로 층 밖(React 트리로만 올라온 다른 창) 것은 받지 않는다', () => expect(belongs?.({ target: node(false), defaultPrevented: false }, root(false))).toBe(false));
  it('먼저 처리된(defaultPrevented) 것은 받지 않는다', () => expect(belongs?.({ target: node(false), defaultPrevented: true }, root(true))).toBe(false));
  it('글자 노드는 부모 요소로 본다', () => {
    const text = { parentElement: node(true) };
    expect(belongs?.({ target: text, defaultPrevented: false }, root(true))).toBe(false);
  });
  it('대상이 없으면 받지 않는다', () => expect(belongs?.({ target: null, defaultPrevented: false }, root(true))).toBe(false));
});

describe('Menu 체크 항목 · lang', () => {
  const items = [{ value: 'furi', label: '후리가나', type: 'checkbox', checked: true }, { value: 'romaji', label: '로마자', type: 'checkbox' }, { value: 'jp', label: '日本語', lang: 'ja' }] as MenuEntry[];
  const out = html(h(Menu, { label: '보기', items, onSelect: noop, trigger, defaultOpen: true }));
  it('menuitemcheckbox + aria-checked', () => {
    expect(out.match(/role="menuitemcheckbox"/g)?.length).toBe(2);
    expect(out).toMatch(/role="menuitemcheckbox" aria-checked="true"/);
    expect(out).toMatch(/role="menuitemcheckbox" aria-checked="false"/);
  });
  it('체크 항목이 아닌 줄은 그대로 menuitem', () => expect(out.match(/role="menuitem"/g)?.length).toBe(1));
  it('lang 은 줄 이름에 붙는다', () => expect(out).toMatch(/<span lang="ja"[^>]*>日本語<\/span>/));
});

describe('Chip 행동 모드 (toggle={false})', () => {
  it('aria-pressed 없이 평범한 버튼', () => {
    const out = html(h(Chip, { children: 'はい', toggle: false } as never));
    expect(out).toMatch(/^<button type="button"/);
    expect(out).not.toContain('aria-pressed="'); // 속성만 본다 — class 의 aria-pressed: 변형 이름은 상관없다
  });
  it('고름 모양을 그리지 않는다 (selected 를 넘겨도)', () => {
    expect(html(h(Chip, { children: 'はい', toggle: false, selected: true } as never))).not.toContain('bg-accent-soft');
  });
  it('ChatComposer 보내기 모드의 예시 칩은 행동 칩', () => {
    const out = html(h(ChatComposer, { onSend: noop, pickMode: 'send', suggestions: ['はい', 'いいえ'] }));
    expect(out).not.toContain('aria-pressed="'); // 속성만 본다 — class 의 aria-pressed: 변형 이름은 상관없다
  });
});
