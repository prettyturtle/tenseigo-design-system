// LoadMore — 긴 목록 끝. 보이면 다음 묶음을 부르되 불러오는 동안 두 번 부르지 않고, 상태마다 할 일을 보여 준다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { addedCount, LoadMore, shouldLoadMore } from '../src/data-display/LoadMore.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

describe('shouldLoadMore — 중복 호출 막기', () => {
  const base = { status: 'idle' as const, visible: true, requested: false, mode: 'auto' as const };
  it('auto · 기다림 · 보임 · 아직 안 부름 → 부른다', () => expect(shouldLoadMore(base)).toBe(true));
  it('이미 불렀으면(부모가 아직 loading 으로 안 바꿨어도) 다시 부르지 않는다', () => expect(shouldLoadMore({ ...base, requested: true })).toBe(false));
  it('불러오는 중 · 실패 · 끝에서는 부르지 않는다 (실패는 「다시 시도」로만)', () => {
    for (const status of ['loading', 'error', 'end'] as const) expect(shouldLoadMore({ ...base, status })).toBe(false);
  });
  it('안 보이면 부르지 않는다', () => expect(shouldLoadMore({ ...base, visible: false })).toBe(false));
  it('manual 은 스크롤로 부르지 않는다 (버튼만)', () => expect(shouldLoadMore({ ...base, mode: 'manual' })).toBe(false));
});

describe('addedCount — 새로 들어온 개수', () => {
  it('늘어난 만큼', () => expect(addedCount(20, 35)).toBe(15));
  it('처음 · 줄어듦 · 같음은 0 (읽어 주지 않음)', () => {
    expect(addedCount(undefined, 20)).toBe(0);
    expect(addedCount(20, 10)).toBe(0);
    expect(addedCount(20, 20)).toBe(0);
  });
});

describe('LoadMore 서버 그림', () => {
  const r = (p: Record<string, unknown>) => renderToStaticMarkup(h(LoadMore, { onLoadMore: () => {}, status: 'idle', ...p }));
  it('auto 기다림 — 보이지 않는 감시 줄만, 버튼 없음', () => {
    const html = r({});
    expect(html).toContain('data-load-more-sentinel');
    expect(html).not.toContain('<button');
  });
  it('불러오는 중 — 「불러오는 중」을 조용히 읽어 주는 칸 안에', () => {
    const html = r({ status: 'loading' });
    expect(html).toMatch(/role="status"[^>]*>.*불러오는 중/);
  });
  it('실패 — 무엇이 안 됐는지 + 「다시 시도」 버튼', () => {
    const html = r({ status: 'error' });
    expect(html).toContain('목록을 더 불러오지 못했어요. 다시 시도해 주세요.');
    expect(html).toMatch(/<button[^>]*>.*다시 시도/);
  });
  it('끝 — 「모두 봤어요」, 감시 줄·버튼 없음', () => {
    const html = r({ status: 'end' });
    expect(html).toContain('모두 봤어요');
    expect(html).not.toContain('data-load-more-sentinel');
    expect(html).not.toContain('<button');
  });
  it('manual — 「더 보기」 버튼, 불러오는 중에는 같은 버튼이 로딩 (너비 유지)', () => {
    expect(r({ mode: 'manual' })).toMatch(/<button[^>]*>.*더 보기/);
    const loading = r({ mode: 'manual', status: 'loading' });
    expect(loading).toMatch(/<button[^>]*disabled[^>]*>.*더 보기/);
    expect(loading).not.toContain('data-load-more-sentinel');
  });
  it('넘긴 문구가 이기고, 일본어 화면은 일본어', () => {
    expect(r({ status: 'end', endLabel: '오늘 장면은 여기까지예요' })).toContain('오늘 장면은 여기까지예요');
    const ja = renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: h(LoadMore, { onLoadMore: () => {}, status: 'error' }) }));
    expect(ja).toContain('再試行');
    expect(ja).not.toMatch(/[가-힣]/);
  });
});
