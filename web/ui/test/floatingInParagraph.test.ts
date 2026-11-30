// 문장 속 트리거(<p> 안의 Popover · HoverCard · HelpTip) — 패널(<div>)이 <p> 안에 그려지면 React 가 "<div> cannot be a descendant of <p>" 오류를 낸다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { floatingHost } from '../src/overlays/floating.ts';
import { Popover } from '../src/overlays/Popover.tsx';

const html = (node: unknown) => renderToStaticMarkup(node as never);
/** closest 만 흉내 낸 요소 — 테스트는 DOM 없이 돈다 */
const el = (tag: string, parent: object | null = null) => {
  const node: { tagName: string; parentElement: object | null; closest: (s: string) => object | null } = {
    tagName: tag.toUpperCase(),
    parentElement: parent,
    closest(sel: string) {
      for (let n: typeof node | null = node; n; n = n.parentElement as typeof node | null) if (n.tagName === sel.toUpperCase()) return n;
      return null;
    },
  };
  return node;
};

describe('FloatingPanel — <p> 안의 트리거', () => {
  it('문단 안이면 그 문단의 부모에 붙인다', () => {
    const box = el('div');
    const p = el('p', box);
    const trigger = el('button', el('span', p));
    expect(floatingHost(trigger as never)).toBe(box);
  });
  it('문단 밖이면 트리거 옆 그대로(null)', () => {
    expect(floatingHost(el('button', el('div')) as never)).toBeNull();
    expect(floatingHost(null)).toBeNull();
  });
  it('요소가 아닌 가상 앵커(ContextMenu 의 누른 자리)면 트리거 옆 그대로', () => {
    expect(floatingHost({ getBoundingClientRect: () => ({}), contains: () => false } as never)).toBeNull();
  });
  it('서버 그림(처음부터 열림)은 트리거를 모르니 지금처럼 트리거 옆에 그린다', () => {
    const out = html(h('div', null, h(Popover as never, { defaultOpen: true, label: '뜻', trigger: (p: object) => h('button', { ...p, type: 'button' }, '先輩'), children: '선배' })));
    expect(out).toMatch(/<\/button><div[^>]*role="dialog"/);
  });
});
