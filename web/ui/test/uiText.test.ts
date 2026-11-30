// 공유 부품의 기본 문구가 화면 언어를 따르는지 — 넘긴 문구는 그대로 이긴다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CommandPalette, isPaletteHotkey } from '../src/backoffice/CommandPalette.tsx';
import { StatusBadge } from '../src/backoffice/StatusBadge.tsx';
import { Select } from '../src/inputs/Select.tsx';
import { Pagination } from '../src/navigation/Pagination.tsx';
import { Sidebar } from '../src/navigation/Sidebar.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const ja = (el: ReturnType<typeof h>) => renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: el }));

describe('shared default texts follow the UI language', () => {
  it('Korean stays the default', () => {
    const html = renderToStaticMarkup(h(Pagination, { page: 2, pageCount: 3 }));
    expect(html).toContain('aria-label="이전 페이지"');
    expect(html).toContain('aria-label="페이지 이동"');
  });
  it('Japanese inside UiTextProvider ja, but a given label still wins', () => {
    const html = ja(h(Pagination, { page: 2, pageCount: 3 }));
    expect(html).toContain('aria-label="前のページ"');
    expect(html).toContain('aria-label="ページ移動"');
    expect(ja(h(Pagination, { page: 2, pageCount: 3, label: '표 페이지' }))).toContain('aria-label="표 페이지"');
    expect(ja(h(Select, { label: 'シーン', options: [{ value: 'a', label: 'A' }] }))).toContain('選択してください');
    expect(ja(h(Sidebar, { sections: [{ id: 's', items: [{ id: 'r', label: 'レビュー' }] }] }))).toContain('aria-label="メニュー"');
  });
  it('CommandPalette defaults follow the UI language; busy shows loading instead of no match', () => {
    const props = { open: true, onOpenChange: () => {}, commands: [], hotkey: false };
    const ko = renderToStaticMarkup(h(CommandPalette, props));
    expect(ko).toContain('aria-label="빠른 실행"');
    expect(ko).toContain('placeholder="명령이나 화면 이름을 입력하세요"');
    expect(ko).toContain('0개');
    const jp = ja(h(CommandPalette, props));
    expect(jp).toContain('aria-label="クイック実行"');
    expect(jp).toContain('placeholder="コマンドや画面名を入力"');
    expect(jp).toContain('0件');
    expect(jp).not.toMatch(/[가-힣]/);
    expect(ja(h(CommandPalette, { ...props, busy: true }))).toContain('読み込み中');
    expect(ja(h(CommandPalette, { ...props, label: '찾기', placeholder: '장면' }))).toContain('aria-label="찾기"');
  });
  it('CommandPalette hotkey is ⌘K on a Mac (Ctrl+K stays the input shortcut) and Ctrl+K elsewhere, never while composing', () => {
    const key = (o: Partial<{ key: string; metaKey: boolean; ctrlKey: boolean; altKey: boolean; isComposing: boolean }>) => ({ key: 'k', metaKey: false, ctrlKey: false, altKey: false, isComposing: false, ...o });
    expect(isPaletteHotkey(key({ metaKey: true }), true)).toBe(true);
    expect(isPaletteHotkey(key({ ctrlKey: true }), true)).toBe(false);
    expect(isPaletteHotkey(key({ ctrlKey: true }), false)).toBe(true);
    expect(isPaletteHotkey(key({ metaKey: true }), false)).toBe(false);
    expect(isPaletteHotkey(key({ key: 'K', metaKey: true }), true)).toBe(true);
    expect(isPaletteHotkey(key({ metaKey: true, isComposing: true }), true)).toBe(false);
    expect(isPaletteHotkey(key({ metaKey: true, altKey: true }), true)).toBe(false);
  });
  it('status names take a locale prop (server-safe)', () => {
    expect(renderToStaticMarkup(h(StatusBadge, { status: 'native_review' }))).toContain('원어민 검수');
    expect(renderToStaticMarkup(h(StatusBadge, { status: 'native_review', locale: 'ja' }))).toContain('ネイティブレビュー');
  });

  it('StatusBadge has the operations states with their own names, reusing the existing tones (existing states unchanged)', () => {
    const html = (status: string) => renderToStaticMarkup(h(StatusBadge, { status: status as never }));
    const names: [string, string][] = [
      ['inquiry_open', '답변 대기'],
      ['inquiry_answered', '답변 완료'],
      ['inquiry_closed', '종료'],
      ['report_open', '접수'],
      ['report_fixed', '수정 완료'],
      ['report_wontfix', '반려'],
      ['sub_active', '이용 중'],
      ['sub_canceling', '해지 예약'],
      ['sub_failed', '결제 실패'],
      ['sub_paused', '일시 정지'],
      ['sub_ended', '종료'],
      ['refund_approved', '승인 완료'],
      ['refund_processed', '환불 완료'],
    ];
    for (const [status, name] of names) expect(html(status), status).toContain(`>${name}</span>`);
    const tone = (status: string) => html(status).match(/class="([^"]+)"/)![1]!.split(' ').filter((c) => /^(bg-|text-|shadow-|line-through)/.test(c) && c !== 'text-caption').join(' ');
    // 새 색을 만들지 않는다 — 기존 상태와 같은 칠
    expect(tone('inquiry_open')).toBe(tone('review'));
    expect(tone('report_fixed')).toBe(tone('published'));
    expect(tone('sub_failed')).toBe(tone('failed'));
    expect(tone('sub_ended')).toBe(tone('off'));
    // 일시 정지는 쉬는 중 — 초안과 같은 옅은 회색(끝난 구독의 비활성과 구별)
    expect(tone('sub_paused')).toBe(tone('draft'));
    expect(tone('refund_approved')).toBe(tone('ready'));
    // 기존 상태는 그대로
    expect(html('draft')).toBe('<span data-status="draft" class="inline-flex h-5.5 shrink-0 items-center gap-1.5 rounded-sm px-2 text-caption font-semibold whitespace-nowrap w-19.5 bg-surface-2 text-text-muted"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-current"></span><span class="min-w-0 truncate flex-1">초안</span></span>');
  });
});
