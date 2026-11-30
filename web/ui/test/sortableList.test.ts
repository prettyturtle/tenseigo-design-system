// SortableList — 순서 바꾸기 계산(끌기 · 키보드)과 서버 그림
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { dropIndex, keyTarget, moveItem, shiftFor, SortableList } from '../src/backoffice/SortableList.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';
import { fill, UI_TEXT } from '../src/lib/uiText.ts';

describe('moveItem', () => {
  it('앞에서 뒤로, 뒤에서 앞으로', () => {
    expect(moveItem(['a', 'b', 'c', 'd'], 0, 2)).toEqual(['b', 'c', 'a', 'd']);
    expect(moveItem(['a', 'b', 'c', 'd'], 3, 1)).toEqual(['a', 'd', 'b', 'c']);
  });
  it('같은 자리면 그대로, 원본은 건드리지 않는다', () => {
    const src = ['a', 'b'];
    expect(moveItem(src, 1, 1)).toEqual(['a', 'b']);
    expect(moveItem(src, 0, 1)).toEqual(['b', 'a']);
    expect(src).toEqual(['a', 'b']);
  });
  it('범위를 넘으면 끝에 붙인다', () => expect(moveItem(['a', 'b', 'c'], 0, 9)).toEqual(['b', 'c', 'a']));
});

describe('keyTarget — 키보드로 든 항목', () => {
  it('↑↓ 는 한 칸, 끝에서 멈춘다', () => {
    expect(keyTarget('ArrowDown', 1, 4)).toBe(2);
    expect(keyTarget('ArrowDown', 3, 4)).toBe(3);
    expect(keyTarget('ArrowUp', 0, 4)).toBe(0);
  });
  it('Home · End 는 처음 · 끝, 다른 키는 null', () => {
    expect(keyTarget('Home', 2, 4)).toBe(0);
    expect(keyTarget('End', 0, 4)).toBe(3);
    expect(keyTarget('ArrowLeft', 1, 4)).toBeNull();
  });
});

describe('dropIndex — 끄는 줄 가운데가 이웃 가운데를 넘으면 그 자리', () => {
  const centers = [20, 70, 120, 170];
  it('넘지 않으면 제자리', () => expect(dropIndex(centers, 1, 90)).toBe(1));
  it('아래로 둘 넘으면 두 칸', () => expect(dropIndex(centers, 0, 130)).toBe(2));
  it('위로', () => expect(dropIndex(centers, 3, 60)).toBe(1));
  it('끝 너머는 끝', () => {
    expect(dropIndex(centers, 1, 999)).toBe(3);
    expect(dropIndex(centers, 2, -50)).toBe(0);
  });
});

describe('shiftFor — 비켜 주는 줄', () => {
  it('아래로 끌면 사이 줄이 한 칸 위로', () => {
    expect([0, 1, 2, 3].map((i) => shiftFor(i, 0, 2, 50))).toEqual([0, -50, -50, 0]);
  });
  it('위로 끌면 사이 줄이 한 칸 아래로', () => {
    expect([0, 1, 2, 3].map((i) => shiftFor(i, 3, 1, 50))).toEqual([0, 50, 50, 0]);
  });
});

describe('안내 문구', () => {
  it('3번째에서 5번째로', () => expect(fill(UI_TEXT.ko.sortDropped, { from: 3, to: 5 })).toBe('3번째에서 5번째로 옮겼어요'));
});

describe('서버 그림', () => {
  const items = [
    { id: 's1', label: '입학식' },
    { id: 's2', label: '첫 수업' },
  ];
  const el = h(SortableList<{ id: string; label: string }>, { items, label: '장면 순서', onReorder: () => {}, renderItem: (it) => it.label });
  it('목록 이름 · 손잡이 이름 · 안내 (알림은 부품 안 영역 없이 공용 영역 lib/announce 로)', () => {
    const out = renderToStaticMarkup(el);
    expect(out).toContain('aria-label="장면 순서"');
    expect(out).toContain('aria-label="입학식 순서 변경"');
    expect(out).toContain(UI_TEXT.ko.sortHint);
    expect(out).not.toContain('aria-live');
  });
  it('일본어 화면', () => {
    expect(renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: el }))).toContain('aria-label="입학식の並べ替え"');
  });
});
