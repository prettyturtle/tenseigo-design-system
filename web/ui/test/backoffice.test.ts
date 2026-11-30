import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { fuzzyMatch } from '../src/backoffice/fuzzy.ts';
import { DataTable, type DataTableColumn } from '../src/backoffice/DataTable.tsx';
import { columnWidths, fitSample, flexMinWidth, pageCount, sortRows, textUnits } from '../src/backoffice/table.ts';
import { niceTicks, resample } from '../src/lib/chart.ts';
import { monthGrid, nextRange } from '../src/lib/dates.ts';
import { diffLines, diffText } from '../src/lib/diff.ts';

describe('fuzzyMatch — 명령 팔레트 검색', () => {
  it('글자가 순서대로 다 있으면 맞고, 위치를 돌려준다', () => {
    expect(fuzzyMatch('scn', 'Scenes')?.indices).toEqual([0, 1, 3]);
  });
  it('순서가 어긋나거나 없는 글자가 있으면 null', () => {
    expect(fuzzyMatch('nsc', 'Scenes')).toBeNull();
    expect(fuzzyMatch('장면x', '장면 목록')).toBeNull();
  });
  it('빈 질의는 모두 맞는다', () => expect(fuzzyMatch('', '아무거나')).toEqual({ score: 0, indices: [] }));
  it('붙어 있거나 낱말 첫 글자에서 맞을수록 점수가 높다', () => {
    const tight = fuzzyMatch('배포', '장면 배포하기')!;
    const loose = fuzzyMatch('배포', '배경 포스터')!;
    expect(tight.score).toBeGreaterThan(loose.score);
  });
});

describe('diffLines — 장면 두 버전 비교', () => {
  const same = (a: string, b: string) => a === b;
  it('같은 줄 · 바뀐 줄 · 더한 줄 · 뺀 줄을 나란히 맞춘다', () => {
    const rows = diffLines(['a', 'b', 'c', 'd'], ['a', 'B', 'c', 'e', 'f'], same);
    expect(rows.map((r) => r.kind)).toEqual(['same', 'changed', 'same', 'changed', 'added']);
    expect(rows[1]).toEqual({ kind: 'changed', before: 'b', after: 'B' });
    expect(rows[4]).toEqual({ kind: 'added', after: 'f' });
  });
  it('뺀 줄', () => {
    expect(diffLines(['a', 'b', 'c'], ['a', 'c'], same)).toEqual([
      { kind: 'same', before: 'a', after: 'a' },
      { kind: 'removed', before: 'b' },
      { kind: 'same', before: 'c', after: 'c' },
    ]);
  });
});

describe('diffText — 바뀐 글자 범위', () => {
  it('앞뒤 공통 부분을 빼고 가운데만 바뀐 것으로 표시한다', () => {
    expect(diffText('今日は暑いね', '今日は寒いね')).toEqual([
      [
        { text: '今日は', changed: false },
        { text: '暑', changed: true },
        { text: 'いね', changed: false },
      ],
      [
        { text: '今日は', changed: false },
        { text: '寒', changed: true },
        { text: 'いね', changed: false },
      ],
    ]);
  });
  it('같으면 통째로 바뀌지 않은 한 조각', () => expect(diffText('同じ', '同じ')).toEqual([[{ text: '同じ', changed: false }], [{ text: '同じ', changed: false }]]));
});

describe('sortRows · pageCount — 표', () => {
  const rows = [
    { id: 'S-3', q: 10, title: '나' },
    { id: 'S-1', q: 2, title: '다' },
    { id: 'S-2', q: 10, title: '가' },
  ];
  const value = (r: (typeof rows)[number], k: string) => r[k as keyof typeof r];
  it('숫자는 크기로, 글자는 한국어 순서로, 같은 값은 원래 순서를 지킨다', () => {
    expect(sortRows(rows, { key: 'q', dir: 'asc' }, value).map((r) => r.id)).toEqual(['S-1', 'S-3', 'S-2']);
    expect(sortRows(rows, { key: 'q', dir: 'desc' }, value).map((r) => r.id)).toEqual(['S-3', 'S-2', 'S-1']);
    expect(sortRows(rows, { key: 'title', dir: 'asc' }, value).map((r) => r.title)).toEqual(['가', '나', '다']);
  });
  it('정렬이 없으면 원래 순서, 원본 배열은 건드리지 않는다', () => {
    const copy = [...rows];
    expect(sortRows(rows, null, value)).toEqual(rows);
    sortRows(rows, { key: 'q', dir: 'asc' }, value);
    expect(rows).toEqual(copy);
  });
  it('쪽 수는 최소 1', () => {
    expect(pageCount(0, 8)).toBe(1);
    expect(pageCount(17, 8)).toBe(3);
  });
});

describe('monthGrid · nextRange — 기간 고르기', () => {
  it('달력은 늘 6주 42칸이고 일요일부터 시작한다 (달이 바뀌어도 높이가 같다)', () => {
    const g = monthGrid(2026, 11);
    expect(g).toHaveLength(42);
    expect(g[0]).toBe('2026-11-01');
    expect(g[41]).toBe('2026-12-12');
    expect(monthGrid(2026, 2)[0]).toBe('2026-02-01');
    expect(monthGrid(2026, 3)[0]).toBe('2026-03-01');
    expect(monthGrid(2026, 4)[0]).toBe('2026-03-29');
  });
  it('첫 누름은 시작, 두 번째는 끝, 시작보다 앞을 누르면 둘을 바꾼다, 세 번째는 새로 시작', () => {
    let r = nextRange({ start: null, end: null }, '2026-11-10');
    expect(r).toEqual({ start: '2026-11-10', end: null });
    r = nextRange(r, '2026-11-03');
    expect(r).toEqual({ start: '2026-11-03', end: '2026-11-10' });
    r = nextRange(r, '2026-11-20');
    expect(r).toEqual({ start: '2026-11-20', end: null });
  });
});

describe('niceTicks · resample — 그래프', () => {
  it('눈금은 0 을 포함한 보기 좋은 간격', () => {
    expect(niceTicks(0, 87, 4)).toEqual([0, 25, 50, 75, 100]);
    expect(niceTicks(0, 12480, 4)).toEqual([0, 5000, 10000, 15000]);
  });
  it('파형 막대 수에 맞춰 최댓값으로 줄인다', () => {
    expect(resample([0.1, 0.9, 0.2, 0.4, 0.3, 0.3], 3)).toEqual([0.9, 0.4, 0.3]);
    expect(resample([0.5], 3)).toEqual([0.5, 0.5, 0.5]);
  });
});

describe('fitSample · columnWidths — 내용에 맞춘 열 폭', () => {
  type Item = { id: string; written: string };
  const words = ['今日', 'かして', '〜てもいいですか', 'おなじ', '部活', '〜てください', 'ab', '失礼します', 'おつかれさまでした', '見学'];
  const rows: Item[] = words.map((w, i) => ({ id: `i${i}`, written: w }));
  const text = (r: Item) => r.written;
  const ids = (xs: Item[]) => xs.map((r) => r.id).sort();

  it('한·중·일 글자는 2, 나머지는 1 로 어림한다', () => {
    expect(textUnits('ab')).toBe(2);
    expect(textUnits('かして')).toBe(6);
    expect(textUnits('← onaji')).toBe(7);
    expect(textUnits('인사·관용')).toBe(9);
  });
  it('후보는 보이는 쪽이 아니라 모든 행에서, 어림 폭이 넓은 순으로 고른다', () => {
    const top = fitSample(rows, text, 2);
    expect(top.map((r) => r.written)).toEqual(['おつかれさまでした', '〜てもいいですか']);
  });
  it('정렬·쪽 순서가 달라도 같은 후보 — 그래서 열 폭이 그대로다', () => {
    const value = (r: Item, k: string) => r[k as keyof Item];
    const sorted = sortRows(rows, { key: 'written', dir: 'desc' }, value);
    expect(ids(fitSample(sorted, text, 4))).toEqual(ids(fitSample(rows, text, 4)));
    expect(ids(fitSample([...rows].reverse(), text, 4))).toEqual(ids(fitSample(rows, text, 4)));
  });
  it('글자가 같은 행은 한 번만 잰다 (종류 같은 열거 값은 값마다 하나)', () => {
    const kinds = ['word', 'word', 'pattern', 'expression', 'word', 'pattern'].map((t, i) => ({ id: `k${i}`, written: t }));
    expect(fitSample(kinds, text).map((r) => r.written).sort()).toEqual(['expression', 'pattern', 'word']);
  });
  it('글자를 알 수 없는 행(빈 글자)은 하나씩 다 잰다', () => {
    const cells = ['', '', 'ab', ''].map((t, i) => ({ id: `b${i}`, written: t }));
    expect(ids(fitSample(cells, text))).toEqual(['b0', 'b1', 'b2', 'b3']);
  });

  const m = { 'h:a': 60, 'c:a': 140, 'h:b': 96, 'c:b': 300, 'h:c': 40, 'h:d': 90, 'c:d': 30 };
  it('고정 폭은 그대로, 다만 머리 글자보다 좁지 않다', () => {
    expect(columnWidths([{ key: 'a', width: 104 }], m)).toEqual([104]);
    expect(columnWidths([{ key: 'b', width: 72 }], m)).toEqual([96]);
  });
  it('fit 은 가장 넓은 칸에 맞추고 maxWidth 로 자르되 머리보다 좁지 않다', () => {
    expect(columnWidths([{ key: 'a', fit: true }], m)).toEqual([140]);
    expect(columnWidths([{ key: 'b', fit: true, maxWidth: 200 }], m)).toEqual([200]);
    expect(columnWidths([{ key: 'd', fit: true, maxWidth: 60 }], m)).toEqual([90]);
    expect(columnWidths([{ key: 'a', fit: true, width: 160 }], m)).toEqual([160]);
  });
  it('fit + grow 는 폭 없는 열처럼 남은 자리를 나누되, 가장 넓은 칸보다 좁아지지 않게 표 최소 폭을 잡는다', () => {
    const cols = [{ key: 'a', fit: true, grow: true }, { key: 'c' }, { key: 'd', width: 100 }];
    expect(columnWidths(cols, m)).toEqual([undefined, undefined, 100]);
    // 폭 없는 열은 똑같이 나누므로 가장 큰 최소 폭(140) × 2
    expect(flexMinWidth(cols, m)).toBe(280);
    expect(flexMinWidth([{ key: 'b', fit: true, grow: true, maxWidth: 200 }], m)).toBe(200);
    expect(flexMinWidth([{ key: 'c' }, { key: 'a', width: 10 }], m)).toBe(40);
    expect(flexMinWidth([{ key: 'a', width: 10 }], m)).toBe(0);
  });
  it('폭이 없는 열은 남은 자리 — 재기 전에는 fit 도 width 를 쓴다', () => {
    expect(columnWidths([{ key: 'c' }], m)).toEqual([undefined]);
    expect(columnWidths([{ key: 'a', fit: true, width: 100 }, { key: 'b', fit: true }], null)).toEqual([100, undefined]);
  });
});

describe('columnWidths · flexMinWidth — 단추가 든 열은 단추보다 좁아지지 않는다', () => {
  // b:<key> = 잘리면 안 되는 단추·링크가 든 칸 가운데 가장 넓은 칸(여백 포함)
  const m = { 'h:act': 24, 'b:act': 260, 'h:st': 40, 'b:st': 120, 'h:g': 30, 'c:g': 90, 'b:g': 150 };
  it('폭 없는 단추 열은 표 최소 폭에 단추 폭을 넣는다', () => {
    expect(columnWidths([{ key: 'act' }], m)).toEqual([undefined]);
    expect(flexMinWidth([{ key: 'act' }, { key: 'x', width: 100 }], m)).toBe(260);
  });
  it('고정 폭이 단추보다 좁으면 단추 폭까지 넓힌다', () => {
    expect(columnWidths([{ key: 'st', width: 100 }], m)).toEqual([120]);
    expect(columnWidths([{ key: 'st', width: 140 }], m)).toEqual([140]);
  });
  it('fit 은 maxWidth 가 있어도 단추는 자르지 않는다', () => {
    expect(columnWidths([{ key: 'g', fit: true, maxWidth: 100 }], m)).toEqual([150]);
    expect(flexMinWidth([{ key: 'g', fit: true, grow: true }], m)).toBe(150);
  });
});

describe('DataTable — 정렬·쪽 이동이 열 폭을 바꾸지 않는다', () => {
  type Row = { id: string; written: string; n: number };
  const rows: Row[] = Array.from({ length: 30 }, (_, i) => ({ id: `r${i}`, written: 'あ'.repeat((i * 7) % 13 + 1), n: i }));
  const columns: DataTableColumn<Row>[] = [
    { key: 'written', header: '표기', fit: true, width: 80, sortable: true },
    { key: 'id', header: '번호', width: 72, sortable: true },
    { key: 'n', header: '쓰인 대사', align: 'end', sortable: true },
  ];
  const colgroup = (props: Record<string, unknown>) => {
    const html = renderToStaticMarkup(createElement(DataTable<Row>, { label: '표', columns, rows, rowId: (r) => r.id, pageSize: 8, ...props }));
    return /<colgroup>.*?<\/colgroup>/.exec(html)?.[0];
  };
  it('정렬과 쪽이 달라도 colgroup 이 같다', () => {
    const base = colgroup({});
    expect(base).toContain('width:80px');
    expect(colgroup({ defaultSort: { key: 'written', dir: 'desc' } })).toBe(base);
    expect(colgroup({ defaultSort: { key: 'n', dir: 'asc' }, defaultPage: 3 })).toBe(base);
  });
});

describe('DataTable — 서버에서 나눈 쪽(total)', () => {
  type Row = { id: string; n: number };
  const columns: DataTableColumn<Row>[] = [
    { key: 'id', header: '번호', width: 72 },
    { key: 'n', header: '쓰인 대사', align: 'end', sortable: true },
  ];
  // 서버가 2쪽(21–40번째)만 보냈다 — 일부러 거꾸로 정렬된 채
  const pageRows: Row[] = Array.from({ length: 20 }, (_, i) => ({ id: `r${40 - i}`, n: 40 - i }));
  const html = (props: Record<string, unknown>) => renderToStaticMarkup(createElement(DataTable<Row>, { label: '표', columns, rows: pageRows, rowId: (r) => r.id, pageSize: 20, total: 45, page: 2, ...props }));
  it('받은 행을 자르지 않고 그대로 그리며, 쪽 수와 범위는 전체 수로 센다', () => {
    const h = html({});
    expect(h).toContain('21–40 / 45개');
    expect(h).toMatch(/>2 <span[^>]*>\/ 3</);
    expect((h.match(/data-row/g) ?? []).length).toBe(20);
  });
  it('정렬은 서버 몫이라 받은 순서를 바꾸지 않는다', () => {
    const h = html({ sort: { key: 'n', dir: 'asc' } });
    expect(h.indexOf('r40')).toBeLessThan(h.indexOf('r21'));
  });
});

describe('DataTable — height 를 정한 표의 첫 화면(서버 그림)', () => {
  type Row = { id: string };
  const columns: DataTableColumn<Row>[] = [{ key: 'id', header: '번호' }];
  const html = (props: Record<string, unknown>) => renderToStaticMarkup(createElement(DataTable<Row>, { label: '표', columns, rowId: (r) => r.id, rows: [], empty: '비었어요', ...props }));
  const rowsOf = (h: string) => (h.match(/<tr[ >]/g) ?? []).length;
  it("height='auto' 는 행만큼만 그리고(빈 줄을 채우지 않음) 기본 최대 높이 안에서 세로로 스크롤한다", () => {
    const h = html({ height: 'auto', rows: [{ id: 'a' }, { id: 'b' }] });
    expect(h).toContain('data-scroll-region="y"');
    expect(h).toContain('max-height:min(70vh, 516px)');
    expect(rowsOf(h)).toBe(3); // 머리 + 두 행
    expect(h).not.toContain('aria-hidden="true"><td');
  });
  it("height='auto' · maxHeight='none' 는 최대 높이 없이 다 펼친다", () => {
    expect(html({ height: 'auto', maxHeight: 'none', rows: [{ id: 'a' }] })).not.toContain('max-height');
  });
  it("행이 없으면 빈 안내를 표 안의 한 줄로 그린다(height='auto' 는 안내가 다 보이는 높이)", () => {
    const h = html({ height: 'auto' });
    expect(h).toMatch(/<td colSpan="1" class="h-32 [^"]*">비었어요<\/td>/);
  });
  it('숫자 높이가 낮은 빈 표는 빈 안내 줄이 표 높이(머리 36px 를 뺀 만큼)를 넘지 않는다', () => {
    const h = html({ height: 140 });
    expect(h).toContain('style="height:140px"');
    expect(h).toMatch(/<td colSpan="1" class="[^"]*" style="height:104px">비었어요<\/td>/);
    // 넉넉한 높이에서는 지금과 같은 128px(h-32)
    expect(html({ height: 280 })).toMatch(/<td colSpan="1" class="h-32 [^"]*">비었어요<\/td>/);
  });
});
