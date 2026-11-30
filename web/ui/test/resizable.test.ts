// Resizable — 크기 계산 · 저장 값 검사 · 키 · 서버 그림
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
