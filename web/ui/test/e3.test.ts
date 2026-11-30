// E3 보강 — 새 속성이 그리는 서버 그림과 순수 함수
import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BottomCTA } from '../src/actions/BottomCTA.tsx';
import { CopyButton } from '../src/actions/CopyButton.tsx';
import { Toolbar } from '../src/actions/Toolbar.tsx';
import { DescriptionList } from '../src/data-display/DescriptionList.tsx';
import { Image } from '../src/data-display/Image.tsx';
import { RollingNumber } from '../src/data-display/RollingNumber.tsx';
import { SwatchPicker, swatchMove } from '../src/inputs/SwatchPicker.tsx';
import { CharacterCard } from '../src/learning/CharacterCard.tsx';
import { Brand, BrandMark } from '../src/marketing/Brand.tsx';
import { Footer } from '../src/marketing/Footer.tsx';
import { TopBar } from '../src/navigation/TopBar.tsx';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);
const noop = () => {};

describe('BottomCTA', () => {
  it('static — 붙지 않고 바탕 · 그러데이션이 없다', () => {
    const out = html(h(BottomCTA, { position: 'static', primary: { label: '다음' } }));
    expect(out).not.toMatch(/sticky|fixed|bg-bg|before:/);
    expect(out.startsWith('<div><div')).toBe(true);
  });
  it('fade={false} 는 그러데이션만 뺀다', () => {
    const out = html(h(BottomCTA, { fade: false, primary: { label: '다음' } }));
    expect(out).toContain('sticky bottom-0');
    expect(out).not.toContain('before:');
  });
  it('size md 는 버튼이 md', () => {
    const out = html(h(BottomCTA, { size: 'md', primary: { label: '다음' }, secondary: { label: '나중에' } }));
    expect(out.match(/min-h-\(--button-height-md\)/g)).toHaveLength(2);
    expect(out).not.toContain('--button-height-lg');
  });
  it('helperPlacement below — 안내가 버튼 뒤에', () => {
    const out = html(h(BottomCTA, { helper: '안내', helperPlacement: 'below', primary: { label: '다음' } }));
    expect(out.indexOf('안내')).toBeGreaterThan(out.indexOf('다음'));
  });
  it('aboveTabs — 안전 영역 대신 작은 아래 여백', () => {
    const out = html(h(BottomCTA, { aboveTabs: true, primary: { label: '다음' } }));
    expect(out).toContain('pb-3');
    expect(out).not.toContain('safe-area-inset-bottom');
  });
});

describe('CopyButton 나머지 속성', () => {
  it('아이콘 · 글자 모양 모두 버튼에 id · data-* · aria-* 를 넘긴다', () => {
    for (const look of [{}, { appearance: 'button' as const }]) {
      const out = html(h(CopyButton, { text: 'a', id: 'copy-key', 'data-track': 'copy', 'aria-describedby': 'hint', ...look } as never));
      expect(out).toMatch(/<button[^>]*id="copy-key"/);
      expect(out).toMatch(/<button[^>]*data-track="copy"/);
      expect(out).toMatch(/<button[^>]*aria-describedby="hint"/);
    }
  });
});

describe('Toolbar gap', () => {
  it('sm 은 space.2', () => {
    const out = html(h(Toolbar, { label: '미리보기', gap: 'sm', children: h('button', { type: 'button' }, 'A') }));
    expect(out).toContain('class="flex min-w-0 gap-2 ');
  });
});

describe('RollingNumber from', () => {
  it('서버 · 첫 그림은 from 에 멈춘 띠, 읽는 값은 value', () => {
    const out = html(h(RollingNumber, { value: 120, from: 0 }));
    expect(out).toContain('<span class="sr-only">120</span>');
    // 자리는 처음부터 value 의 세 자리 — from 에 없는 앞 두 자리는 빈 칸(0%), 일의 자리는 0(11칸 띠의 둘째 줄)
    const shifts = [...out.matchAll(/translate:0 (-?[\d.]+)%/g)].map((m) => Number(m[1]));
    expect(shifts).toHaveLength(3);
    expect(shifts.slice(0, 2)).toEqual([0, 0]);
    expect(shifts[2]).toBeCloseTo(-100 / 11);
  });
  it('from 에 없는 쉼표는 처음에 숨는다', () => {
    const out = html(h(RollingNumber, { value: 1200, from: 0 }));
    expect(out).toContain('<span aria-hidden="true" class="transition-opacity duration-deliberate ease-standard opacity-0">,</span>');
  });
});

describe('Image', () => {
  it('natural — 받기 전 자리는 1/1, objectPosition 은 그림에', () => {
    const out = html(h(Image, { src: '/a.png', alt: '그림', ratio: 'natural', objectPosition: 'top' }));
    expect(out).toContain('aspect-ratio:1/1');
    expect(out).toMatch(/<img[^>]*style="object-position:top"/);
  });
});

describe('DescriptionList', () => {
  const items = [{ label: '대사', value: '行こう', description: '일본어 원문' }];
  it('description 은 값 아래 작은 줄', () => {
    const out = html(h(DescriptionList, { items }));
    expect(out).toContain('<span class="mt-1 block text-caption text-text-muted">일본어 원문</span>');
  });
  it('compact — text-label, 줄 사이 선 없음, 이름표 폭 변수', () => {
    const out = html(h(DescriptionList, { items, density: 'compact', labelWidth: 88 }));
    expect(out).toContain('--dl-label:88px');
    expect(out).toContain('@xs:w-(--dl-label)');
    expect(out).not.toContain('inset_0_-1px_0');
    expect(out).not.toContain('text-body');
  });
});

describe('TopBar center', () => {
  it('가운데 내용이 제목 자리에, 제목은 읽어 주기만', () => {
    const out = html(h(TopBar, { title: '오늘의 장면', subtitle: '3/5', center: h('span', { 'data-dots': '' }, '•••') }));
    expect(out).toContain('data-dots');
    expect(out).toContain('<h1 class="sr-only">오늘의 장면</h1>');
    expect(out).not.toContain('3/5');
  });
});

describe('CharacterCard', () => {
  const base = { name: '하루', image: '/h.png', unlocked: true };
  it('selected — aria-pressed 와 accent 바탕 (왼쪽 막대 없음)', () => {
    const out = html(h(CharacterCard, { ...base, selected: true }));
    expect(out).toContain('aria-pressed="true"');
    expect(out).toContain('bg-accent-soft');
    expect(out).not.toMatch(/border-l|inset_[0-9]+px_0/);
    expect(html(h(CharacterCard, { ...base, selected: false }))).toContain('aria-pressed="false"');
  });
  it('selectedAs current — aria-current 만', () => {
    const out = html(h(CharacterCard, { ...base, selected: true, selectedAs: 'current' }));
    expect(out).toContain('aria-current="true"');
    expect(out).not.toContain('aria-pressed="'); // 속성만 본다 — class 의 aria-pressed: 변형 이름은 상관없다
  });
  it('loading — aria-busy 와 Skeleton', () => {
    const out = html(h(CharacterCard, { ...base, loading: true, tabIndex: -1 }));
    expect(out).toContain('aria-busy="true"');
    expect(out).toContain('tabindex="-1"');
    expect(out).toContain('<span class="absolute inset-0"><span aria-hidden="true" class="block shrink-0 bg-surface-2');
  });
});

describe('Brand', () => {
  it('기본 — 로고 칸 + 이름 (Footer 와 같은 그림)', () => {
    expect(html(h(Brand, {}))).toBe(
      '<span class="flex items-center gap-2 text-headline text-text"><span aria-hidden="true" class="relative grid shrink-0 place-items-center overflow-hidden rounded-sm bg-primary font-jp font-bold text-on-primary size-(--brand-mark-md) text-label">転<span class="absolute right-(--brand-dot-offset) bottom-(--brand-dot-offset) size-(--brand-dot) rounded-full bg-accent"></span></span>Tenseigo</span>',
    );
    expect(html(h(Footer, { year: 2026, columns: [] }))).toContain(html(h(Brand, {})));
  });
  it('wordmark 를 끄면 이름은 읽어 주기만', () => {
    expect(html(h(Brand, { wordmark: false }))).toContain('<span class="sr-only">Tenseigo</span>');
  });
  it('sm · suffix', () => {
    const out = html(h(Brand, { size: 'sm', suffix: '백오피스' }));
    expect(out).toContain('size-(--brand-mark-sm) text-caption');
    expect(out).toContain('text-body font-bold');
    expect(out).toContain('<small class="text-caption font-medium text-text-muted">백오피스</small>');
  });
  it('BrandMark 는 꾸밈', () => expect(html(h(BrandMark, { mark: 'A' }))).toMatch(/^<span aria-hidden="true"[^>]*>A<span [^>]*><\/span><\/span>$/));
});

describe('SwatchPicker', () => {
  it('swatchMove — 돌고, 꺼진 칸은 건너뛴다', () => {
    const off = [false, true, false];
    expect(swatchMove('ArrowRight', 0, off)).toBe(2);
    expect(swatchMove('ArrowRight', 2, off)).toBe(0);
    expect(swatchMove('ArrowLeft', 0, off)).toBe(2);
    expect(swatchMove('Home', 2, off)).toBe(0);
    expect(swatchMove('End', 0, [false, false, true])).toBe(1);
    expect(swatchMove('Enter', 0, off)).toBeNull();
    expect(swatchMove('ArrowRight', 0, [true, true])).toBeNull();
    expect(swatchMove('ArrowRight', 0, [])).toBeNull();
  });
  const options = [
    { value: 'brown', label: '밤색', color: 'oklch(0.4 0.05 50)' },
    { value: 'black', label: '검정', color: 'oklch(0.2 0 0)' },
  ];
  it('radiogroup — 고른 칸에만 Tab, 색은 부르는 쪽 자료', () => {
    const out = html(h(SwatchPicker, { label: '머리색', options, defaultValue: 'black', onValueChange: noop }));
    expect(out).toContain('role="radiogroup" aria-label="머리색"');
    expect(out).toMatch(/aria-checked="false" aria-label="밤색" tabindex="-1"/);
    expect(out).toMatch(/aria-checked="true" aria-label="검정" tabindex="0"/);
    expect(out).toContain('background-color:oklch(0.2 0 0)');
    expect(out).toContain('ring-accent-strong');
    expect(out).not.toMatch(/border-l|inset_[0-9]+px_0/);
  });
  it('고른 값이 없으면 첫 칸이 Tab 자리', () => {
    const out = html(h(SwatchPicker, { label: '머리색', options }));
    expect(out).toMatch(/aria-label="밤색" tabindex="0"/);
    expect(out).not.toContain('aria-checked="true"');
  });
});
