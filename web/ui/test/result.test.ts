// Result — 화면 · 구역 결과. EmptyState 를 조합하고, 종류마다 기본 그림 · 제목 · 설명을 준다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { EmptyState } from '../src/feedback/EmptyState.tsx';
import { Result } from '../src/feedback/Result.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const r = (p: Record<string, unknown>) => renderToStaticMarkup(h(Result, p));

describe('Result', () => {
  it('제목은 제목 단계(기본 2)로 읽힌다 — p 안에 h 를 넣지 않는다', () => {
    const html = r({ variant: 'success', title: '가입했어요' });
    expect(html).toContain('role="heading" aria-level="2"');
    expect(html).toContain('가입했어요');
    expect(html).not.toMatch(/<h[1-6]/);
    expect(r({ title: '끝', headingLevel: 1 })).toContain('aria-level="1"');
  });
  it('제목을 안 주면 종류별 기본 제목과 설명', () => {
    expect(r({ variant: 'not-found' })).toContain('페이지를 찾을 수 없어요');
    expect(r({ variant: 'not-found' })).toContain('주소가 바뀌었거나 삭제된 페이지예요.');
    expect(r({ variant: 'forbidden' })).toContain('이 페이지를 볼 수 없어요');
    expect(r({ variant: 'error' })).toContain('잠시 뒤 다시 시도해 주세요.');
    expect(r({ variant: 'empty-done' })).toContain('모두 끝냈어요');
  });
  it('제목을 주면 기본 설명은 붙이지 않는다 (제목과 어긋나지 않게)', () => {
    const html = r({ variant: 'not-found', title: '장면을 찾을 수 없어요' });
    expect(html).toContain('장면을 찾을 수 없어요');
    expect(html).not.toContain('주소가 바뀌었거나');
  });
  it('주요 버튼이 위, 보조 버튼이 아래 (세로 묶음)', () => {
    const html = r({ variant: 'error', primaryAction: { label: '다시 시도' }, secondaryAction: { label: '홈으로', href: '/' } });
    expect(html.indexOf('다시 시도')).toBeLessThan(html.indexOf('홈으로'));
    expect(html).toContain('aria-orientation="vertical"');
    expect(html).toContain('href="/"');
  });
  it('그림 자리(art)를 주면 기본 아이콘 대신 그것', () => {
    const html = r({ variant: 'success', title: '다 풀었어요', art: h('span', { 'data-art': '' }) });
    expect(html).toContain('data-art');
    expect(html).not.toContain('lucide');
  });
  it('EmptyState 와 같은 틀 (같은 폭 · 간격 · 글자)', () => {
    const empty = renderToStaticMarkup(h(EmptyState, { title: 'x' }));
    const cls = /class="([^"]+)"/.exec(empty)![1]!;
    expect(r({ title: 'x' })).toContain(cls);
  });
  it('일본어 화면은 일본어 기본 문구', () => {
    const ja = renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: h(Result, { variant: 'not-found' }) }));
    expect(ja).toContain('ページが見つかりません');
    expect(ja).not.toMatch(/[가-힣]/);
  });
});
