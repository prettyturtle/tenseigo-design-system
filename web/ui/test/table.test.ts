// Table — 정렬·선택 없는 기본 표. 머리 칸 · 숫자 칸 · 제목 · 촘촘함
import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '../src/data-display/Table.tsx';

const sample = (props: Record<string, unknown>) =>
  renderToStaticMarkup(
    h(Table, {
      ...props,
      children: [
        h(TableHead, { key: 'h', children: h(TableRow, { children: [h(TableHeaderCell, { key: 1 }, '활용형'), h(TableHeaderCell, { key: 2, numeric: true }, '사용 대사 수')] }) }),
        h(TableBody, { key: 'b', children: h(TableRow, { children: [h(TableHeaderCell, { key: 1, scope: 'row' }, 'ます형'), h(TableCell, { key: 2, numeric: true }, '128')] }) }),
      ] as ReactNode,
    }),
  );

describe('Table 그림', () => {
  it('제목 · 머리 칸 scope · 숫자 칸 오른쪽 정렬', () => {
    const out = sample({ caption: '동사 활용' });
    expect(out).toMatch(/<caption[^>]*>동사 활용<\/caption>/);
    expect(out).toContain('scope="col"');
    expect(out).toContain('scope="row"');
    expect(out).toMatch(/<td class="[^"]*text-end[^"]*tabular-nums[^"]*">128/);
    expect(out).toMatch(/<th scope="col" class="[^"]*text-end[^"]*">사용 대사 수/);
  });
  it('제목이 없으면 label 이 표 이름', () => expect(sample({ label: '동사 활용' })).toContain('aria-label="동사 활용"'));
  it('촘촘함 · 줄무늬 · 머리 고정', () => {
    expect(sample({ label: 'x' })).toMatch(/<td class="[^"]*py-3/);
    expect(sample({ label: 'x', density: 'compact' })).toMatch(/<td class="[^"]*py-2/);
    expect(sample({ label: 'x', zebra: true })).toContain('nth-child(even)');
    expect(sample({ label: 'x', stickyHeader: true })).toMatch(/<th scope="col" class="[^"]*sticky/);
    expect(sample({ label: 'x' })).not.toContain('sticky');
  });
  it('서버 그림에서는 스크롤 영역이 탭 멈춤이 아니다 (넘칠 때만 브라우저에서)', () => expect(sample({ label: 'x' })).not.toContain('tabindex'));
});
