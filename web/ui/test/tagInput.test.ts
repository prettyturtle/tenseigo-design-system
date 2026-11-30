// TagInput — 글자를 태그로 나누고 더하는 규칙과 서버 그림
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { addTags, splitTags, TagInput } from '../src/inputs/TagInput.tsx';

describe('splitTags — 붙여넣은 글을 쉼표·줄바꿈에서 나눈다', () => {
  it('쉼표(반각·전각·읽점)·줄바꿈·탭에서 나누고 앞뒤 공백과 빈 조각을 버린다', () => {
    expect(splitTags('봄, 여름,,가을\n겨울\t방학')).toEqual(['봄', '여름', '가을', '겨울', '방학']);
    expect(splitTags('部活、放課後，先輩')).toEqual(['部活', '放課後', '先輩']);
  });
  it('나눌 것이 없으면 한 조각, 비었으면 빈 배열', () => {
    expect(splitTags('  배구부 ')).toEqual(['배구부']);
    expect(splitTags(' , ')).toEqual([]);
  });
});

describe('addTags — 겹치는 것은 더하지 않는다', () => {
  it('이미 있는 태그는 대소문자·전각반각이 달라도 같은 것으로 본다', () => {
    expect(addTags(['Vocab'], ['vocab', 'ＶＯＣＡＢ', 'grammar'])).toEqual(['Vocab', 'grammar']);
  });
  it('새로 넣는 것끼리 겹쳐도 하나만', () => {
    expect(addTags([], ['a', 'b', 'a'])).toEqual(['a', 'b']);
  });
  it('max 를 넘지 않는다', () => {
    expect(addTags(['a'], ['b', 'c', 'd'], 3)).toEqual(['a', 'b', 'c']);
    expect(addTags(['a', 'b'], ['c'], 2)).toEqual(['a', 'b']);
  });
  it('원래 배열을 바꾸지 않는다', () => {
    const v = ['a'];
    addTags(v, ['b']);
    expect(v).toEqual(['a']);
  });
});

describe('TagInput — 서버 그림', () => {
  const html = (props: Record<string, unknown>) => renderToStaticMarkup(h(TagInput, { label: '태그', ...props } as never));
  it('태그는 지울 수 있는 알약이고 글자 칸이 함께 있다', () => {
    const out = html({ defaultValue: ['배구부', '봄'] });
    expect(out).toContain('aria-label="배구부 지우기"');
    expect(out).toContain('aria-label="봄 지우기"');
    expect(out).toMatch(/<input[^>]*id="[^"]+"/);
  });
  it('라벨이 글자 칸을 가리킨다', () => {
    const out = html({});
    const id = /<input[^>]*id="([^"]+)"/.exec(out)?.[1];
    expect(id).toBeTruthy();
    expect(out).toContain(`for="${id}"`);
  });
  it('추천이 있으면 글자 칸이 combobox', () => {
    expect(html({ suggestions: ['봄', '여름'] })).toMatch(/<input[^>]*role="combobox"/);
    expect(html({})).not.toContain('role="combobox"');
  });
  it('name 을 주면 태그마다 숨은 입력', () => {
    expect(html({ defaultValue: ['a', 'b'], name: 'tags' }).match(/type="hidden" name="tags"/g)?.length).toBe(2);
  });
  it('max 에 닿으면 알린다', () => {
    expect(html({ defaultValue: ['a', 'b'], max: 2 })).toContain('최대 2개까지 추가할 수 있어요');
  });
});
