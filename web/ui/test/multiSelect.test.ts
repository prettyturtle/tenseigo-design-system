// MultiSelect — 고른 값 목록을 바꾸는 규칙과 서버 그림(첫 화면)
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MultiSelect, toggleValue } from '../src/inputs/MultiSelect.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const OPTIONS = [
  { value: 'draft', label: '초안' },
  { value: 'review', label: '검수 중' },
  { value: 'ready', label: '배포 대기' },
  { value: 'done', label: '배포됨' },
];

describe('toggleValue — 고르면 더하고 다시 고르면 뺀다', () => {
  it('없는 값은 뒤에 더하고 있는 값은 뺀다', () => {
    expect(toggleValue([], 'a')).toEqual(['a']);
    expect(toggleValue(['a', 'b'], 'c')).toEqual(['a', 'b', 'c']);
    expect(toggleValue(['a', 'b', 'c'], 'b')).toEqual(['a', 'c']);
  });
  it('max 에 닿으면 더하지 않지만 빼기는 된다', () => {
    expect(toggleValue(['a', 'b'], 'c', 2)).toEqual(['a', 'b']);
    expect(toggleValue(['a', 'b'], 'a', 2)).toEqual(['b']);
  });
  it('원래 배열을 바꾸지 않는다', () => {
    const v = ['a'];
    toggleValue(v, 'b');
    expect(v).toEqual(['a']);
  });
});

describe('MultiSelect — 서버 그림', () => {
  const html = (props: Record<string, unknown>) => renderToStaticMarkup(h(MultiSelect, { label: '상태', options: OPTIONS, ...props } as never));

  it('아무것도 안 골랐으면 안내 글자', () => {
    expect(html({})).toContain('선택해 주세요');
  });
  it('maxTags 이하면 고른 것을 지울 수 있는 태그로 보인다', () => {
    const out = html({ defaultValue: ['draft', 'ready'] });
    expect(out).toContain('초안');
    expect(out).toContain('배포 대기');
    expect(out).toContain('aria-label="초안 지우기"');
  });
  it('maxTags 를 넘으면 태그 대신 "N개 선택됨"', () => {
    const out = html({ defaultValue: ['draft', 'review', 'ready'], maxTags: 2 });
    expect(out).toContain('3개 선택됨');
    expect(out).not.toContain('초안 지우기');
  });
  it('칸은 combobox 이고 목록을 가리킨다', () => {
    const out = html({ defaultValue: ['draft'] });
    expect(out).toMatch(/role="combobox"/);
    expect(out).toContain('aria-haspopup="listbox"');
  });
  it('찾기 칸(searchable)은 글자 입력칸', () => {
    expect(html({ searchable: true })).toMatch(/<input[^>]*role="combobox"/);
  });
  it('name 을 주면 고른 값마다 숨은 입력', () => {
    const out = html({ defaultValue: ['draft', 'done'], name: 'status' });
    expect(out.match(/type="hidden" name="status"/g)?.length).toBe(2);
  });
  it('max 에 닿으면 도움말 줄에 알린다', () => {
    expect(html({ defaultValue: ['draft', 'review'], max: 2 })).toContain('최대 2개까지 선택할 수 있어요');
  });
  it('일본어 화면은 일본어 문구', () => {
    const out = renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: h(MultiSelect, { label: '状態', options: OPTIONS, defaultValue: ['draft', 'review', 'ready'], maxTags: 1 }) }));
    expect(out).toContain('3件選択中');
  });
});

describe('wrapTags — 고른 것을 모두 태그로, 칸은 여러 줄로', () => {
  const tags = (out: string) => out.match(/<li /g)?.length ?? 0;
  const all = ['draft', 'review', 'ready', 'done'];
  it('기본은 maxTags 를 넘으면 「N개 선택됨」 (그대로)', () => {
    const out = renderToStaticMarkup(h(MultiSelect, { label: '상태', options: OPTIONS, defaultValue: all }));
    expect(tags(out)).toBe(0);
    expect(out).not.toContain('flex-wrap');
  });
  it('wrapTags 면 넷 다 태그, 칸은 자라고 줄을 바꾼다', () => {
    const out = renderToStaticMarkup(h(MultiSelect, { label: '상태', options: OPTIONS, defaultValue: all, wrapTags: true, searchable: true }));
    expect(tags(out)).toBe(4);
    expect(out).toContain('min-h-(--text-field-height)');
    // 태그와 찾기 칸이 한 흐름 — 찾기 칸은 마지막 줄 남은 자리
    expect(out).toMatch(/<div class="flex min-w-0 flex-1 flex-wrap items-center gap-1"><ul [^>]*class="contents">.*<\/ul><input /);
    expect(out).not.toMatch(/[ "]h-\(--text-field-height\)/);
    expect(out).not.toContain('overflow-hidden');
    expect(out).toContain('배포됨 지우기');
  });
  it('disabled 여도 태그는 보이고 × 는 없다', () => {
    const out = renderToStaticMarkup(h(MultiSelect, { label: '상태', options: OPTIONS, defaultValue: all, wrapTags: true, disabled: true }));
    expect(tags(out)).toBe(4);
    expect(out).toContain('배포됨');
    expect(out).not.toMatch(/aria-label="[^"]*(지우기|빼기|삭제)[^"]*"/);
  });
});
