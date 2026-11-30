// CopyButton — 클립보드 API 가 막히면 예전 방식(execCommand)으로, 그래도 안 되면 실패를 알린다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CopyButton, copyText } from '../src/actions/CopyButton.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

/** execCommand 대체 경로가 쓰는 만큼만 흉내 낸 document */
function fakeDocument(execResult: boolean | 'throw') {
  const area = { value: '', style: {} as Record<string, string>, setAttribute: vi.fn(), select: vi.fn(), remove: vi.fn() };
  const doc = {
    body: { append: vi.fn() },
    activeElement: null,
    createElement: vi.fn(() => area),
    execCommand: vi.fn(() => {
      if (execResult === 'throw') throw new Error('blocked');
      return execResult;
    }),
  };
  return { doc, area };
}

afterEach(() => vi.unstubAllGlobals());

describe('copyText', () => {
  it('클립보드 API 가 되면 그것으로 복사한다', async () => {
    const writeText = vi.fn(async () => {});
    const { doc } = fakeDocument(true);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    vi.stubGlobal('document', doc);
    expect(await copyText('こんにちは')).toBe(true);
    expect(writeText).toHaveBeenCalledWith('こんにちは');
    expect(doc.execCommand).not.toHaveBeenCalled();
  });
  it('클립보드 API 가 거절하면 execCommand 로 다시 시도한다', async () => {
    const { doc, area } = fakeDocument(true);
    vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn(async () => Promise.reject(new Error('denied'))) } });
    vi.stubGlobal('document', doc);
    expect(await copyText('abc')).toBe(true);
    expect(doc.execCommand).toHaveBeenCalledWith('copy');
    expect(area.value).toBe('abc');
    expect(area.remove).toHaveBeenCalled();
  });
  it('클립보드 API 가 없어도 execCommand 로 복사한다', async () => {
    const { doc } = fakeDocument(true);
    vi.stubGlobal('navigator', {});
    vi.stubGlobal('document', doc);
    expect(await copyText('abc')).toBe(true);
  });
  it('둘 다 안 되면 false', async () => {
    const { doc, area } = fakeDocument('throw');
    vi.stubGlobal('navigator', {});
    vi.stubGlobal('document', doc);
    expect(await copyText('abc')).toBe(false);
    expect(area.remove).toHaveBeenCalled();
    vi.stubGlobal('document', fakeDocument(false).doc);
    expect(await copyText('abc')).toBe(false);
  });
});

describe('CopyButton 서버 그림', () => {
  it('아이콘 버튼 이름은 화면 언어를 따르고, 넘긴 이름이 이긴다', () => {
    expect(renderToStaticMarkup(h(CopyButton, { text: 'x' }))).toContain('aria-label="복사"');
    expect(renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: h(CopyButton, { text: 'x' }) }))).toContain('aria-label="コピー"');
    expect(renderToStaticMarkup(h(CopyButton, { text: 'x', label: '장면 ID 복사' }))).toContain('aria-label="장면 ID 복사"');
  });
  it('알림은 공용 알림 영역(announce)으로 보낸다 — 부품 안에 따로 알림 칸을 그리지 않는다', () => {
    const html = renderToStaticMarkup(h(CopyButton, { text: 'x', appearance: 'button' }));
    expect(html).not.toContain('aria-live');
    expect(html).toContain('복사');
  });
});
