// Cascader — 급 → 단원 → 장면 경로 고르기. 보일 목록 · 키보드(APG listbox + 하위 메뉴처럼 ←→) · 모든 단계 검색 · 서버 그림
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Cascader, cascaderColumns, cascaderKey, pathIndexes, pathOptions, pathOptionsAt, searchCascader, type CascaderOption } from '../src/inputs/Cascader.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const tree: CascaderOption[] = [
  {
    value: 'n5',
    label: 'N5',
    children: [
      { value: 'u1', label: '단원 1 인사', children: [{ value: 'a', label: '첫 인사' }, { value: 'b', label: '자기소개', keywords: ['じこしょうかい'] }] },
      { value: 'u2', label: '단원 2 교실', children: [{ value: 'c', label: '교실', disabled: true }, { value: 'd', label: '숙제' }] },
    ],
  },
  { value: 'n4', label: 'N4', disabled: true, children: [{ value: 'e', label: '여행' }] },
  { value: 'n3', label: 'N3', children: [{ value: 'f', label: '인사 복습' }] },
];

describe('경로 ↔ 칸', () => {
  it('value 경로를 칸으로, 없는 값에서 멈춘다', () => {
    expect(pathOptions(tree, ['n5', 'u1', 'b']).map((o) => o.label)).toEqual(['N5', '단원 1 인사', '자기소개']);
    expect(pathOptions(tree, ['n5', 'zz', 'b']).map((o) => o.value)).toEqual(['n5']);
    expect(pathIndexes(tree, ['n5', 'u2', 'd'])).toEqual([0, 1, 1]);
    expect(pathOptionsAt(tree, [0, 1, 1])).toEqual(['n5', 'u2', 'd']);
  });
  it('보일 목록은 맨 위 + 짚은 칸마다 자식', () => {
    expect(cascaderColumns(tree, []).map((c) => c.length)).toEqual([3]);
    expect(cascaderColumns(tree, [0]).map((c) => c.length)).toEqual([3, 2]);
    expect(cascaderColumns(tree, [0, 0, 1]).map((c) => c.map((o) => o.value))).toEqual([['n5', 'n4', 'n3'], ['u1', 'u2'], ['a', 'b']]);
  });
});

describe('cascaderKey — 키보드', () => {
  const at = (active: number[], col: number, key: string, change = false) => cascaderKey(tree, { active, col }, key, change);
  it('↓ ↑ 는 목록 안에서 비활성을 건너뛰고, 끝에서 멈춘다 — 옮기면 오른쪽 목록이 바뀐다', () => {
    expect(at([0], 0, 'ArrowDown')).toEqual({ nav: { active: [2], col: 0 } });
    expect(at([2], 0, 'ArrowDown')).toBeNull();
    expect(at([2], 0, 'ArrowUp')).toEqual({ nav: { active: [0], col: 0 } });
    expect(at([0, 1, 1], 2, 'ArrowUp')).toBeNull(); // 교실(0) 은 비활성
    expect(at([0, 0, 0], 1, 'ArrowDown')).toEqual({ nav: { active: [0, 1], col: 1 } });
  });
  it('Home · End', () => {
    expect(at([2], 0, 'Home')).toEqual({ nav: { active: [0], col: 0 } });
    expect(at([0], 0, 'End')).toEqual({ nav: { active: [2], col: 0 } });
  });
  it('→ · Enter 는 자식 목록으로 (첫 고를 수 있는 칸), ← 는 부모 목록으로', () => {
    expect(at([0], 0, 'ArrowRight')).toEqual({ nav: { active: [0, 0], col: 1 } });
    expect(at([0, 1], 1, 'Enter')).toEqual({ nav: { active: [0, 1, 1], col: 2 } });
    expect(at([0, 1, 1], 2, 'ArrowLeft')).toEqual({ nav: { active: [0, 1], col: 1 } });
    expect(at([0], 0, 'ArrowLeft')).toBeNull();
  });
  it('끝 칸에서 Enter · Space 는 고르기, → 는 아무 일 없음', () => {
    expect(at([0, 0, 1], 2, 'Enter')).toEqual({ choose: [0, 0, 1] });
    expect(at([0, 0, 1], 2, ' ')).toEqual({ choose: [0, 0, 1] });
    expect(at([0, 0, 1], 2, 'ArrowRight')).toBeNull();
  });
  it('changeOnSelect 면 자식이 있어도 Enter 는 고르기, → 는 펼치기', () => {
    expect(at([0, 1], 1, 'Enter', true)).toEqual({ choose: [0, 1] });
    expect(at([0, 1], 1, 'ArrowRight', true)).toEqual({ nav: { active: [0, 1, 1], col: 2 } });
  });
});

describe('searchCascader — 모든 단계 검색', () => {
  const labels = (q: string, change = false) => searchCascader(tree, q, change).map((m) => m.path.map((o) => o.label).join('/'));
  it('끝 칸 이름에 맞으면 그 경로', () => expect(labels('숙제')).toEqual(['N5/단원 2 교실/숙제']));
  it('중간 칸 이름에 맞으면 그 아래 끝 칸 모두 (비활성 칸은 뺀다)', () => {
    expect(labels('인사')).toEqual(['N5/단원 1 인사/첫 인사', 'N5/단원 1 인사/자기소개', 'N3/인사 복습']);
    expect(labels('교실')).toEqual(['N5/단원 2 교실/숙제']);
    expect(labels('여행')).toEqual([]);
  });
  it('keywords · 대소문자 · 빈 검색어', () => {
    expect(labels('じこ')).toEqual(['N5/단원 1 인사/자기소개']);
    expect(labels('n3')).toEqual(['N3/인사 복습']);
    expect(labels('  ')).toEqual([]);
  });
  it('changeOnSelect 면 중간 칸도 결과', () => expect(labels('단원 2', true)).toEqual(['N5/단원 2 교실', 'N5/단원 2 교실/숙제']));
});

describe('서버 그림', () => {
  const html = (props: Partial<Parameters<typeof Cascader>[0]> = {}) => renderToStaticMarkup(h(Cascader, { label: '장면', options: tree, ...props }));
  it('고른 경로를 칸에 「 / 」로 잇고, 창은 그리지 않는다', () => {
    const out = html({ defaultValue: ['n5', 'u1', 'a'] });
    expect(out).toContain('N5 / 단원 1 인사 / 첫 인사');
    expect(out).toContain('aria-haspopup="dialog"');
    expect(out).not.toContain('role="dialog"');
  });
  it('경로가 맞지 않으면 안내 글자, name 은 칸마다 숨은 입력', () => {
    expect(html({ defaultValue: ['n5', 'zz'] })).toContain('선택해 주세요');
    expect(html({ defaultValue: ['n5', 'u1', 'a'], name: 'scene' }).match(/type="hidden" name="scene"/g)).toHaveLength(3);
  });
  it('일본어 화면이면 기본 문구도 일본어', () => {
    expect(renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: h(Cascader, { label: 'シーン', options: tree }) }))).not.toMatch(/[가-힣]/);
  });
});
