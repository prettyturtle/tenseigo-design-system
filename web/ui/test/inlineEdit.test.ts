// InlineEdit — 읽기 · 편집 · 저장 중 전환 규칙과 서버 그림
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { InlineEdit, inlineEditReducer, type InlineEditState } from '../src/inputs/InlineEdit.tsx';

const read: InlineEditState = { mode: 'read', draft: '', failed: false };

describe('inlineEditReducer', () => {
  it('편집을 시작하면 지금 값이 초안이 된다', () => {
    expect(inlineEditReducer(read, { type: 'start', value: '봄 소풍' })).toEqual({ mode: 'edit', draft: '봄 소풍', failed: false });
  });
  it('취소하면 읽기로 돌아간다', () => {
    const s = inlineEditReducer(inlineEditReducer(read, { type: 'start', value: 'a' }), { type: 'type', draft: 'ab' });
    expect(inlineEditReducer(s, { type: 'cancel' }).mode).toBe('read');
  });
  it('저장하면 저장 중, 끝나면 읽기', () => {
    const editing = inlineEditReducer(read, { type: 'start', value: 'a' });
    const pending = inlineEditReducer(editing, { type: 'save' });
    expect(pending.mode).toBe('pending');
    expect(inlineEditReducer(pending, { type: 'resolve' })).toMatchObject({ mode: 'read', failed: false });
  });
  it('저장 중에는 글자도 취소도 받지 않는다', () => {
    const pending = inlineEditReducer(inlineEditReducer(read, { type: 'start', value: 'a' }), { type: 'save' });
    expect(inlineEditReducer(pending, { type: 'type', draft: 'zzz' })).toBe(pending);
    expect(inlineEditReducer(pending, { type: 'cancel' })).toBe(pending);
    expect(inlineEditReducer(pending, { type: 'start', value: 'x' })).toBe(pending);
  });
  it('실패하면 읽기로 돌아가 실패를 표시하고, 다시 편집하면 지운다', () => {
    const pending = inlineEditReducer(inlineEditReducer(read, { type: 'start', value: 'a' }), { type: 'save' });
    const failed = inlineEditReducer(pending, { type: 'reject' });
    expect(failed).toMatchObject({ mode: 'read', failed: true });
    expect(inlineEditReducer(failed, { type: 'start', value: 'a' }).failed).toBe(false);
  });
  it('읽기 중의 글자 입력은 무시', () => {
    expect(inlineEditReducer(read, { type: 'type', draft: 'x' })).toBe(read);
  });
});

describe('InlineEdit — 서버 그림', () => {
  it('읽기 모드는 값 글자를 담은 버튼이고 "<라벨> 수정" 으로 읽힌다', () => {
    const out = renderToStaticMarkup(h(InlineEdit, { label: '장면 제목', defaultValue: '봄 소풍' }));
    expect(out).toMatch(/<button[^>]*aria-label="장면 제목 수정"/);
    expect(out).toContain('봄 소풍');
    expect(out).not.toContain('<input');
  });
  it('값이 없으면 안내 글자', () => {
    expect(renderToStaticMarkup(h(InlineEdit, { label: '메모' }))).toContain('입력해 주세요');
  });
  it('넘긴 placeholder 가 이긴다', () => {
    expect(renderToStaticMarkup(h(InlineEdit, { label: '메모', placeholder: '메모 없음' }))).toContain('메모 없음');
  });
});
