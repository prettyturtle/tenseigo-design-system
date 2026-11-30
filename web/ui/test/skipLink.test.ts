// SkipLink — 키보드로 맨 앞에서 본문으로 건너뛴다. 본문이 포커스를 못 받으면 받게 한다
import { createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { focusSkipTarget, SkipLink } from '../src/navigation/SkipLink.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const html = (el: ReactElement) => renderToStaticMarkup(el);

describe('SkipLink 그림', () => {
  it('기본은 #main 과 사전 문구', () => {
    const out = html(h(SkipLink));
    expect(out).toContain('href="#main"');
    expect(out).toContain('>본문으로 건너뛰기<');
    expect(out).toContain('sr-only');
    expect(out).toContain('focus:not-sr-only');
  });
  it('다른 대상 · 넘긴 글자', () => expect(html(h(SkipLink, { targetId: 'content' }, '내용으로'))).toMatch(/href="#content"[^>]*>내용으로</));
  it('일본어', () => expect(renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: h(SkipLink) }))).toContain('>本文へスキップ<'));
});

function fake(tabIndex: number, attr: string | null) {
  const attrs = new Map<string, string>(attr === null ? [] : [['tabindex', attr]]);
  return {
    tabIndex,
    focused: false,
    hasAttribute: (n: string) => attrs.has(n),
    setAttribute: (n: string, v: string) => attrs.set(n, v),
    getAttribute: (n: string) => attrs.get(n) ?? null,
    focus() {
      this.focused = true;
    },
  };
}

describe('focusSkipTarget', () => {
  it('포커스를 못 받는 본문(main)은 tabindex=-1 을 달고 옮긴다', () => {
    const el = fake(-1, null);
    focusSkipTarget(el);
    expect(el.getAttribute('tabindex')).toBe('-1');
    expect(el.focused).toBe(true);
  });
  it('이미 받는 요소는 건드리지 않는다', () => {
    const el = fake(0, null);
    focusSkipTarget(el);
    expect(el.hasAttribute('tabindex')).toBe(false);
    expect(el.focused).toBe(true);
  });
});
