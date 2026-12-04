// 개선 요청 #18 — MicButton 크기(sm · md · lg). size 를 안 주면 서버 그림이 그대로이고, 작은 크기에서는 지름 · 고리 자리 · 아이콘 · 안내 간격이 함께 준다
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MicButton, type MicButtonProps } from '../src/learning/MicButton.tsx';

const noop = () => {};
const html = (p: Partial<MicButtonProps>) => renderToStaticMarkup(h(MicButton, { listening: false, onListeningChange: noop, ...p }));
const openTag = (out: string, tag: string) => new RegExp(`<${tag}[^>]*>`).exec(out)![0];

const css = readFileSync(createRequire(import.meta.url).resolve('@tenseigo/design-tokens/tokens.css'), 'utf8');
/** 빌드된 CSS 변수의 숫자 값 — 예: num('--mic-button-size-sm') → 40 */
const num = (name: string) => parseFloat(new RegExp(`${name}:\\s*([\\d.]+)`).exec(css)?.[1] ?? 'NaN');

describe('#18 MicButton 크기', () => {
  it('size 를 안 주면 그림이 그대로다 (크기를 더하기 전 기준)', () => {
    expect(html({})).toMatchSnapshot();
    expect(html({ listening: true, level: 0.5 })).toMatchSnapshot();
    expect(html({ disabled: true })).toMatchSnapshot();
  });

  it('size="lg" 는 기본과 같은 그림이다', () => {
    expect(html({ size: 'lg' })).toBe(html({}));
    expect(html({ size: 'lg', listening: true, level: 1 })).toBe(html({ listening: true, level: 1 }));
  });

  it.each([
    ['sm', 'size-(--mic-button-size-sm)', 'p-(--mic-button-ring-room-sm)', 'size-(--icon-size-sm)', 'gap-2'],
    ['md', 'size-(--mic-button-size-md)', 'p-(--mic-button-ring-room-md)', 'size-(--icon-size-md)', 'gap-2'],
  ] as const)('%s — 지름 · 고리 자리 · 아이콘 · 안내 간격이 함께 바뀐다', (size, diameter, room, icon, gap) => {
    const out = html({ size });
    expect(openTag(out, 'button')).toContain(diameter);
    expect(out).toContain(room);
    expect(openTag(out, 'svg')).toContain(icon);
    expect(openTag(out, 'div')).toContain(gap);
    expect(out).not.toContain('size-(--mic-button-size)');
    expect(out).not.toContain('p-(--mic-button-ring-room)"');
  });

  it('sm 만 누를 수 있는 영역을 44 로 넓힌다 (보이는 지름 40)', () => {
    expect(openTag(html({ size: 'sm' }), 'button')).toContain('hit-area');
    expect(openTag(html({ size: 'md' }), 'button')).not.toContain('hit-area');
    expect(openTag(html({}), 'button')).not.toContain('hit-area');
  });

  it('크기마다 듣는 중 상태 · 고리 배율 식이 같다', () => {
    for (const size of ['sm', 'md'] as const) {
      const out = html({ size, listening: true, level: 1 });
      expect(openTag(out, 'button')).toContain('aria-pressed="true"');
      expect(out).toContain('scale:calc(1 + (var(--mic-button-ring-scale) - 1) * 1.000)');
      expect(out).toContain('reduced:scale-100!');
    }
  });

  it('토큰 — sm 40 · md 56 · lg 72, 고리 자리 = (지름 + 8) × (ringScale − 1) / 2', () => {
    expect([num('--mic-button-size-sm'), num('--mic-button-size-md'), num('--mic-button-size')]).toEqual([40, 56, 72]);
    const scale = num('--mic-button-ring-scale');
    for (const s of ['-sm', '-md', '']) expect(num(`--mic-button-ring-room${s}`)).toBe(((num(`--mic-button-size${s}`) + 8) * (scale - 1)) / 2);
  });
});
