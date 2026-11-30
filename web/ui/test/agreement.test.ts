// Agreement — 약관 동의 검사 · 전체 동의 세 상태 · 서버 그림
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Agreement, allRequiredAgreed, masterState, toggleAll } from '../src/inputs/Agreement.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const items = [
  { id: 'terms', label: '이용약관', required: true },
  { id: 'privacy', label: '개인정보 수집 및 이용', required: true },
  { id: 'marketing', label: '마케팅 정보 수신' },
];

describe('allRequiredAgreed', () => {
  it('필수를 모두 골라야 true — 선택 항목은 상관없다', () => {
    expect(allRequiredAgreed(items, ['terms', 'privacy'])).toBe(true);
    expect(allRequiredAgreed(items, ['terms', 'marketing'])).toBe(false);
    expect(allRequiredAgreed(items, [])).toBe(false);
  });
  it('필수가 없으면 true, 목록에 없는 id 는 무시', () => {
    expect(allRequiredAgreed([{ id: 'a', label: 'a' }], [])).toBe(true);
    expect(allRequiredAgreed(items, ['terms', 'privacy-old'])).toBe(false);
  });
});

describe('masterState — 전체 동의의 세 상태', () => {
  it('none · some · all', () => {
    expect(masterState(items, [])).toBe('none');
    expect(masterState(items, ['terms'])).toBe('some');
    expect(masterState(items, ['terms', 'privacy', 'marketing'])).toBe('all');
  });
  it('목록 밖 id 는 세지 않는다', () => expect(masterState(items, ['x'])).toBe('none'));
});

describe('toggleAll', () => {
  it('켜면 모두, 끄면 비운다 (목록 밖 id 는 남긴다)', () => {
    expect(toggleAll(items, ['terms'], true)).toEqual(['terms', 'privacy', 'marketing']);
    expect(toggleAll(items, ['terms', 'x'], false)).toEqual(['x']);
  });
});

describe('서버 그림', () => {
  const el = h(Agreement, { items, defaultValue: ['terms'], onView: () => {} });
  it('묶음 · 전체 동의 · (필수)/(선택) · 보기 단추', () => {
    const out = renderToStaticMarkup(el);
    expect(out).toContain('role="group"');
    expect(out).toContain('aria-label="약관 동의"');
    expect(out).toContain('전체 동의');
    expect(out.match(/\(필수\)/g)?.length).toBe(2);
    expect(out.match(/\(선택\)/g)?.length).toBe(1);
    expect(out).toContain('aria-label="이용약관 보기"');
  });
  it('보기 수단이 없으면 보기 단추도 없다', () => expect(renderToStaticMarkup(h(Agreement, { items }))).not.toContain('보기'));
  it('일본어', () => {
    const out = renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: el }));
    expect(out).toContain('すべてに同意');
    expect(out).toContain('(必須)');
  });
});
