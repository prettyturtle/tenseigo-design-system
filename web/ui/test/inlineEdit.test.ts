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
  it('제어 편집(keepEditing)에서 실패하면 초안을 둔 채 편집으로 돌아가 실패를 표시한다', () => {
    const typed = inlineEditReducer(inlineEditReducer(read, { type: 'start', value: 'a' }), { type: 'type', draft: 'ab' });
    const pending = inlineEditReducer(typed, { type: 'save' });
    expect(inlineEditReducer(pending, { type: 'reject', keepEditing: true })).toEqual({ mode: 'edit', draft: 'ab', failed: true });
  });
  it('편집 중 실패 표시는 다시 저장하거나 취소하면 지운다', () => {
    const failedEdit: InlineEditState = { mode: 'edit', draft: 'ab', failed: true };
    expect(inlineEditReducer(failedEdit, { type: 'save' })).toMatchObject({ mode: 'pending', failed: false });
    expect(inlineEditReducer(failedEdit, { type: 'cancel' })).toMatchObject({ mode: 'read', failed: false });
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
  it('제어 editing 이 true 면 서버에서도 입력칸으로 그린다 (값이 초안)', () => {
    const out = renderToStaticMarkup(h(InlineEdit, { label: '대화 이름', defaultValue: '편의점에서', editing: true }));
    expect(out).toMatch(/<input[^>]*value="편의점에서"/);
    expect(out).not.toContain('<button');
  });
  it('제어 editing 이 false 면 defaultEditing 보다 이긴다', () => {
    const out = renderToStaticMarkup(h(InlineEdit, { label: '이름', defaultValue: '하루', defaultEditing: true, editing: false }));
    expect(out).toContain('<button');
    expect(out).not.toContain('<input');
  });
  // 이슈 #10(editing · onEditingChange) 을 더하기 전에 찍은 스냅숏 — 새 속성을 안 쓰면 글자 하나까지 같아야 한다
  it('새 속성 없이 그리면 전과 같다', () => {
    expect(renderToStaticMarkup(h(InlineEdit, { label: '장면 제목', defaultValue: '봄 소풍' }))).toMatchSnapshot();
    expect(renderToStaticMarkup(h(InlineEdit, { label: '메모', help: '도움말', reserveHelp: true }))).toMatchSnapshot();
    expect(renderToStaticMarkup(h(InlineEdit, { label: '이름', defaultValue: '하루', defaultEditing: true, focusVisual: true, maxLength: 20 }))).toMatchSnapshot();
    expect(renderToStaticMarkup(h(InlineEdit, { label: '닉네임', showLabel: true, defaultValue: 'さくら', status: 'success' }))).toMatchSnapshot();
    expect(renderToStaticMarkup(h(InlineEdit, { label: '이름', defaultValue: '하루', disabled: true }))).toMatchSnapshot();
  });
});
