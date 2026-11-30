// Toolbar — APG 도구 막대: 탭 멈춤은 하나, 방향키 · Home · End 로 옮긴다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Button } from '../src/actions/Button.tsx';
import { Toolbar, toolbarMove } from '../src/actions/Toolbar.tsx';

describe('toolbarMove — 누른 키로 갈 칸', () => {
  it('가로: ←→ 로 옮기고 끝에서 처음으로 돈다', () => {
    expect(toolbarMove('ArrowRight', 0, 3, 'horizontal', false)).toBe(1);
    expect(toolbarMove('ArrowRight', 2, 3, 'horizontal', false)).toBe(0);
    expect(toolbarMove('ArrowLeft', 0, 3, 'horizontal', false)).toBe(2);
    expect(toolbarMove('Home', 2, 3, 'horizontal', false)).toBe(0);
    expect(toolbarMove('End', 0, 3, 'horizontal', false)).toBe(2);
    expect(toolbarMove('ArrowDown', 0, 3, 'horizontal', false)).toBeNull();
  });
  it('세로: ↑↓', () => {
    expect(toolbarMove('ArrowDown', 0, 3, 'vertical', false)).toBe(1);
    expect(toolbarMove('ArrowUp', 0, 3, 'vertical', false)).toBe(2);
    expect(toolbarMove('ArrowRight', 0, 3, 'vertical', false)).toBeNull();
  });
  it('오른쪽에서 왼쪽으로 쓰는 화면은 ←→ 가 뒤집힌다', () => {
    expect(toolbarMove('ArrowLeft', 0, 3, 'horizontal', true)).toBe(1);
    expect(toolbarMove('ArrowRight', 0, 3, 'horizontal', true)).toBe(2);
  });
  it('칸이 없으면 아무 데도', () => expect(toolbarMove('ArrowRight', 0, 0, 'horizontal', false)).toBeNull());
  it('다른 키는 넘긴다', () => expect(toolbarMove('Enter', 0, 3, 'horizontal', false)).toBeNull());
});

describe('Toolbar 그림', () => {
  it('role · 이름 · 방향', () => {
    const out = renderToStaticMarkup(h(Toolbar, { label: '글자 서식', children: h(Button, { variant: 'ghost' }, '굵게') }));
    expect(out).toContain('role="toolbar"');
    expect(out).toContain('aria-label="글자 서식"');
    expect(out).not.toContain('aria-orientation');
    expect(renderToStaticMarkup(h(Toolbar, { label: '도구', orientation: 'vertical', children: 'x' }))).toContain('aria-orientation="vertical"');
  });
});
