// Resizable — 크기 계산 · 저장 값 검사 · 키 · 서버 그림 · 좁은 칸에서 쌓기
import { readFileSync } from 'node:fs';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { keyDelta, parseSizes, Resizable, resizePair } from '../src/backoffice/Resizable.tsx';

describe('resizePair — 앞뒤 두 패널만 바뀐다', () => {
  it('합은 그대로', () => expect(resizePair([30, 70], 0, 10)).toEqual([40, 60]));
  it('기본 최소 10 · 최대 90 에서 멈춘다', () => {
    expect(resizePair([30, 70], 0, -50)).toEqual([10, 90]);
    expect(resizePair([30, 70], 0, 80)).toEqual([90, 10]);
  });
  it('패널마다 최소 · 최대', () => {
    expect(resizePair([30, 70], 0, -20, [{ minSize: 25 }, {}])).toEqual([25, 75]);
    expect(resizePair([30, 70], 0, 30, [{}, { minSize: 50 }])).toEqual([50, 50]);
  });
  it('세 패널 — 가운데 손잡이는 2·3 번째만', () => expect(resizePair([20, 40, 40], 1, 10)).toEqual([20, 50, 30]));
  it('없는 손잡이는 그대로', () => expect(resizePair([50, 50], 1, 10)).toEqual([50, 50]));
});

describe('parseSizes — 저장 값을 믿을 때만', () => {
  it('개수 · 합이 맞으면', () => expect(parseSizes('[30,70]', 2)).toEqual([30, 70]));
  it('깨진 값 · 다른 개수 · 합이 다르면 null', () => {
    expect(parseSizes(null, 2)).toBeNull();
    expect(parseSizes('{', 2)).toBeNull();
    expect(parseSizes('[30,70]', 3)).toBeNull();
    expect(parseSizes('[30,30]', 2)).toBeNull();
    expect(parseSizes('["a",100]', 2)).toBeNull();
  });
});

describe('keyDelta — 방향에 맞는 화살표만', () => {
  it('좌우 배치는 ←→, Shift 는 크게', () => {
    expect(keyDelta('ArrowRight', false, 'horizontal')).toBe(2);
    expect(keyDelta('ArrowLeft', true, 'horizontal')).toBe(-10);
    expect(keyDelta('ArrowUp', false, 'horizontal')).toBeNull();
  });
  it('위아래 배치는 ↑↓, Home · End', () => {
    expect(keyDelta('ArrowDown', false, 'vertical')).toBe(2);
    expect(keyDelta('Home', false, 'vertical')).toBe('min');
    expect(keyDelta('End', false, 'vertical')).toBe('max');
  });
});

describe('서버 그림 — defaultSizes 그대로 (저장 값은 화면이 뜬 뒤)', () => {
  const out = renderToStaticMarkup(
    h(Resizable, { storageKey: 'k', defaultSizes: [35, 65], panels: [{ id: 'list', label: '장면 목록', content: 'L', minSize: 20 }, { id: 'detail', content: 'D' }] }),
  );
  it('창 나누기 손잡이 — 값 · 최소 · 최대 · 세로선', () => {
    expect(out).toContain('role="separator"');
    expect(out).toContain('aria-valuenow="35"');
    expect(out).toContain('aria-valuemin="20"');
    expect(out).toContain('aria-valuemax="90"');
    expect(out).toContain('aria-orientation="vertical"');
    expect(out).toContain('aria-label="패널 크기 조절"');
  });
  it('패널은 비율로', () => {
    expect(out).toContain('flex:35 1 0%');
    expect(out).toContain('flex:65 1 0%');
  });
});

describe('stackBelow — 놓인 칸이 좁으면 위아래로 (CSS 컨테이너 쿼리만)', () => {
  const panels = [
    { id: 'list', label: '목록', content: 'L' },
    { id: 'detail', label: '상세', content: 'D' },
    { id: 'chat', label: '대화', content: 'C', stackedHeight: 480 },
  ];
  const out = renderToStaticMarkup(h(Resizable, { stackBelow: 'lg', className: 'h-72', panels }));
  const sections = out.match(/<section[^>]*>/g) ?? [];
  const handles = out.match(/<div role="separator"[^>]*>/g) ?? [];

  it('틀은 1024px(breakpoint.lg) 미만에서 위아래 · 높이는 내용대로', () => {
    expect(out).toMatch(/^<div class="[^"]*@max-\[1024px\]:flex-col[^"]*"/);
    expect(out).toMatch(/^<div class="[^"]*@max-\[1024px\]:h-auto![^"]*"/);
  });
  it('손잡이는 숨는다 — display:none 이라 Tab · 읽어 주기에서 빠진다', () => {
    expect(handles).toHaveLength(2);
    for (const hd of handles) expect(hd).toContain('@max-[1024px]:hidden');
  });
  it('패널은 비율을 풀고, 첫 패널만 높이를 묶어 안에서 스크롤', () => {
    expect(sections).toHaveLength(3);
    for (const s of sections) expect(s).toContain('@max-[1024px]:flex-none!');
    expect(sections[0]).toContain('@max-[1024px]:max-h-[40dvh]');
    expect(sections[1]).not.toContain('max-h-');
    expect(sections[1]).toContain('@max-[1024px]:border-t');
  });
  it('stackedHeight 를 준 패널은 쌓였을 때 그 높이 (px · CSS 길이)', () => {
    expect(sections[2]).toContain('--stacked-height:480px');
    expect(sections[2]).toContain('@max-[1024px]:h-(--stacked-height)');
    const first = renderToStaticMarkup(h(Resizable, { stackBelow: 'md', panels: [{ id: 'a', content: 'A', stackedHeight: '70dvh' }, { id: 'b', content: 'B' }] }));
    const s0 = first.match(/<section[^>]*>/)![0];
    expect(s0).toContain('--stacked-height:70dvh');
    expect(s0).not.toContain('max-h-');
  });
  it('flex-1 로 놓인 틀도 쌓이면 내용 높이 — min-h-0 을 풀어 패널이 틀 밖으로 넘치지 않는다', () => {
    expect(out).toMatch(/^<div class="[^"]*@max-\[1024px\]:min-h-auto[^"]*"/);
  });
  it('#23 서버 첫 그림에는 Tab 멈춤이 없다 — 쌓였는지는 화면이 뜬 뒤에 알고, 넓은 나란히 배치에서 목록 칸에 한 번 더 멈추지 않게', () => {
    for (const s of sections) {
      expect(s).not.toContain('tabindex="0"');
      expect(s).not.toContain('focus-visible:');
    }
    // 높이를 묶는 칸은 -1 — Tab 순서에는 없지만, 쌓였다 넓어질 때 포커스가 그 칸에 남는다
    expect(sections[0]).toContain('tabindex="-1"');
    expect(sections[1]).not.toContain('tabindex');
    expect(sections[2]).toContain('tabindex="-1"');
    const one = renderToStaticMarkup(h(Resizable, { stackBelow: 'lg', panels: [{ id: 'a', content: 'A' }] }));
    expect(one).not.toContain('max-h-');
    expect(one).not.toContain('tabindex');
  });
  it('넓을 때 비율은 그대로 남는다 (inline flex)', () => {
    expect(sections[0]).toContain('flex:33.33 1 0%');
  });
  it('기준 폭은 breakpoint 토큰과 같다', () => {
    const bp = JSON.parse(readFileSync(new URL('../../../tokens/tokens/semantic.json', import.meta.url), 'utf8')).breakpoint;
    for (const name of ['sm', 'md', 'lg', 'xl'] as const) {
      const html = renderToStaticMarkup(h(Resizable, { stackBelow: name, panels }));
      expect(html).toContain(`@max-[${bp[name].$value}]:flex-col`);
    }
  });
  it('위아래 배치(vertical)에는 쓰지 않는다 — 이미 쌓여 있다', () => {
    const three = panels.map(({ stackedHeight: _, ...p }) => p);
    expect(renderToStaticMarkup(h(Resizable, { direction: 'vertical', stackBelow: 'lg', panels: three }))).toBe(renderToStaticMarkup(h(Resizable, { direction: 'vertical', panels: three })));
  });
});
