// DataTable 좁은 화면 카드 — 열 역할 계산과 layout 별 서버 그림
import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DataTable, type DataTableColumn } from '../src/backoffice/DataTable.tsx';
import { cardRoles, tableParts } from '../src/backoffice/table.ts';

describe('cardRoles — 카드에서 열이 맡는 자리', () => {
  it('기본: 첫 열은 제목, 머리가 빈 열은 동작, 나머지는 이름표 줄', () => {
    expect(cardRoles([{ header: '장면' }, { header: '상태' }, { header: 'ID' }, { header: '' }])).toEqual(['title', 'field', 'field', 'actions']);
  });
  it('card 를 준 열은 그대로 따른다', () => {
    expect(cardRoles([{ header: 'ID', card: 'field' }, { header: '장면' }, { header: '메모', card: 'hidden' }, { header: '', card: 'field' }])).toEqual(['field', 'title', 'hidden', 'field']);
  });
  it('다른 열에 title 을 주면 첫 열은 제목이 아니다', () => {
    expect(cardRoles([{ header: 'ID' }, { header: '장면', card: 'title' }, { header: '' }])).toEqual(['field', 'title', 'actions']);
  });
  it('빈 목록', () => {
    expect(cardRoles([])).toEqual([]);
  });
});

type Row = { id: string; name: string; n: number; memo: string };
const rows: Row[] = Array.from({ length: 12 }, (_, i) => ({ id: `r${i}`, name: `장면 ${i}`, n: i * 3, memo: `메모 ${i}` }));
const columns: DataTableColumn<Row>[] = [
  { key: 'id', header: 'ID', width: 60, card: 'field' },
  { key: 'name', header: '이름', sortable: true, card: 'title' },
  { key: 'n', header: '대사 수', align: 'end', width: 96, sortable: true },
  { key: 'memo', header: '메모', card: 'hidden' },
  { key: 'act', header: '', cell: (r) => h('button', { type: 'button' }, `${r.name} 편집`) },
];
const html = (props: Record<string, unknown>) => renderToStaticMarkup(h(DataTable<Row>, { label: '장면', columns, rows, rowId: (r: Row) => r.id, pageSize: 4, ...props }) as ReactNode as never);
const cards = (s: string) => s.match(/<li[^>]*data-card/g) ?? [];

describe('DataTable layout="cards"', () => {
  const s = html({ layout: 'cards', selectable: true, selected: ['r1'], activeRowId: 'r2', onRowActivate: () => {} });
  it('표 없이 지금 쪽의 행을 카드로 그린다', () => {
    expect(s).not.toContain('<table');
    expect(s).toMatch(/<ul[^>]*aria-label="장면"/);
    expect(cards(s)).toHaveLength(4);
  });
  it('제목 · 이름표 줄 · 동작 — 숨긴 역할은 빠진다', () => {
    expect(s).toContain('<dt class="text-caption text-text-subtle">ID</dt>');
    expect(s).toContain('<dt class="text-caption text-text-subtle">대사 수</dt>');
    expect(s).not.toContain('>이름</dt>');
    expect(s).not.toContain('메모 0');
    expect(s).toContain('장면 0 편집');
    // 제목이 이름표 줄보다 먼저
    expect(s.indexOf('장면 0')).toBeLessThan(s.indexOf('>ID</dt>'));
  });
  it('선택 체크박스는 표와 같은 이름, 고른 카드 · 편집 중 카드는 accent-soft 바탕', () => {
    expect(s).toContain('aria-label="r0 선택"');
    const li = (id: string) => s.match(new RegExp(`<li[^>]*data-card="${id}"[^>]*>`))?.[0] ?? '';
    expect(li('r1')).toContain('bg-accent-soft');
    expect(li('r2')).toContain('bg-accent-soft');
    expect(li('r0')).not.toContain('bg-accent-soft');
    expect(s).not.toContain('inset_2px_0_0');
  });
  it('열 수 있는 카드는 하나만 Tab 순서에 있다', () => {
    expect(s.match(/data-card="[^"]*"[^>]*tabindex="0"|tabindex="0"[^>]*data-card/g)).toHaveLength(1);
  });
  it('숨긴 열(hiddenColumns)은 카드에서도 숨긴다', () => {
    expect(html({ layout: 'cards', hiddenColumns: ['n'] })).not.toContain('대사 수');
  });
  it('불러오는 중은 자리 표시 카드, 빈 목록은 빈 안내', () => {
    const loading = html({ layout: 'cards', loading: true });
    expect(cards(loading)).toHaveLength(0);
    expect(loading.match(/<li aria-hidden="true"/g)).toHaveLength(3);
    expect(html({ layout: 'cards', rows: [], empty: '비었어요' })).toContain('비었어요');
  });
  it('쪽 넘기기는 그대로 있다', () => {
    expect(s).toContain('<nav aria-label=');
    expect(s).toContain('1 <span class="text-text-subtle">/ 3');
  });
});

describe('DataTable layout="auto"(기본) · "table"', () => {
  it('auto 는 표와 카드를 둘 다 그리고 CSS 로 하나만 보인다', () => {
    const s = html({});
    expect(s).toContain('<table');
    expect(cards(s)).toHaveLength(4);
    expect(s).toMatch(/class="[^"]*sm:hidden[^"]*"/);
  });
  it('table 은 카드를 그리지 않는다', () => {
    expect(cards(html({ layout: 'table' }))).toHaveLength(0);
  });
  it('virtualize 표는 auto 여도 카드를 그리지 않는다', () => {
    const s = html({ height: 240, virtualize: true });
    expect(s).toContain('<table');
    expect(cards(s)).toHaveLength(0);
  });
  it('auto 의 표 부분은 table 과 글자 하나 다르지 않다', () => {
    // 카드 칸은 높이를 정하면 style · data-scroll-region 이 붙는다
    const strip = (s: string) => s.replace(/<div class="[^"]*sm:hidden[^"]*"[^>]*>[\s\S]*?<\/ul><\/div>/, '');
    expect(strip(html({ selectable: true }))).toBe(html({ selectable: true, layout: 'table' }));
    const auto = html({ selectable: true, height: 'auto' });
    expect(auto).toMatch(/<div class="[^"]*sm:hidden[^"]*" data-scroll-region="y" style="max-height/);
    expect(strip(auto)).toBe(html({ selectable: true, height: 'auto', layout: 'table' }));
  });
});

describe('tableParts — 무엇을 그리나', () => {
  it('auto: 화면 폭을 모르는 첫 그림(서버 · 하이드레이션)은 둘 다, 마운트 뒤에는 보이는 쪽만', () => {
    expect(tableParts('auto', false, null)).toEqual({ cards: true, table: true });
    expect(tableParts('auto', false, true)).toEqual({ cards: true, table: false });
    expect(tableParts('auto', false, false)).toEqual({ cards: false, table: true });
  });
  it('cards 는 늘 카드, table 은 늘 표', () => {
    for (const phone of [null, true, false]) {
      expect(tableParts('cards', false, phone)).toEqual({ cards: true, table: false });
      expect(tableParts('table', false, phone)).toEqual({ cards: false, table: true });
    }
  });
  it('virtualize(숫자 height) 표는 cards 여도 표', () => {
    for (const layout of ['auto', 'cards', 'table'] as const) expect(tableParts(layout, true, true)).toEqual({ cards: false, table: true });
  });
});

describe('DataTable layout="cards" + virtualize', () => {
  afterEach(() => vi.restoreAllMocks());
  it('숫자 height 와 virtualize 면 카드 대신 표로 두고, 개발 중에는 한 번만 알린다', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const s = html({ layout: 'cards', height: 240, virtualize: true });
    html({ layout: 'cards', height: 240, virtualize: true });
    expect(s).toContain('<table');
    expect(cards(s)).toHaveLength(0);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0]?.[0])).toContain('virtualize');
  });
});

describe('DataTable 카드 — 전체 선택 · 편집 중', () => {
  const s = html({ layout: 'cards', selectable: true, selected: ['r1'], activeRowId: 'r2', onRowActivate: () => {} });
  const li = (id: string) => s.match(new RegExp(`<li[^>]*data-card="${id}"[^>]*>`))?.[0] ?? '';
  it('고를 수 있으면 카드 위에 표와 같은 문구의 「이 쪽 전체 선택」 줄', () => {
    expect(s).toMatch(/<label[^>]*><input type="checkbox"[^>]*>이 페이지 전체 선택<\/label>[\s\S]*<ul/);
    expect(html({ layout: 'cards' })).not.toContain('이 페이지 전체 선택');
  });
  it('편집 중 카드는 aria-current 와 강조 글자 제목 — 고른 카드와 구분된다(왼쪽 막대 없음)', () => {
    expect(li('r2')).toContain('aria-current="true"');
    expect(li('r1')).not.toContain('aria-current');
    expect(s).toMatch(/<div id="[^"]+" class="min-w-0 text-accent-strong"><span[^>]*>장면 2<\/span>/);
    expect(s).not.toMatch(/text-accent-strong"><span[^>]*>장면 1</);
    expect(s).not.toContain('inset_2px_0_0');
  });
  it('포커스 가는 카드는 제목 칸 이름으로 읽힌다(aria-labelledby)', () => {
    const ref = li('r0').match(/aria-labelledby="([^"]+)"/)?.[1];
    expect(ref).toBeTruthy();
    expect(s).toMatch(new RegExp(`<div id="${ref!.replace(/[^\w-]/g, (c) => `\\${c}`)}"[^>]*><span[^>]*>장면 0</span>`));
  });
});
