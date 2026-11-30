import { DateRangePicker, type DateRange } from '@tenseigo/ui/backoffice/DateRangePicker';
import { FilterBar } from '@tenseigo/ui/backoffice/FilterBar';
import { useState } from 'react';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'FilterBar',
  category: 'backoffice',
  order: 2,
  description: '표 위 필터 막대 — 상태 칩(Chip filter · size sm), 검색, 덧붙일 컨트롤. 칩은 색만 바뀌어 폭이 그대로이고, 검색은 일본어 입력기 변환이 끝난 뒤에 거릅니다.',
  status: 'beta',
};

const props: PropRow[] = [
  { name: 'filters', type: '{ value, label, count? }[]', description: '하나만 고르는 칩' },
  { name: 'filter · onFilterChange', type: 'string', description: '고른 칩 값' },
  { name: 'filterLabel', type: 'string', default: "'상태 필터'", description: '칩 묶음의 읽어 주는 이름' },
  { name: 'query · onQueryChange', type: 'string', description: '검색어 (처음 값 · 변환이 끝난 값으로만 부름). onQueryChange 가 있어야 검색칸이 생긴다' },
  { name: 'searchLabel · placeholder', type: 'string', description: '검색칸 이름 · 안내 글' },
  { name: 'children', type: 'ReactNode', description: '오른쪽 끝 컨트롤 (DateRangePicker 등)' },
];

function Demo() {
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [range, setRange] = useState<DateRange>({ start: '2026-10-30', end: '2026-11-05' });
  return (
    <div className="flex w-full flex-col gap-3">
      <FilterBar
        filters={[
          { value: 'all', label: '전체', count: 142 },
          { value: 'draft', label: '초안', count: 26 },
          { value: 'review', label: '검수 중', count: 17 },
          { value: 'published', label: '배포됨', count: 96 },
          { value: 'failed', label: '실패', count: 3 },
        ]}
        filter={filter}
        onFilterChange={setFilter}
        query={query}
        onQueryChange={setQuery}
        searchLabel="장면 검색"
        placeholder="ID · 제목 검색"
      >
        <DateRangePicker label="수정일" value={range} onChange={setRange} today="2026-11-05" />
      </FilterBar>
      <p className="flex gap-4 text-caption text-text-muted">
        <span className="w-32 truncate">
          상태: {filter}
        </span>
        <span className="w-48 truncate">
          검색어: {query || '—'}
        </span>
      </p>
    </div>
  );
}

function ChipsOnly() {
  const [filter, setFilter] = useState('review');
  return (
    <FilterBar
      filters={[
        { value: 'all', label: '전체' },
        { value: 'mine', label: '내가 맡은 것' },
        { value: 'review', label: '검수 기다림' },
      ]}
      filter={filter}
      onFilterChange={setFilter}
    />
  );
}

export default function FilterBarPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { FilterBar } from '@tenseigo/ui/backoffice/FilterBar';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="stretch"
          description="칩을 눌러 보고, 검색칸에 일본어를 입력해 보세요. 변환 중에는 아래 검색어가 바뀌지 않고, 확정한 뒤에 바뀝니다."
          code={`<FilterBar
  filters={[{ value: 'all', label: '전체', count: 142 }, { value: 'draft', label: '초안', count: 26 }, …]}
  filter={filter}
  onFilterChange={setFilter}
  query={query}
  onQueryChange={setQuery}
  searchLabel="장면 검색"
>
  <DateRangePicker label="수정일" value={range} onChange={setRange} />
</FilterBar>`}
        >
          <Demo />
        </Example>
      </Section>
      <Section title="칩만" description="검색이 필요 없으면 onQueryChange 를 주지 않습니다.">
        <Example code={`<FilterBar filters={[…]} filter="review" onFilterChange={setFilter} />`}>
          <ChipsOnly />
        </Example>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            '칩은 공유 Chip(variant="filter" · size="sm")이라 aria-pressed 버튼이고 묶음에 이름(role="group")이 있습니다. 고른 칩은 채움이 반전되고 테두리는 inset 고리라 폭이 변하지 않습니다. 개수는 ko-KR 자리 구분(1,234)으로 씁니다.',
            '검색칸은 입력기 변환이 끝난 값으로만 onQueryChange 를 부릅니다 — 「おt」 같은 중간 글자로 표가 깜빡이지 않습니다.',
            '좁아지면 칩 · 검색 · 컨트롤이 줄을 바꿉니다. 휴대폰 폭(640 미만)에서는 검색칸이 한 줄을 다 씁니다.',
          ]}
        />
      </Section>
    </>
  );
}
