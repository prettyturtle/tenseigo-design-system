// 개선 요청 #21 — SaveBar 저장만 막기(saveDisabled). 막대 · 취소 · 문구 · 잠금 띠는 그대로, 저장 버튼만 꺼지고 그 까닭(막대 글)을 설명으로 잇는다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SaveBar, type SaveBarProps } from '../src/backoffice/SaveBar.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const noop = () => {};
const html = (p: Partial<SaveBarProps>) => renderToStaticMarkup(h(SaveBar, { dirty: true, onSave: noop, onCancel: noop, ...p }));
const buttons = (out: string) => [...out.matchAll(/<button[^>]*>/g)].map((m) => m[0]);

describe('#21 SaveBar saveDisabled', () => {
  it('saveDisabled 를 안 주면 그림이 그대로다 (더하기 전 기준)', () => {
    expect(html({})).toMatchSnapshot();
    expect(html({ saving: true })).toMatchSnapshot();
    expect(html({ message: '제목을 고쳤어요', onCancel: undefined })).toMatchSnapshot();
  });

  it('saveDisabled={false} 는 주지 않은 것과 같다', () => {
    expect(html({ saveDisabled: false })).toBe(html({}));
    expect(html({ saveDisabled: false, saving: true })).toBe(html({ saving: true }));
  });

  it('저장 버튼만 꺼지고, 막대 · 문구 · 취소는 그대로다', () => {
    const out = html({ saveDisabled: true, message: '제목을 채워야 저장할 수 있어요' });
    expect(out).toContain('role="region"');
    expect(out).toContain('제목을 채워야 저장할 수 있어요');
    const [cancel, save] = buttons(out);
    expect(cancel).not.toMatch(/\sdisabled=""/);
    expect(save).toMatch(/\sdisabled=""/);
  });

  it('꺼진 저장 버튼은 막대 글을 까닭으로 읽는다 (aria-describedby → 막대 글)', () => {
    const out = html({ saveDisabled: true, message: '제목을 채워야 저장할 수 있어요' });
    const save = buttons(out)[1]!;
    const ref = /aria-describedby="([^"]+)"/.exec(save)?.[1];
    expect(ref).toBeTruthy();
    expect(out).toMatch(new RegExp(`<p id="${ref!.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>제목을 채워야 저장할 수 있어요</p>`));
  });

  it('변경이 없으면 막대가 없고, 잠금 띠는 saveDisabled 와 상관없이 같다', () => {
    expect(html({ dirty: false, saveDisabled: true })).toBe('');
    const lock = { lockedBy: { name: '미오' }, onReload: noop };
    expect(html({ ...lock, saveDisabled: true })).toBe(html(lock));
  });

  it('일본어도 같은 구조', () => {
    const out = renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: h(SaveBar, { dirty: true, onSave: noop, onCancel: noop, saveDisabled: true }) }));
    const [cancel, save] = buttons(out);
    expect(cancel).not.toMatch(/\sdisabled=""/);
    expect(save).toMatch(/\sdisabled=""/);
    expect(out).toContain('保存していない変更があります');
  });
});
