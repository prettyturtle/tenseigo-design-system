// Wave 4 v-grid — EditableGrid(칸 옮기기 · TSV 붙여넣기 · 값 검사) · QueryBuilder(나무 다루기 · 요약 문장) · 서버 그림
import { createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  applyGridPatches,
  EditableGrid,
  gridKey,
  gridRange,
  parseGridCell,
  parseGridDate,
  parseTsv,
  planGridPaste,
  toTsv,
  type EditableGridColumn,
  type GridCursor,
  type GridValue,
} from '../src/backoffice/EditableGrid.tsx';
import {
  addQueryGroup,
  addQueryRule,
  emptyQuery,
  isQueryRuleComplete,
  nextQueryId,
  QueryBuilder,
  queryDepth,
  queryNumberText,
  queryNumberInvalid,
  parseQueryNumber,
  removeQueryNode,
  setQueryCombinator,
  summarizeQuery,
  updateQueryRule,
  type QueryField,
  type QueryGroup,
} from '../src/backoffice/QueryBuilder.tsx';
import { UI_TEXT } from '../src/lib/uiText.ts';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const ko = UI_TEXT.ko;
const ja = UI_TEXT.ja;
const at = (row: number, col: number): GridCursor => ({ row, col, endRow: row, endCol: col });
const size = { rows: 20, cols: 4, page: 5 };

describe('gridKey — 칸 옮기기', () => {
  it('화살표 한 칸, 끝에서는 머문다', () => {
    expect(gridKey(at(0, 0), 'ArrowDown', {}, size)).toEqual(at(1, 0));
    expect(gridKey(at(0, 0), 'ArrowRight', {}, size)).toEqual(at(0, 1));
    expect(gridKey(at(0, 0), 'ArrowUp', {}, size)).toEqual(at(0, 0));
    expect(gridKey(at(0, 3), 'ArrowRight', {}, size)).toEqual(at(0, 3));
  });
  it('Home · End 는 행의 처음 · 끝, Ctrl+Home · End 는 표의 처음 · 끝', () => {
    expect(gridKey(at(4, 2), 'Home', {}, size)).toEqual(at(4, 0));
    expect(gridKey(at(4, 1), 'End', {}, size)).toEqual(at(4, 3));
    expect(gridKey(at(4, 2), 'Home', { ctrl: true }, size)).toEqual(at(0, 0));
    expect(gridKey(at(4, 2), 'End', { ctrl: true }, size)).toEqual(at(19, 3));
  });
  it('PageUp · PageDown 은 page 행, 넘치면 끝 행', () => {
    expect(gridKey(at(2, 1), 'PageDown', {}, size)).toEqual(at(7, 1));
    expect(gridKey(at(18, 1), 'PageDown', {}, size)).toEqual(at(19, 1));
    expect(gridKey(at(3, 1), 'PageUp', {}, size)).toEqual(at(0, 1));
  });
  it('Ctrl+화살표는 그 방향 끝', () => {
    expect(gridKey(at(5, 2), 'ArrowDown', { ctrl: true }, size)).toEqual(at(19, 2));
    expect(gridKey(at(5, 2), 'ArrowLeft', { ctrl: true }, size)).toEqual(at(5, 0));
  });
  it('Shift 는 지금 칸을 두고 끝 칸만 옮겨 선택을 넓힌다', () => {
    const a = gridKey(at(2, 1), 'ArrowDown', { shift: true }, size)!;
    expect(a).toEqual({ row: 2, col: 1, endRow: 3, endCol: 1 });
    const b = gridKey(a, 'ArrowRight', { shift: true }, size)!;
    expect(gridRange(b)).toEqual({ top: 2, bottom: 3, left: 1, right: 2 });
    // Shift 없이 옮기면 선택이 한 칸으로 돌아온다
    expect(gridKey(b, 'ArrowUp', {}, size)).toEqual(at(1, 1));
  });
  it('받지 않는 키 · 빈 표는 null', () => {
    expect(gridKey(at(0, 0), 'a', {}, size)).toBeNull();
    expect(gridKey(at(0, 0), 'Tab', {}, size)).toBeNull();
    expect(gridKey(at(0, 0), 'ArrowDown', {}, { rows: 0, cols: 3 })).toBeNull();
  });
});

describe('parseTsv · toTsv — 엑셀 · 구글 시트 글', () => {
  it('탭은 칸, 줄바꿈은 행, 끝 줄바꿈 하나는 빈 행이 아니다', () => {
    expect(parseTsv('a\tb\nc\td\n')).toEqual([
      ['a', 'b'],
      ['c', 'd'],
    ]);
    expect(parseTsv('a\tb\r\nc\td')).toEqual([
      ['a', 'b'],
      ['c', 'd'],
    ]);
    expect(parseTsv('x')).toEqual([['x']]);
    expect(parseTsv('')).toEqual([]);
  });
  it('빈 칸을 지킨다', () => {
    expect(parseTsv('a\t\tc')).toEqual([['a', '', 'c']]);
    expect(parseTsv('a\t')).toEqual([['a', '']]);
    expect(parseTsv('\nb')).toEqual([[''], ['b']]);
  });
  it('따옴표 칸 안의 탭 · 줄바꿈 · 따옴표', () => {
    expect(parseTsv('"줄\n바꿈"\t"탭\t안"\t"말 ""인용"""')).toEqual([['줄\n바꿈', '탭\t안', '말 "인용"']]);
    // 칸 가운데의 따옴표는 그대로
    expect(parseTsv('12" 화면\tb')).toEqual([['12" 화면', 'b']]);
  });
  it('toTsv 는 parseTsv 로 되돌아온다', () => {
    const cells = [
      ['a', '탭\t안', '줄\n바꿈'],
      ['"인용"', '', '끝'],
    ];
    expect(toTsv(cells)).toBe('a\t"탭\t안"\t"줄\n바꿈"\n"""인용"""\t\t끝');
    expect(parseTsv(toTsv(cells))).toEqual(cells);
  });
  it('toTsv — 수식으로 읽힐 칸(= + - @ 탭 · CR 로 시작)은 앞에 \' 를 붙인다, 수는 그대로', () => {
    expect(toTsv([['=HYPERLINK("x")', '+cmd', '-x', '@SUM(A1)', '\tA', '\rB']])).toBe('"\'=HYPERLINK(""x"")"\t\'+cmd\t\'-x\t\'@SUM(A1)\t"\'\tA"\t"\'\rB"');
    expect(toTsv([['-5', '+1', '-1e3', '-1,234', '보통 글']])).toBe('-5\t+1\t-1e3\t-1,234\t보통 글');
  });
});

interface Row {
  id: string;
  title: string;
  lines: number | null;
  term: string;
  updated: string;
}
const TERM = [
  { value: 't1', label: '1학기' },
  { value: 't2', label: '2학기' },
];
const columns: EditableGridColumn<Row>[] = [
  { key: 'id', header: 'ID', readOnly: true },
  { key: 'title', header: '제목', validate: (v) => (v === '' ? '제목을 입력해 주세요.' : undefined) },
  { key: 'lines', header: '대사 수', type: 'number' },
  { key: 'term', header: '학기', type: 'select', options: TERM },
  { key: 'updated', header: '수정한 날', type: 'date' },
];
const rows: Row[] = [
  { id: 'S-1', title: '朝の挨拶', lines: 8, term: 't1', updated: '2026-11-01' },
  { id: 'S-2', title: '教室で', lines: 12, term: 't2', updated: '2026-11-02' },
  { id: 'S-3', title: '屋上で', lines: null, term: 't1', updated: '' },
];
const get = (r: Row, k: string) => (r as unknown as Record<string, GridValue>)[k] ?? null;
const rid = (r: Row) => r.id;

describe('parseGridCell — 열마다 값 읽기', () => {
  const col = (k: string) => columns.find((c) => c.key === k)!;
  it('수 — 쉼표 · 전각 숫자를 받고, 빈 칸은 null, 글자는 오류', () => {
    expect(parseGridCell(col('lines'), '1,234', rows[0]!, ko)).toEqual({ ok: true, value: 1234 });
    expect(parseGridCell(col('lines'), '１２', rows[0]!, ko)).toEqual({ ok: true, value: 12 });
    expect(parseGridCell(col('lines'), ' ', rows[0]!, ko)).toEqual({ ok: true, value: null });
    expect(parseGridCell(col('lines'), '열둘', rows[0]!, ko)).toEqual({ ok: false, message: ko.gridNotNumber });
  });
  it('목록 — 값이나 이름(전각 · 대소문자 무시) 어느 쪽이든', () => {
    expect(parseGridCell(col('term'), '2학기', rows[0]!, ko)).toEqual({ ok: true, value: 't2' });
    expect(parseGridCell(col('term'), 'T1', rows[0]!, ko)).toEqual({ ok: true, value: 't1' });
    expect(parseGridCell(col('term'), '여름방학', rows[0]!, ja)).toEqual({ ok: false, message: ja.gridNotOption });
  });
  it('날짜 — 여러 꼴을 YYYY-MM-DD 로, 없는 날은 오류', () => {
    expect(parseGridDate('2026/11/7')).toBe('2026-11-07');
    expect(parseGridDate('2026. 11. 27.')).toBe('2026-11-27');
    expect(parseGridDate('2026년 2월 28일')).toBe('2026-02-28');
    expect(parseGridDate('2026-02-30')).toBeNull();
    expect(parseGridCell(col('updated'), '내일', rows[0]!, ko)).toEqual({ ok: false, message: ko.gridNotDate });
  });
  it('validate 가 오류 문구를 돌려주면 오류', () => {
    expect(parseGridCell(col('title'), '', rows[0]!, ko)).toEqual({ ok: false, message: '제목을 입력해 주세요.' });
  });
});

describe('planGridPaste — 붙여넣기', () => {
  it('우리 표에서 복사한 \'= 칸은 \' 를 떼고 붙인다 (되돌리기)', () => {
    const plan = planGridPaste(parseTsv(toTsv([['=1+1', '-5']])), { top: 0, left: 1, bottom: 0, right: 2 }, columns, rows, rid, get, ko);
    expect(plan.patches).toEqual([
      { rowId: 'S-1', key: 'title', value: '=1+1' },
      { rowId: 'S-1', key: 'lines', value: -5 },
    ]);
    expect(planGridPaste([["'그냥 따옴표"]], { top: 0, left: 1, bottom: 0, right: 1 }, columns, rows, rid, get, ko).patches[0]!.value).toBe("'그냥 따옴표");
  });
  it('전각 ＝ ＋ · 앞 빈칸 뒤의 수식도 막는다', () => {
    expect(toTsv([['＝1+1', '＋cmd', ' =1+1', '  @x', ' 12', '－5']])).toBe("'＝1+1\t'＋cmd\t' =1+1\t'  @x\t 12\t－5");
    const plan = planGridPaste(parseTsv(toTsv([[' =1+1']])), { top: 0, left: 1, bottom: 0, right: 1 }, columns, rows, rid, get, ko);
    expect(plan.patches[0]!.value).toBe(' =1+1');
  });
  it("빈칸 낀 부호 글(「+1 2」)은 수가 아니라 막고, 붙이면 그대로 돌아온다", () => {
    expect(toTsv([['+1 2', '-1,234']])).toBe("'+1 2\t-1,234");
    expect(planGridPaste(parseTsv(toTsv([['+1 2']])), { top: 0, left: 1, bottom: 0, right: 1 }, columns, rows, rid, get, ko).patches[0]!.value).toBe('+1 2');
  });
  it("이미 '= 로 시작하는 칸도 복사 → 붙여넣기가 그대로 돌아온다 (' 를 하나 더 붙이고 하나만 뗀다)", () => {
    for (const v of ["'=1+1", "''@x", "'-y"]) {
      const tsv = toTsv([[v]]);
      expect(tsv).toBe(`'${v}`);
      expect(planGridPaste(parseTsv(tsv), { top: 0, left: 1, bottom: 0, right: 1 }, columns, rows, rid, get, ko).patches[0]!.value).toBe(v);
    }
  });
  it('왼쪽 위부터 채우고, 바뀐 칸만 patch, 맞지 않는 칸은 글자를 남긴 오류', () => {
    const plan = planGridPaste(parseTsv('새 제목\t9\n教室で\t열\n'), { top: 0, left: 1, bottom: 0, right: 1 }, columns, rows, rid, get, ko);
    expect(plan.patches).toEqual([
      { rowId: 'S-1', key: 'title', value: '새 제목' },
      { rowId: 'S-1', key: 'lines', value: 9 },
    ]);
    expect(plan.errors).toEqual([{ row: 1, col: 2, text: '열', message: ko.gridNotNumber }]);
    expect(plan.done).toBe(3);
    expect(plan.skipped).toBe(0);
  });
  it('보기만 하는 열과 표 밖은 건너뛴다', () => {
    const plan = planGridPaste(parseTsv('X\t제목\nY\t제목2\nZ\t제목3\nW\t넘침'), { top: 1, left: 0, bottom: 1, right: 0 }, columns, rows, rid, get, ko);
    expect(plan.skipped).toBe(2 + 4); // ID 열 두 칸 + 표 밖 두 행(네 칸)
    expect(plan.patches.map((p) => `${p.rowId}:${p.value}`)).toEqual(['S-2:제목', 'S-3:제목2']);
  });
  it('한 칸을 넓은 선택에 붙이면 선택 전체를 채운다', () => {
    const plan = planGridPaste([['2학기']], { top: 0, left: 3, bottom: 2, right: 3 }, columns, rows, rid, get, ko);
    expect(plan.done).toBe(3);
    expect(plan.patches).toEqual([
      { rowId: 'S-1', key: 'term', value: 't2' },
      { rowId: 'S-3', key: 'term', value: 't2' },
    ]);
  });
  it('비우기는 빈 글자 붙이기와 같다 — 필수 칸은 오류', () => {
    const plan = planGridPaste([['']], { top: 0, left: 1, bottom: 0, right: 2 }, columns, rows, rid, get, ko);
    expect(plan.patches).toEqual([{ rowId: 'S-1', key: 'lines', value: null }]);
    expect(plan.errors).toEqual([{ row: 0, col: 1, text: '', message: '제목을 입력해 주세요.' }]);
  });
  it('applyGridPatches 는 바뀐 행만 새 객체', () => {
    const next = applyGridPatches(rows, [{ rowId: 'S-2', key: 'lines', value: 3 }], rid);
    expect(next[1]).toEqual({ ...rows[1], lines: 3 });
    expect(next[0]).toBe(rows[0]);
    expect(next[1]).not.toBe(rows[1]);
  });
});

const fields: QueryField[] = [
  { key: 'status', label: '상태', type: 'enum', options: [{ value: 'published', label: '배포됨' }, { value: 'draft', label: '초안' }] },
  { key: 'title', label: '제목', type: 'text' },
  { key: 'lines', label: '대사 수', type: 'number' },
  { key: 'created', label: '만든 날', type: 'date' },
  { key: 'voiced', label: '음성', type: 'boolean', booleanLabels: ['있음', '없음'] },
];

describe('QueryBuilder 나무 다루기', () => {
  it('조건 추가 — 첫 항목 · 그 종류의 첫 비교 방법, id 는 q 뒤 다음 수', () => {
    const t1 = addQueryRule(emptyQuery(), 'q0', fields);
    expect(t1.children).toEqual([{ kind: 'rule', id: 'q1', field: 'status', op: 'equals' }]);
    expect(nextQueryId(t1)).toBe('q2');
  });
  it('조건 그룹 — 조건 한 줄을 안고 생기고, maxDepth 를 넘으면 그대로', () => {
    const t1 = addQueryGroup(emptyQuery(), 'q0', fields, 2);
    expect(t1.children).toEqual([{ kind: 'group', id: 'q1', combinator: 'and', children: [{ kind: 'rule', id: 'q2', field: 'status', op: 'equals' }] }]);
    expect(queryDepth(t1, 'q1')).toBe(2);
    expect(addQueryGroup(t1, 'q1', fields, 2)).toBe(t1);
  });
  it('항목을 바꾸면 비교 방법 · 값이 그 종류로 돌아가고, 비교 방법만 바꾸면 값은 남는다', () => {
    let t = addQueryRule(emptyQuery(), 'q0', fields);
    t = updateQueryRule(t, 'q1', { value: 'draft' }, fields);
    t = updateQueryRule(t, 'q1', { op: 'notEquals' }, fields);
    expect(t.children[0]).toEqual({ kind: 'rule', id: 'q1', field: 'status', op: 'notEquals', value: 'draft' });
    t = updateQueryRule(t, 'q1', { op: 'isEmpty' }, fields);
    expect(t.children[0]).toEqual({ kind: 'rule', id: 'q1', field: 'status', op: 'isEmpty' });
    t = updateQueryRule(t, 'q1', { field: 'voiced' }, fields);
    expect(t.children[0]).toEqual({ kind: 'rule', id: 'q1', field: 'voiced', op: 'equals', value: true });
    t = updateQueryRule(t, 'q1', { field: 'lines' }, fields);
    expect(t.children[0]).toEqual({ kind: 'rule', id: 'q1', field: 'lines', op: 'equals' });
  });
  it('조건을 빼서 빈 하위 그룹이 남으면 그 그룹도 뺀다 · 묶는 방식 바꾸기', () => {
    let t = addQueryRule(emptyQuery(), 'q0', fields);
    t = addQueryGroup(t, 'q0', fields);
    expect(t.children.map((c) => c.id)).toEqual(['q1', 'q2']);
    expect(removeQueryNode(t, 'q3').children.map((c) => c.id)).toEqual(['q1']);
    t = setQueryCombinator(t, 'q2', 'or');
    expect((t.children[1] as QueryGroup).combinator).toBe('or');
    expect(t.combinator).toBe('and');
  });
  it('값까지 채운 조건만 완성', () => {
    expect(isQueryRuleComplete({ kind: 'rule', id: 'a', field: 'title', op: 'contains', value: ' ' }, fields)).toBe(false);
    expect(isQueryRuleComplete({ kind: 'rule', id: 'a', field: 'title', op: 'isEmpty' }, fields)).toBe(true);
    expect(isQueryRuleComplete({ kind: 'rule', id: 'a', field: 'lines', op: 'gt', value: 0 }, fields)).toBe(true);
    expect(isQueryRuleComplete({ kind: 'rule', id: 'a', field: 'lines', op: 'contains', value: 1 }, fields)).toBe(false);
  });
});

const tree: QueryGroup = {
  kind: 'group',
  id: 'q0',
  combinator: 'and',
  children: [
    { kind: 'rule', id: 'q1', field: 'status', op: 'equals', value: 'published' },
    { kind: 'rule', id: 'q2', field: 'created', op: 'onOrAfter', value: '2026-11-01' },
  ],
};

describe('summarizeQuery — 요약 문장', () => {
  it('그리고 — 「상태가 배포됨이고 만든 날이 2026년 11월 1일 이후」', () => {
    expect(summarizeQuery(tree, fields, ko, 'ko-KR')).toBe('상태가 배포됨이고 만든 날이 2026년 11월 1일 이후');
    expect(summarizeQuery(tree, fields, ja, 'ja-JP')).toBe('상태が배포됨、かつ만든 날が2026年11月1日以降');
  });
  it('또는 · 하위 그룹 괄호 · 끝말이 비교 방법마다 바뀐다', () => {
    const t: QueryGroup = {
      ...tree,
      combinator: 'or',
      children: [
        { kind: 'rule', id: 'q1', field: 'title', op: 'contains', value: '인사' },
        {
          kind: 'group',
          id: 'q3',
          combinator: 'and',
          children: [
            { kind: 'rule', id: 'q4', field: 'lines', op: 'gte', value: 1200 },
            { kind: 'rule', id: 'q5', field: 'status', op: 'notEquals', value: 'draft' },
          ],
        },
        { kind: 'rule', id: 'q6', field: 'voiced', op: 'equals', value: false },
      ],
    };
    expect(summarizeQuery(t, fields, ko, 'ko-KR')).toBe('제목에 「인사」가 들어 있거나 (대사 수가 1,200 이상이고 상태가 초안이 아님)이거나 음성이 없음');
  });
  it('덜 채운 조건은 빼고, 남는 게 없으면 빈 글자', () => {
    const t: QueryGroup = { ...tree, children: [{ kind: 'rule', id: 'q1', field: 'title', op: 'contains' }] };
    expect(summarizeQuery(t, fields, ko, 'ko-KR')).toBe('');
    expect(summarizeQuery(emptyQuery(), fields, ko, 'ko-KR')).toBe('');
  });
  it('비어 있음 · 비어 있지 않음 · 시작', () => {
    const t: QueryGroup = {
      ...tree,
      children: [
        { kind: 'rule', id: 'q1', field: 'title', op: 'isNotEmpty' },
        { kind: 'rule', id: 'q2', field: 'title', op: 'startsWith', value: '朝' },
        { kind: 'rule', id: 'q3', field: 'created', op: 'isEmpty' },
      ],
    };
    expect(summarizeQuery(t, fields, ko, 'ko-KR')).toBe('제목이 비어 있지 않고 제목이 「朝」(으)로 시작하고 만든 날이 비어 있음');
  });
});

describe('QueryBuilder 수 값 칸', () => {
  it('parseQueryNumber — 전각 · 쉼표 · 빈칸을 걸러 수로, 수가 아니면 undefined', () => {
    expect(parseQueryNumber('１,２００')).toBe(1200);
    expect(parseQueryNumber(' -3.5 ')).toBe(-3.5);
    expect(parseQueryNumber('')).toBeUndefined();
    expect(parseQueryNumber('1.2.3')).toBeUndefined();
    // 10진수 모양만 — 0x10 · 0b11 · 0o7 · Infinity 는 Number() 가 읽어도 수가 아니다
    for (const t of ['0x10', '0b11', '0o7', 'Infinity', '1e']) expect(parseQueryNumber(t), t).toBeUndefined();
    expect(parseQueryNumber('1e3')).toBe(1000);
  });
  it('queryNumberInvalid — 치는 중(포커스)에는 「-」 「+」 「.」 「-.」 이 오류가 아니고, 칸을 떠나면 오류', () => {
    for (const t of ['', ' ', '-', '+', '.', '-.', '12', '1.', '１,２００']) expect(queryNumberInvalid(t, true), t).toBe(false);
    for (const t of ['-', '+', '.', '-.']) expect(queryNumberInvalid(t), t).toBe(true);
    for (const t of ['', '12', '1.']) expect(queryNumberInvalid(t), t).toBe(false);
    for (const t of ['abc', '1.2.3', '--', '1-', '0x10']) expect(queryNumberInvalid(t, true), t).toBe(true);
  });
  it('queryNumberText — 치는 중 글자(「1.」)는 지키고, 밖에서 값이 바뀌면(불러오기 · 초기화) 따라간다', () => {
    expect(queryNumberText('1.', 1)).toBe('1.');
    expect(queryNumberText('-', undefined)).toBe('-');
    expect(queryNumberText('10', 25)).toBe('25');
    expect(queryNumberText('10', undefined)).toBe('');
  });
});

describe('서버 그림', () => {
  const grid = () =>
    h(EditableGrid<Row>, {
      label: '장면 표',
      columns,
      rows,
      rowId: rid,
      onChange: () => {},
    });
  it('EditableGrid — role=grid, Tab 자리 하나, 보기만 하는 칸 표시, 두 번 그려도 같다', () => {
    const a = renderToString(grid());
    expect(a).toBe(renderToString(grid()));
    expect(a).toContain('role="grid"');
    expect(a).toContain('aria-multiselectable="true"');
    expect(a.match(/tabindex="0"/g)?.length).toBe(1);
    expect(a.match(/aria-readonly="true"/g)?.length).toBe(rows.length);
    expect(a).toContain('2학기');
    expect(a).toContain(ko.gridHint);
    expect(renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: grid() as ReactElement }))).toContain(ja.gridHint);
  });
  it('QueryBuilder — 요약 문장 · 버튼 문구, 두 번 그려도 같다 (ko · ja)', () => {
    const qb = () => h(QueryBuilder, { label: '장면 필터', fields, defaultValue: tree });
    const a = renderToString(qb());
    expect(a).toBe(renderToString(qb()));
    expect(a).toContain('상태가 배포됨이고 만든 날이 2026년 11월 1일 이후');
    expect(a).toContain(ko.qbAddRule);
    expect(a).toContain(`aria-label="${ko.qbRuleOf.replace('{n}', '1')}"`);
    const j = renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: qb() }));
    expect(j).toContain(ja.qbAddRule);
    expect(renderToStaticMarkup(h(QueryBuilder, { label: '빈 필터', fields }))).toContain(ko.qbEmpty);
  });
});
