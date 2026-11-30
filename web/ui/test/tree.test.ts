// Tree — 급 → 단원 → 장면. 보이는 줄 계산 · 키보드 이동(WAI-ARIA APG tree) · 세 갈래 체크 · 글자로 찾기
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { checkStateOf, toggleChecked, Tree, treeKeyTarget, typeaheadIndex, visibleTreeItems, type TreeNode } from '../src/data-display/Tree.tsx';

const nodes: TreeNode[] = [
  {
    id: 'n5',
    label: 'N5',
    children: [
      { id: 'u1', label: '단원 1', children: [{ id: 'a', label: '첫 인사' }, { id: 'b', label: '자기소개' }] },
      { id: 'u2', label: '단원 2', children: [{ id: 'c', label: '교실', disabled: true }] },
    ],
  },
  { id: 'n4', label: 'N4', children: [] },
];
const ids = (expanded: string[]) => visibleTreeItems(nodes, expanded).map((v) => v.node.id);

describe('visibleTreeItems — 펼친 것만 차례대로', () => {
  it('닫혀 있으면 맨 위만', () => expect(ids([])).toEqual(['n5', 'n4']));
  it('부모가 닫히면 자식이 펼쳐져 있어도 숨는다', () => expect(ids(['u1'])).toEqual(['n5', 'n4']));
  it('펼친 차례대로, 깊이 · 자리 · 부모를 함께', () => {
    const v = visibleTreeItems(nodes, ['n5', 'u1']);
    expect(v.map((x) => x.node.id)).toEqual(['n5', 'u1', 'a', 'b', 'u2', 'n4']);
    expect(v[2]).toMatchObject({ level: 3, posinset: 1, setsize: 2, parentId: 'u1' });
    expect(v[0]).toMatchObject({ level: 1, posinset: 1, setsize: 2, parentId: null });
  });
});

describe('treeKeyTarget — 키보드', () => {
  const v = visibleTreeItems(nodes, ['n5', 'u1']);
  const ex = new Set(['n5', 'u1']);
  const key = (id: string, k: string) => treeKeyTarget(v, id, k, ex);
  it('↓ ↑ 는 보이는 다음 · 이전 줄, 끝에서는 그대로', () => {
    expect(key('u1', 'ArrowDown')).toEqual({ focus: 'a' });
    expect(key('a', 'ArrowUp')).toEqual({ focus: 'u1' });
    expect(key('n4', 'ArrowDown')).toBeNull();
    expect(key('n5', 'ArrowUp')).toBeNull();
  });
  it('→ 닫힌 부모는 펼치고, 펼친 부모는 첫 자식으로, 잎은 아무 일 없음', () => {
    expect(key('u2', 'ArrowRight')).toEqual({ expand: 'u2' });
    expect(key('u1', 'ArrowRight')).toEqual({ focus: 'a' });
    expect(key('a', 'ArrowRight')).toBeNull();
    expect(key('n4', 'ArrowRight')).toBeNull();
  });
  it('← 펼친 부모는 접고, 그 밖에는 부모로, 맨 위 닫힌 줄은 아무 일 없음', () => {
    expect(key('u1', 'ArrowLeft')).toEqual({ collapse: 'u1' });
    expect(key('a', 'ArrowLeft')).toEqual({ focus: 'u1' });
    expect(key('u2', 'ArrowLeft')).toEqual({ focus: 'n5' });
    expect(key('n4', 'ArrowLeft')).toBeNull();
  });
  it('Home · End', () => {
    expect(key('b', 'Home')).toEqual({ focus: 'n5' });
    expect(key('a', 'End')).toEqual({ focus: 'n4' });
  });
  it('모르는 키는 null', () => expect(key('a', 'x')).toBeNull());
});

describe('typeaheadIndex — 글자로 찾기', () => {
  const labels = ['あいさつ', 'いえ', 'いぬ', 'Unit 1', 'うみ'];
  it('한 글자는 지금 줄 다음부터, 끝에서 처음으로 돈다', () => {
    expect(typeaheadIndex(labels, 0, 'い')).toBe(1);
    expect(typeaheadIndex(labels, 1, 'い')).toBe(2);
    expect(typeaheadIndex(labels, 2, 'い')).toBe(1);
  });
  it('같은 글자를 거듭 치면 그 글자로 시작하는 줄을 돈다', () => expect(typeaheadIndex(labels, 1, 'いい')).toBe(2));
  it('여러 글자는 지금 줄부터 앞부분이 맞는 줄', () => {
    expect(typeaheadIndex(labels, 1, 'いぬ')).toBe(2);
    expect(typeaheadIndex(labels, 2, 'いぬ')).toBe(2);
  });
  it('라틴 글자는 대소문자를 가리지 않는다', () => expect(typeaheadIndex(labels, 0, 'un')).toBe(3));
  it('없으면 -1', () => expect(typeaheadIndex(labels, 0, 'ん')).toBe(-1));
});

describe('세 갈래 체크 — 잎 id 만 들고, 부모는 계산한다', () => {
  const [n5] = nodes as [TreeNode];
  const u1 = n5.children![0]!;
  it('잎', () => {
    expect(checkStateOf(u1.children![0]!, new Set(['a']))).toBe('checked');
    expect(checkStateOf(u1.children![0]!, new Set())).toBe('unchecked');
  });
  it('일부만이면 mixed, 다면 checked', () => {
    expect(checkStateOf(u1, new Set(['a']))).toBe('mixed');
    expect(checkStateOf(u1, new Set(['a', 'b']))).toBe('checked');
    expect(checkStateOf(n5, new Set(['a']))).toBe('mixed');
  });
  it('비활성 잎은 부모 계산에서 빼고, 부모를 눌러도 바뀌지 않는다', () => {
    expect(checkStateOf(n5, new Set(['a', 'b']))).toBe('checked');
    expect(toggleChecked(n5, [])).toEqual(['a', 'b']);
    expect(toggleChecked(n5, ['a', 'b', 'c'])).toEqual(['c']);
  });
  it('부모를 누르면 — 다 켜져 있으면 끄고, 아니면 다 켠다', () => {
    expect(toggleChecked(u1, ['a'])).toEqual(['a', 'b']);
    expect(toggleChecked(u1, ['a', 'b'])).toEqual([]);
  });
  it('잎은 그 하나만', () => {
    expect(toggleChecked(u1.children![1]!, ['a'])).toEqual(['a', 'b']);
    expect(toggleChecked(u1.children![0]!, ['a', 'b'])).toEqual(['b']);
  });
});

describe('Tree 서버 그림 — APG tree 역할과 상태', () => {
  const out = renderToStaticMarkup(h(Tree, { nodes, label: '교육 과정', defaultExpanded: ['n5'], defaultSelected: 'u2' }));
  it('tree · treeitem · group 과 깊이 · 펼침 · 고름', () => {
    expect(out).toContain('role="tree"');
    expect(out).toContain('aria-label="교육 과정"');
    expect(out).toMatch(/role="treeitem"[^>]*aria-level="1"[^>]*aria-expanded="true"/);
    expect(out).toContain('role="group"');
    expect(out).toMatch(/aria-selected="true"[^>]*>/);
  });
  it('Tab 으로 들어가는 줄은 하나 — 고른 줄', () => {
    expect(out.match(/tabindex="0"/g)).toHaveLength(1);
    expect(out).toMatch(/aria-selected="true"[^>]*tabindex="0"|tabindex="0"[^>]*aria-selected="true"/);
  });
  it('checkable 이면 줄마다 aria-checked (일부는 mixed)', () => {
    const c = renderToStaticMarkup(h(Tree, { nodes, label: '교육 과정', defaultExpanded: ['n5', 'u1'], checkable: true, defaultChecked: ['a'] }));
    expect(c).toContain('aria-checked="mixed"');
    expect(c).toContain('aria-checked="true"');
    expect(c).toContain('aria-checked="false"');
  });
});
