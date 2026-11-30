// IndexBar — 긴 목록 옆 세로 색인. 누르거나 끌어 구역으로 간다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { IndexBar, indexBarPick } from '../src/navigation/IndexBar.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const KANA = ['あ', 'か', 'さ', 'た', 'な', 'は', 'ま', 'や', 'ら', 'わ'];

describe('indexBarPick — 손가락 자리(0~1)의 글자', () => {
  it('높이를 글자 수로 고르게 나눈다', () => {
    expect(indexBarPick(0, KANA)).toBe(0);
    expect(indexBarPick(0.05, KANA)).toBe(0);
    expect(indexBarPick(0.15, KANA)).toBe(1);
    expect(indexBarPick(0.999, KANA)).toBe(9);
  });
  it('막대 밖으로 끌어도 끝 글자에 머문다', () => {
    expect(indexBarPick(-0.3, KANA)).toBe(0);
    expect(indexBarPick(1, KANA)).toBe(9);
    expect(indexBarPick(1.4, KANA)).toBe(9);
  });
  it('항목이 없는 구역은 건너뛰고 가장 가까운 글자로 (같으면 위쪽)', () => {
    expect(indexBarPick(0.15, KANA, ['か'])).toBe(0);
    expect(indexBarPick(0.25, KANA, ['か', 'さ'])).toBe(3);
    expect(indexBarPick(0.35, KANA, ['た'])).toBe(2);
  });
  it('고를 글자가 없으면 -1', () => {
    expect(indexBarPick(0.5, [])).toBe(-1);
    expect(indexBarPick(0.5, ['A'], ['A'])).toBe(-1);
  });
});

describe('IndexBar 그림', () => {
  const out = renderToStaticMarkup(h(IndexBar, { keys: KANA, onSelect: () => {}, current: 'さ', disabledKeys: ['や'] }));
  it('세로 도구 막대 + 글자마다 버튼 (APG Toolbar)', () => {
    expect(out).toContain('role="toolbar"');
    expect(out).toContain('aria-orientation="vertical"');
    expect(out.match(/<button/g)).toHaveLength(10);
  });
  it('기본 이름은 화면 언어 사전에서', () => {
    expect(out).toContain('aria-label="색인"');
    const ja = renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: h(IndexBar, { keys: KANA, onSelect: () => {} }) }));
    expect(ja).toContain('aria-label="索引"');
    expect(renderToStaticMarkup(h(IndexBar, { keys: KANA, onSelect: () => {}, label: '이름 색인' }))).toContain('aria-label="이름 색인"');
  });
  it('지금 구역은 aria-current, 빈 구역은 disabled', () => {
    expect(out).toMatch(/<button[^>]*aria-current="true"[^>]*>さ<\/button>/);
    expect(out).toMatch(/<button[^>]*disabled=""[^>]*>や<\/button>/);
  });
  it('끌 때 화면이 같이 굴러가지 않는다', () => expect(out).toContain('touch-none'));
  it('서버 그림에는 말풍선이 없다', () => expect(out).not.toContain('data-index-bubble'));
});
