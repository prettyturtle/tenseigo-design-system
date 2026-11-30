import { Button } from '@tenseigo/ui/actions/Button';
import { IconButton } from '@tenseigo/ui/actions/IconButton';
import { BulkActionBar } from '@tenseigo/ui/backoffice/BulkActionBar';
import { DataTable, type DataTableColumn, type DataTableDensity } from '@tenseigo/ui/backoffice/DataTable';
import { FilterBar } from '@tenseigo/ui/backoffice/FilterBar';
import { STATUS_LABEL, StatusBadge, type ContentStatus } from '@tenseigo/ui/backoffice/StatusBadge';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { SegmentedControl } from '@tenseigo/ui/inputs/SegmentedControl';
import { Menu } from '@tenseigo/ui/overlays/Menu';
import { cn } from '@tenseigo/ui/lib/cn';
import { BookmarkPlus, ClipboardCheck, Ellipsis, Eye, PenLine, Send } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';
import { scenes as initialScenes, type SceneRow } from './demo.ts';

export const meta: PageMeta = {
  title: 'DataTable',
  category: 'backoffice',
  order: 1,
  description: '관리 표 — 정렬 · 필터 · 행 선택과 일괄 작업 · 페이지 나누기 · 머리 고정. 열 폭과 행 높이가 고정이라 거르고 정렬하고 페이지를 넘겨도 열도, 표 아래 내용도 움직이지 않습니다.',
  status: 'beta',
};

const ORDER: ContentStatus[] = ['draft', 'review', 'published', 'failed'];

const columns: DataTableColumn<SceneRow>[] = [
  { key: 'id', header: 'ID', width: 76, sortable: true, cell: (r) => <span className="block font-mono text-caption text-text-muted">{r.id}</span> },
  {
    key: 'title',
    header: '장면',
    sortable: true,
    sortValue: (r) => r.ko,
    card: 'title',
    cell: (r) => (
      <>
        <span lang="ja" className="jp block truncate text-label font-medium">
          {r.ja}
        </span>
        <span className="block truncate text-caption text-text-muted">{r.ko}</span>
      </>
    ),
  },
  { key: 'term', header: '학기', width: 76, sortable: true },
  { key: 'lines', header: '대사', width: 72, align: 'end', sortable: true },
  {
    key: 'voiced',
    header: '음성 통과',
    width: 100,
    align: 'end',
    sortable: true,
    sortValue: (r) => r.voiced / r.lines,
    cell: (r) => <span className={cn('block', r.voiced < r.lines ? 'text-warning' : 'text-text-muted')}>{`${r.voiced}/${r.lines}`}</span>,
  },
  { key: 'status', header: '상태', width: 100, sortable: true, sortValue: (r) => ORDER.indexOf(r.status), cell: (r) => <StatusBadge status={r.status} /> },
  { key: 'updated', header: '수정일', width: 76, sortable: true, cell: (r) => <span className="block text-text-muted tabular-nums">{r.updated.slice(5).replace('-', '.')}</span> },
];

/** 열 선택 · 행 높이 — 보기 설정은 부모가 받아 저장한다 (예시는 이 페이지 안에서만) */
function ViewSettings() {
  const [hidden, setHidden] = useState<string[]>(['grewFrom']);
  const [density, setDensity] = useState<DataTableDensity>('compact');
  return (
    <DataTable
      label="어휘 목록"
      columns={fitColumns}
      rows={words}
      rowId={(r) => r.id}
      pageSize={5}
      columnsMenu
      hiddenColumns={hidden}
      onHiddenColumnsChange={setHidden}
      densityToggle
      density={density}
      onDensityChange={setDensity}
      minWidth={480}
    />
  );
}

/** 넉넉하게 — 제목 아래 한 줄을 더 붙인 게시판형 목록 (행 56) */
const boardColumns: DataTableColumn<SceneRow>[] = [
  {
    key: 'title',
    header: '장면',
    sortable: true,
    sortValue: (r) => r.ko,
    cell: (r) => (
      <>
        <span className="block truncate text-label font-medium">{r.ko}</span>
        <span className="block truncate text-caption text-text-muted">
          <span lang="ja" className="jp">
            {r.ja}
          </span>
          {` · ${r.term} · 대사 ${r.lines}줄`}
        </span>
      </>
    ),
  },
  { key: 'status', header: '상태', fit: true, sortable: true, sortValue: (r) => ORDER.indexOf(r.status), cell: (r) => <StatusBadge status={r.status} /> },
  { key: 'id', header: 'ID', fit: true, cell: (r) => <span className="font-mono text-caption text-text-subtle">{r.id}</span> },
  { key: 'updated', header: '수정일', fit: true, sortable: true, cell: (r) => <span className="text-text-muted tabular-nums">{r.updated.slice(5).replace('-', '.')}</span> },
  {
    key: 'actions',
    header: '',
    cell: (r) => (
      <span className="flex justify-end gap-1">
        <Button size="sm" variant="secondary" leadingIcon={PenLine} onClick={() => toast(`${r.ko} 편집`)}>
          편집
        </Button>
        <Button size="sm" variant="secondary" leadingIcon={Eye} onClick={() => toast(`${r.ko} 미리 보기`)}>
          미리 보기
        </Button>
        <Menu
          label={`${r.ko} 더 보기`}
          items={[{ value: 'copy', label: '복제' }, { value: 'history', label: '버전 기록' }, 'separator', { value: 'discard', label: '폐기', danger: true }]}
          onSelect={(v) => toast(`${r.ko} ${v === 'copy' ? '복제' : v === 'history' ? '버전 기록' : '폐기'}`)}
          trigger={(p) => <IconButton {...p} size="sm" label={`${r.ko} 더 보기`} icon={Ellipsis} variant="ghost" />}
        />
      </span>
    ),
  },
];

function BoardList() {
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const searched = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? initialScenes.filter((r) => `${r.id} ${r.ja} ${r.ko}`.toLowerCase().includes(q)) : initialScenes;
  }, [query]);
  const rows = filter === 'all' ? searched : searched.filter((r) => r.status === filter);
  const filters = [{ value: 'all', label: '전체', count: searched.length }, ...ORDER.map((s) => ({ value: s, label: STATUS_LABEL[s], count: searched.filter((r) => r.status === s).length }))];
  return (
    <DataTable
      label="장면 목록"
      columns={boardColumns}
      rows={rows}
      rowId={(r) => r.id}
      pageSize={4}
      defaultSort={{ key: 'updated', dir: 'desc' }}
      defaultDensity="relaxed"
      densityToggle
      minWidth={720}
      toolbar={<FilterBar filters={filters} filter={filter} onFilterChange={setFilter} query={query} onQueryChange={setQuery} searchLabel="장면 검색" placeholder="ID · 제목 검색" />}
    />
  );
}

/** 좁은 칸 — 게시판형 목록을 늘 카드로 */
function NarrowCards() {
  const [selected, setSelected] = useState<string[]>([]);
  const [active, setActive] = useState<string>();
  return (
    <div className="mx-auto w-full max-w-[360px]">
      <DataTable
        label="장면 목록"
        columns={boardColumns}
        rows={initialScenes}
        rowId={(r) => r.id}
        pageSize={3}
        defaultSort={{ key: 'updated', dir: 'desc' }}
        layout="cards"
        selectable
        selected={selected}
        onSelectedChange={setSelected}
        activeRowId={active}
        onRowActivate={(r) => setActive(r.id)}
        bulkActions={(ids, clear) => (
          <Button
            size="sm"
            leadingIcon={Send}
            onClick={() => {
              toast.success(`${ids.length}개 장면을 배포했어요`);
              clear();
            }}
          >
            배포
          </Button>
        )}
      />
    </div>
  );
}

/** 많은 행 — 장면 목록을 부풀려 5,000행을 만든다 (화면에 보이는 행만 그린다) */
const manyScenes: SceneRow[] = Array.from({ length: 5000 }, (_, i) => {
  const s = initialScenes[i % initialScenes.length]!;
  return { ...s, id: `S${String(i + 1).padStart(4, '0')}` };
});

function ManyRows() {
  const [active, setActive] = useState<string>();
  return (
    <DataTable
      label="장면 5,000개"
      columns={columns}
      rows={manyScenes}
      rowId={(r) => r.id}
      height={320}
      virtualize
      activeRowId={active}
      onRowActivate={(r) => setActive(r.id)}
      minWidth={640}
    />
  );
}

/** 저장한 보기 — 거르기 · 정렬 · 숨긴 열을 묶어 이름을 붙인다. 고른 보기와 저장한 보기는 부모가 사용자 설정으로 저장한다 */
interface SavedView {
  id: string;
  label: string;
  status: ContentStatus | 'all';
  sort: { key: string; dir: 'asc' | 'desc' } | null;
  hidden: string[];
}
const BUILT_IN_VIEWS: SavedView[] = [
  { id: 'all', label: '전체', status: 'all', sort: null, hidden: [] },
  { id: 'review', label: '검수할 장면', status: 'review', sort: { key: 'updated', dir: 'asc' }, hidden: ['voiced'] },
  { id: 'failed', label: '실패만', status: 'failed', sort: { key: 'updated', dir: 'desc' }, hidden: ['term'] },
];

function SavedViews() {
  const [views, setViews] = useState(BUILT_IN_VIEWS);
  const [viewId, setViewId] = useState('all');
  const view = views.find((v) => v.id === viewId)!;
  const [sort, setSort] = useState(view.sort);
  const [hidden, setHidden] = useState(view.hidden);
  const pick = (id: string) => {
    const v = views.find((x) => x.id === id)!;
    setViewId(id);
    setSort(v.sort);
    setHidden(v.hidden);
  };
  const changed = JSON.stringify(sort) !== JSON.stringify(view.sort) || hidden.join() !== view.hidden.join();
  const save = () => {
    const id = `mine-${views.length}`;
    setViews([...views, { id, label: `내 보기 ${views.length - BUILT_IN_VIEWS.length + 1}`, status: view.status, sort, hidden }]);
    setViewId(id);
    toast.success('보기를 저장했어요');
  };
  const rows = view.status === 'all' ? initialScenes : initialScenes.filter((r) => r.status === view.status);
  return (
    <DataTable
      label="장면 목록 — 저장한 보기"
      columns={columns}
      rows={rows}
      rowId={(r) => r.id}
      pageSize={5}
      sort={sort}
      onSortChange={setSort}
      columnsMenu
      hiddenColumns={hidden}
      onHiddenColumnsChange={setHidden}
      minWidth={640}
      toolbar={
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <SegmentedControl label="보기" options={views.map((v) => ({ value: v.id, label: v.label }))} value={viewId} onValueChange={pick} />
          <Button size="sm" variant="ghost" leadingIcon={BookmarkPlus} disabled={!changed} onClick={save}>
            보기 저장
          </Button>
        </div>
      }
    />
  );
}

/** 서버 페이지 나누기 흉내 — 페이지마다 그 페이지 행만 넘긴다 */
function ServerPaged() {
  const [page, setPage] = useState(1);
  const size = 4;
  return <DataTable label="서버에서 나눈 장면 목록" columns={columns} rows={initialScenes.slice((page - 1) * size, page * size)} total={initialScenes.length} page={page} onPageChange={setPage} pageSize={size} fitRows={initialScenes} rowId={(r) => r.id} minWidth={640} />;
}

function ScenesTable() {
  const [rows, setRows] = useState(initialScenes);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [active, setActive] = useState<string>();

  const searched = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? rows.filter((r) => `${r.id} ${r.ja} ${r.ko}`.toLowerCase().includes(q)) : rows;
  }, [rows, query]);
  const visible = filter === 'all' ? searched : searched.filter((r) => r.status === filter);
  const filters = [{ value: 'all', label: '전체', count: searched.length }, ...ORDER.map((s) => ({ value: s, label: STATUS_LABEL[s], count: searched.filter((r) => r.status === s).length }))];

  const setStatus = (ids: string[], status: ContentStatus, clear: () => void) => {
    setRows((rs) => rs.map((r) => (ids.includes(r.id) ? { ...r, status } : r)));
    toast.success(`${ids.length}개 장면을 「${STATUS_LABEL[status]}」 으로 바꿨어요`);
    clear();
  };

  return (
    <DataTable
      label="장면 목록"
      columns={columns}
      rows={visible}
      rowId={(r) => r.id}
      page={page}
      onPageChange={setPage}
      defaultSort={{ key: 'updated', dir: 'desc' }}
      selectable
      selected={selected}
      onSelectedChange={setSelected}
      activeRowId={active}
      onRowActivate={(r) => setActive(r.id)}
      minWidth={640}
      toolbar={
        <FilterBar
          filters={filters}
          filter={filter}
          onFilterChange={(f) => {
            setFilter(f);
            setPage(1);
          }}
          query={query}
          onQueryChange={(q) => {
            setQuery(q);
            setPage(1);
          }}
          searchLabel="장면 검색"
          placeholder="ID · 제목 검색"
        />
      }
      bulkActions={(ids, clear) => (
        <>
          <Button size="sm" variant="secondary" leadingIcon={ClipboardCheck} onClick={() => setStatus(ids, 'review', clear)}>
            검수 요청
          </Button>
          <Button size="sm" leadingIcon={Send} onClick={() => setStatus(ids, 'published', clear)}>
            배포
          </Button>
        </>
      )}
    />
  );
}

interface WordRow {
  id: string;
  written: string;
  reading: string;
  gloss: string;
  kind: string;
  term: string;
  grewFrom: string;
  uses: number;
}

const words: WordRow[] = [
  { id: 'kashite', written: 'かして', reading: 'かして', gloss: '빌려줘', kind: '인사·관용', term: '유치원 3살', grewFrom: '', uses: 0 },
  { id: 'te-kudasai', written: '〜てください', reading: 'てください', gloss: '~해 주세요', kind: '문형', term: '초등학교 1학년 1학기', grewFrom: '← kashite', uses: 4 },
  { id: 'te-mo-ii', written: '〜てもいいですか', reading: 'てもいいですか', gloss: '~해도 될까요?', kind: '문형', term: '초등학교 3학년 1학기', grewFrom: '← te-kudasai, te-mo-ii-yo, kashite', uses: 12 },
  { id: 'otsukaresama', written: 'お疲れ様です', reading: 'おつかれさまです', gloss: '수고하십니다', kind: '인사·관용', term: '중학교 1학년 1학기', grewFrom: '', uses: 7 },
  { id: 'bukatsu', written: '部活', reading: 'ぶかつ', gloss: '부활동, 동아리', kind: '단어', term: '중학교 1학년 1학기', grewFrom: '', uses: 9 },
];

const fitColumns: DataTableColumn<WordRow>[] = [
  { key: 'written', header: '표기', fit: true, cell: (r) => <span lang="ja" className="jp">{r.written}</span> },
  { key: 'reading', header: '읽는 법', fit: true, cell: (r) => <span lang="ja" className="jp text-text-muted">{r.reading}</span> },
  { key: 'gloss', header: '뜻', fit: true, grow: true },
  { key: 'kind', header: '종류', fit: true },
  { key: 'term', header: '첫 등장 학기', fit: true, cell: (r) => <span className="text-text-muted">{r.term}</span> },
  { key: 'grewFrom', header: '기반 어휘', fit: true, maxWidth: 160, cell: (r) => <span className="font-mono text-caption text-text-subtle">{r.grewFrom}</span> },
  { key: 'uses', header: '사용 대사 수', fit: true, align: 'end', sortable: true },
];

interface AccountRow {
  id: string;
  name: string;
  login: string;
  role: string;
  last: string;
  active: boolean;
}

const accounts: AccountRow[] = [
  { id: 'a1', name: '정다온', login: 'daon', role: '관리자', last: '오늘 09:12', active: true },
  { id: 'a2', name: '모리카와 아오이', login: 'aoi.morikawa', role: '원어민 검수자', last: '어제 18:40', active: true },
  { id: 'a3', name: '한지우', login: 'jiwoo.han', role: '운영 담당자', last: '—', active: false },
];

// 동작 열은 폭을 주지 않는다 — 단추가 든 칸은 표가 단추 폭만큼 자리를 잡는다
const accountColumns: DataTableColumn<AccountRow>[] = [
  { key: 'name', header: '이름', width: 140 },
  { key: 'login', header: '아이디', width: 120, cell: (a) => <span className="font-mono text-caption">{a.login}</span> },
  { key: 'role', header: '역할', width: 110 },
  { key: 'last', header: '마지막 로그인', width: 110, cell: (a) => <span className="text-text-muted">{a.last}</span> },
  {
    key: 'actions',
    header: '',
    cell: (a) => (
      <span className="flex justify-end gap-1">
        <Button size="sm" variant="ghost" onClick={() => toast(`${a.name} 수정`)}>
          수정
        </Button>
        <Button size="sm" variant="ghost" onClick={() => toast(`${a.name} 임시 비밀번호 재발급`)}>
          임시 비밀번호 재발급
        </Button>
        <Button size="sm" variant="ghost" onClick={() => toast(a.active ? `${a.name} 비활성화` : `${a.name} 활성화`)}>
          {a.active ? '비활성화' : '활성화'}
        </Button>
      </span>
    ),
  },
];

const tableProps: PropRow[] = [
  { name: 'label', type: 'string', required: true, description: '표의 읽어 주는 이름' },
  { name: 'columns', type: 'DataTableColumn<T>[]', required: true, description: '{ key, header, width?, fit?, grow?, maxWidth?, align?, sortable?, sortValue?, cell? } — width(px) 가 없는 열이 남은 폭을 나눠 가진다. 어느 열도 머리 글자와 칸 안의 단추·링크보다 좁아지지 않는다' },
  { name: 'columns[].fit · maxWidth', type: 'boolean · number', description: '가장 넓은 칸에 맞춘 폭 (maxWidth 로 상한, width 는 최소). 후보는 row[key] 글자 폭으로 골라 실제 글꼴로 잰다' },
  { name: 'columns[].card', type: "'title' | 'field' | 'actions' | 'hidden'", description: '카드에서 맡는 자리 — 맨 위 제목 · 「머리 글자 · 값」 줄 · 맨 아래 오른쪽 동작 · 숨김. 기본: 보이는 첫 열은 제목, 머리 글자가 빈 열은 동작, 나머지는 줄. 다른 열에 title 을 주면 첫 열은 줄이 된다' },
  { name: 'columns[].grow', type: 'boolean', description: 'fit 과 함께 — 남은 폭을 나눠 갖되 가장 넓은 칸보다 좁아질 자리면 표 안에서 가로 스크롤' },
  { name: 'fitRows', type: 'T[]', default: 'rows', description: 'fit 열의 폭을 잴 행. 필터 전 전체를 주면 걸러도 열 폭이 그대로다' },
  { name: 'rows', type: 'T[]', required: true, description: '필터를 거친 행. 정렬·페이지 나누기는 표가 한다 (total 이 있으면 지금 페이지의 행)' },
  { name: 'total', type: 'number', description: '서버 페이지 나누기 — 거른 행 전체 수. 주면 표는 rows 를 자르거나 정렬하지 않고, 페이지 수와 「1–20 / 340개」를 이 수로 센다. page·sort 는 onPageChange·onSortChange 로 받아 서버에 넘긴다(보통 주소에 담는다)' },
  { name: 'rowId', type: '(row) => string', required: true, description: '행 id (선택·편집 표시에 쓴다)' },
  { name: 'sort · defaultSort · onSortChange', type: '{ key, dir } | null', description: '머리를 누를 때마다 오름 → 내림 → 해제' },
  { name: 'page · defaultPage · onPageChange', type: 'number', default: '1', description: '지금 페이지. 행이 줄면 마지막 페이지로 당긴다' },
  { name: 'pageSize', type: 'number', default: '8', description: '한 페이지 행 수 — 행이 모자라도 이 높이를 지킨다' },
  { name: 'selectable', type: 'boolean', default: 'false', description: '왼쪽 선택 칸' },
  { name: 'selected · defaultSelected · onSelectedChange', type: 'string[]', description: '선택한 행 id. 페이지를 넘겨도 유지' },
  { name: 'bulkActions', type: '(ids, clear) => ReactNode', description: '고른 행이 있을 때 위 막대 위에 겹쳐 뜨는 버튼들' },
  { name: 'toolbar', type: 'ReactNode', description: '위 막대 (보통 FilterBar)' },
  { name: 'loading', type: 'boolean', default: 'false', description: '같은 행 수의 자리 표시 막대' },
  { name: 'empty', type: 'ReactNode', default: "'조건에 맞는 항목이 없어요'", description: '행이 없을 때 — 같은 높이 안 가운데' },
  { name: 'activeRowId · onRowActivate', type: 'string · (row) => void', description: '행 누름 / Enter. 편집 중인 행은 표에서 왼쪽 띠, 카드에서 강조 글자 제목(aria-current) — 고른 카드와 바탕(accent-soft)은 같다' },
  { name: 'height', type: 'number', description: '주면 페이지 나누기 대신 이 높이 안에서 스크롤 (머리 줄 고정). 164px 보다 낮게 주어도 빈 표의 안내 줄은 그 높이 안에 들어간다. 다만 머리 줄 + 안내 글 한 줄(약 84px)보다 낮으면 안내가 들어가지 않아 스크롤된다 — 그보다 낮게 주지 않는다' },
  { name: 'minWidth', type: 'number', description: '이보다 좁으면 표 안에서 가로 스크롤 (기본: 고정 폭 합 + 240, grow 열이 있으면 고정 폭 합 + 그 열의 내용 폭)' },
  { name: 'columnsMenu', type: 'boolean', default: 'false', description: '위 막대 오른쪽에 「표시할 열 선택」 — 머리 글자가 있는 열을 켜고 끈다. 머리가 빈 열(동작 열)은 늘 보이고, 마지막 한 열은 끌 수 없다' },
  { name: 'hiddenColumns · defaultHiddenColumns · onHiddenColumnsChange', type: 'string[]', description: '숨긴 열 key. 다음 방문에도 유지하려면 onHiddenColumnsChange 로 받아 저장(사용자 설정 · 쿠키)하고 다시 넘긴다. 숨긴 열로도 정렬은 그대로' },
  { name: 'density · defaultDensity · onDensityChange', type: "'comfortable' | 'compact' | 'relaxed'", default: "'comfortable'", description: '행 높이 40 · 32 · 56. relaxed 는 제목 아래 한 줄을 더 붙인 두 줄 칸 목록용. 한 표 안의 행은 모두 같은 높이' },
  { name: 'densityToggle', type: 'boolean', default: 'false', description: '위 막대 오른쪽에 「좁게 보기」 토글 — 끄면 좁히기 전 높이(relaxed 표는 relaxed)로 돌아간다' },
  { name: 'layout', type: "'auto' | 'table' | 'cards'", default: "'auto'", description: "auto 는 휴대폰 폭(640 미만)에서 행 하나를 카드 하나로, 그 이상에서 표로 보인다(화면 폭 기준이라 넓은 화면의 좁은 칸 안 표는 표 그대로). cards 는 늘 카드(좁은 옆 패널 · 미리 보기), table 은 늘 표. virtualize 표(숫자 height)는 auto · cards 여도 표 — cards 와 함께 주면 개발 중에 콘솔로 한 번 알린다. auto 는 첫 그림(서버)에 표와 카드를 둘 다 그려 CSS 로 하나만 보이고, 화면이 뜬 뒤 안 보이는 쪽을 뺀다" },
  { name: 'virtualize', type: 'boolean', default: 'false', description: 'height 를 숫자로 줄 때만 — 보이는 행과 위아래 6행만 그린다. 늘 표로 그린다(layout 이 cards 여도). 겉모양 · 키보드는 그대로이고 표에 전체 행 수(aria-rowcount), 행마다 몇 번째인지(aria-rowindex)를 단다' },
];

const barProps: PropRow[] = [
  { name: 'count', type: 'number', required: true, description: '고른 개수. 0 이면 숨는다' },
  { name: 'onClear', type: '() => void', required: true, description: '선택 해제' },
  { name: 'children', type: 'ReactNode', required: true, description: '일괄 작업 버튼' },
  { name: 'countLabel', type: '(n) => string', default: 'n개 선택됨', description: '개수 문구 (폭 고정 칸)' },
];

export default function DataTablePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { DataTable } from '@tenseigo/ui/backoffice/DataTable';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="stretch"
          description="칩·검색으로 거르고, 머리를 눌러 정렬하고, 왼쪽 칸으로 선택해 일괄 작업을 해 보세요. 표 아래 줄 위치는 한 번도 바뀌지 않습니다."
          code={`<DataTable
  label="장면 목록"
  columns={[
    { key: 'id', header: 'ID', width: 76, sortable: true },
    { key: 'title', header: '장면', sortable: true, cell: (r) => <SceneTitle row={r} /> },  // 폭 없음 = 남은 폭
    { key: 'status', header: '상태', width: 100, sortable: true, cell: (r) => <StatusBadge status={r.status} /> },
    …
  ]}
  rows={visible}
  rowId={(r) => r.id}
  selectable
  selected={selected}
  onSelectedChange={setSelected}
  toolbar={<FilterBar filters={filters} filter={filter} onFilterChange={setFilter} query={query} onQueryChange={setQuery} />}
  bulkActions={(ids, clear) => <Button size="sm" onClick={() => publish(ids, clear)}>배포</Button>}
/>`}
        >
          <ScenesTable />
          <p className="text-caption text-text-subtle">표 아래 내용 — 거르고 정렬하고 페이지를 넘겨도 이 줄은 제자리입니다.</p>
        </Example>
      </Section>

      <Section
        title="내용에 맞춘 열 폭"
        description="fit 열은 넘겨받은 모든 행에서 가장 넓은 칸에 맞추고, 행 집합이 바뀔 때만 다시 잽니다. 그래서 정렬·페이지 이동에는 폭이 그대로이고, fitRows 에 필터 전 전체를 주면 걸러도 그대로입니다. maxWidth 를 넘는 칸은 말줄임표로 자르고, 마우스를 올리거나 키보드로 그 행에 오면 전체 글을 툴팁으로 보입니다."
      >
        <Example
          align="stretch"
          description="뜻은 fit + grow 라 남은 폭을 갖고, 기반 어휘는 maxWidth 160 이라 셋째 행이 잘립니다 — 마우스를 올리거나 Tab 으로 행에 와 보세요."
          code={`<DataTable
  label="어휘 목록"
  columns={[
    { key: 'written', header: '표기', fit: true },
    { key: 'reading', header: '읽는 법', fit: true },
    { key: 'gloss', header: '뜻', fit: true, grow: true },          // 남은 폭, 가장 긴 뜻보다는 넓게
    { key: 'kind', header: '종류', fit: true },
    { key: 'term', header: '첫 등장 학기', fit: true },
    { key: 'grewFrom', header: '기반 어휘', fit: true, maxWidth: 160 }, // 넘으면 … + 툴팁
    { key: 'uses', header: '사용 대사 수', fit: true, align: 'end', sortable: true },
  ]}
  rows={shown}
  fitRows={items}  // 필터 전 전체 — 걸러도 폭이 그대로
  rowId={(r) => r.id}
  onRowActivate={open}
/>`}
        >
          <DataTable label="어휘 목록 예시" columns={fitColumns} rows={words} rowId={(r) => r.id} onRowActivate={(r) => toast(`${r.written} 열기`)} pageSize={5} />
        </Example>
        <Example
          align="stretch"
          title="단추가 든 열"
          description="칸 안에 단추·링크가 있는 열은 따로 정하지 않아도 그 단추들보다 좁아지지 않습니다(고정 폭을 줬어도 넓힙니다). 자리가 모자라면 단추를 숨기는 대신 표 안에서 가로로 스크롤합니다. 안에 말줄임을 둔 단추(목소리 ID 같은 기계 값)만 좁으면 잘리고 툴팁으로 봅니다."
          code={`{ key: 'actions', header: '', cell: (a) => (   // 폭을 주지 않아도 단추 셋이 다 보인다
  <span className="flex justify-end gap-1">
    <Button size="sm" variant="ghost">수정</Button>
    <Button size="sm" variant="ghost">임시 비밀번호 재발급</Button>
    <Button size="sm" variant="ghost">비활성화</Button>
  </span>
) }`}
        >
          <DataTable label="계정 예시" columns={accountColumns} rows={accounts} rowId={(a) => a.id} pageSize={3} minWidth={480} />
        </Example>
      </Section>

      <Section
        title="서버에서 나눈 페이지"
        description="행이 많은 목록은 서버가 거르고 페이지를 나눠 지금 페이지만 보냅니다. total 에 거른 행 전체 수를 주면 표는 받은 행을 그대로 그리고 페이지 이동만 알립니다. 페이지·정렬·거르기는 주소에 담아 새로고침·뒤로 가기·주소 공유에도 같은 화면이 나오게 합니다. 열 폭은 fitRows 에 서버가 고른 가장 긴 행 몇 개를 줘서 페이지를 넘겨도 그대로 둡니다."
      >
        <Example
          align="stretch"
          code={`// 서버: ?page=2 → 21–40번째 행과 전체 수
<DataTable label="어휘 목록" columns={columns} rows={pageRows} total={total} page={page} onPageChange={(p) => router.push(\`?page=\${p}\`)} pageSize={20} fitRows={widest} />`}
        >
          <ServerPaged />
        </Example>
      </Section>

      <Section
        title="보기 설정 — 열 선택 · 행 높이"
        description="columnsMenu 를 주면 「표시할 열 선택」 창에서 열을 켜고 끄고, densityToggle 을 주면 「좁게 보기」 로 행 높이를 40 → 32 로 줄입니다(칸 내용이 두 줄인 표는 내용 높이보다 줄지 않습니다). 둘 다 안 주면 표는 이전과 글자 하나까지 같습니다. 고른 값은 부모가 받아 저장하고 다시 넘깁니다."
      >
        <Example
          align="stretch"
          description="오른쪽 위 두 단추를 눌러 보세요. 열을 다 끄려 해도 마지막 한 열은 꺼지지 않습니다."
          code={`const [hidden, setHidden] = useState(saved.hidden);      // 저장해 둔 사용자 설정
const [density, setDensity] = useState(saved.density);

<DataTable
  label="어휘 목록"
  columns={columns}
  rows={rows}
  rowId={(r) => r.id}
  columnsMenu
  hiddenColumns={hidden}
  onHiddenColumnsChange={(keys) => { setHidden(keys); save({ hidden: keys }); }}
  densityToggle
  density={density}
  onDensityChange={(d) => { setDensity(d); save({ density: d }); }}
/>`}
        >
          {/* 열을 끄고 행 높이를 바꾸는 게 이 단추들의 일이다 — 스모크의 들썩임 검사에서 뺀다 */}
          <div data-smoke-dynamic className="w-full">
            <ViewSettings />
          </div>
        </Example>
      </Section>

      <Section
        title="넉넉하게 — 두 줄 칸 게시판형 목록"
        description="제목 아래 작은 글씨 한 줄(사람 · 언어 · 개수 같은 덧붙임)을 붙이는 목록은 defaultDensity 를 relaxed 로 주어 행을 56 으로 둡니다. 행마다 높이를 바꾸지 않고 표 전체를 한 높이로 맞춰야 훑어보기 쉽고, 보이는 행만 그리기 · 키보드 이동도 그대로 됩니다. 긴 제목은 늘어나지 않고 말줄임표로 자릅니다. 오른쪽 끝 동작 열은 머리 글자 없이 Button 과 「더 보기」 Menu 를 조합합니다."
      >
        <Example
          align="stretch"
          description="「좁게 보기」 를 눌렀다 끄면 56 으로 돌아옵니다."
          code={`<DataTable
  label="장면 목록"
  columns={[
    { key: 'title', header: '장면', cell: (r) => (
      <>
        <span className="block truncate text-label font-medium">{r.ko}</span>
        <span className="block truncate text-caption text-text-muted">{r.ja} · {r.term} · 대사 {r.lines}줄</span>
      </>
    ) },
    { key: 'status', header: '상태', fit: true, cell: (r) => <StatusBadge status={r.status} /> },
    { key: 'id', header: 'ID', fit: true, cell: (r) => <span className="font-mono text-caption">{r.id}</span> },
    { key: 'actions', header: '', cell: (r) => (
      <span className="flex justify-end gap-1">
        <Button size="sm" variant="secondary" leadingIcon={PenLine}>편집</Button>
        <Menu label="더 보기" items={items} onSelect={act}
          trigger={(p) => <IconButton {...p} size="sm" label="더 보기" icon={Ellipsis} variant="ghost" />} />
      </span>
    ) },
  ]}
  rows={rows}
  rowId={(r) => r.id}
  defaultDensity="relaxed"
  densityToggle
  toolbar={<FilterBar filters={filters} filter={filter} onFilterChange={setFilter} query={query} onQueryChange={setQuery} />}
/>`}
        >
          <div data-smoke-dynamic className="w-full">
            <BoardList />
          </div>
        </Example>
      </Section>

      <Section
        title="좁은 화면 — 카드로"
        description="휴대폰 폭(640 미만)에서는 표 대신 행 하나를 카드 하나로 보입니다. layout 기본값 'auto' 라 따로 정하지 않아도 되고, 640 이상에서는 지금과 같은 표입니다. 카드 맨 위에는 제목 열, 그 아래에는 「머리 글자 · 값」 줄, 맨 아래 오른쪽에는 동작 열이 놓입니다. 열마다 card 로 자리를 바꾸거나 카드에서만 숨길 수 있습니다. 선택 · 일괄 작업 · 페이지 이동 · 빈 안내는 표와 같습니다. 카드에는 머리 줄이 없어 정렬을 바꿀 수 없고, 지금 정렬이 그대로 적용됩니다. 보이는 행만 그리는 표(virtualize)는 휴대폰에서도 표로 둡니다."
      >
        <Example
          align="stretch"
          description="layout=&quot;cards&quot; 는 화면 폭과 상관없이 늘 카드입니다 — 좁은 옆 패널이나 미리 보기에 씁니다. 왼쪽 위 체크박스로 고르고, 맨 위 「이 페이지 전체 선택」 으로 이 페이지 카드를 한꺼번에 고릅니다. 카드를 누르거나 Enter 로 열면 그 카드의 제목이 강조 글자로 바뀝니다(편집 중). 카드 사이는 ↑↓ 로 옮깁니다."
          code={`<DataTable
  label="장면 목록"
  columns={[
    { key: 'title', header: '장면', cell: (r) => <SceneTitle row={r} /> },  // 첫 열 = 카드 제목
    { key: 'status', header: '상태', fit: true, cell: (r) => <StatusBadge status={r.status} /> },  // 「상태 · 값」 줄
    { key: 'id', header: 'ID', fit: true },
    { key: 'memo', header: '메모', card: 'hidden' },  // 카드에서만 숨김
    { key: 'actions', header: '', cell: (r) => <RowActions row={r} /> },  // 머리가 빈 열 = 카드 아래 동작
  ]}
  rows={rows}
  rowId={(r) => r.id}
  layout="cards"  // 기본 'auto' 는 휴대폰 폭에서만 카드
  selectable selected={selected} onSelectedChange={setSelected}  // 맨 위에 「이 페이지 전체 선택」
  activeRowId={editing} onRowActivate={open}  // 편집 중 카드는 제목이 강조 글자
/>`}
        >
          <div data-smoke-dynamic className="w-full">
            <NarrowCards />
          </div>
        </Example>
      </Section>

      <Section
        title="많은 행 — 보이는 행만 그리기"
        description="수천 행을 페이지 나누기 없이 한 표에 둘 때는 height 에 숫자를 주고 virtualize 를 켭니다. 화면에 보이는 행과 위아래 몇 행만 그리고, 나머지 자리는 같은 높이의 빈 줄로 채워 스크롤 막대가 전체 길이를 그대로 보입니다. 행 높이가 고정이라 굴려도 열 폭과 행 높이가 바뀌지 않습니다."
      >
        <Example
          align="stretch"
          description="행을 눌러 고른 뒤 ↑↓ · Home · End 로 옮겨 보세요. 그리지 않은 행으로 가면 표가 그만큼 굴러가고 그 행에 포커스가 갑니다."
          code={`<DataTable label="장면 5,000개" columns={columns} rows={rows} rowId={(r) => r.id} height={320} virtualize onRowActivate={open} />`}
        >
          <ManyRows />
        </Example>
      </Section>

      <Section title="만들어 쓰는 예" description="새 부품 없이 DataTable 에 SegmentedControl · Button 을 조합합니다.">
        <Example
          align="stretch"
          title="보기 바꾸기 · 저장한 보기"
          description="위 막대의 보기는 거르기 · 정렬 · 표시할 열을 한 묶음으로 바꿉니다. 정렬이나 열을 바꾸면 「보기 저장」이 켜지고, 누르면 지금 상태가 새 보기로 붙습니다. 보기 목록과 고른 보기는 사용자 설정(또는 주소)에 저장해 다음 방문에도 같은 화면을 엽니다."
          code={`const view = views.find((v) => v.id === viewId);

<DataTable
  label="장면 목록"
  columns={columns}
  rows={view.status === 'all' ? rows : rows.filter((r) => r.status === view.status)}
  rowId={(r) => r.id}
  sort={sort} onSortChange={setSort}
  columnsMenu hiddenColumns={hidden} onHiddenColumnsChange={setHidden}
  toolbar={
    <div className="flex min-w-0 flex-1 items-center gap-2">
      <SegmentedControl label="보기" options={views.map((v) => ({ value: v.id, label: v.label }))} value={viewId} onValueChange={pick} />
      <Button size="sm" variant="ghost" leadingIcon={BookmarkPlus} disabled={!changed} onClick={save}>보기 저장</Button>
    </div>
  }
/>`}
        >
          <div data-smoke-dynamic className="w-full">
            <SavedViews />
          </div>
        </Example>
      </Section>

      <Section title="상태" description="빈 상태와 불러오는 중도 같은 높이를 씁니다. 그래서 결과가 0개가 되거나 다시 불러와도 아래 내용이 들썩이지 않습니다.">
        <Example align="stretch" title="빈 상태" code={`<DataTable label="장면 목록" columns={columns} rows={[]} rowId={(r) => r.id} empty="「実験」에 맞는 장면이 없어요" pageSize={4} />`}>
          <DataTable label="빈 장면 목록" columns={columns} rows={[]} rowId={(r) => r.id} empty="「実験」에 맞는 장면이 없어요" pageSize={4} minWidth={640} />
        </Example>
        <Example align="stretch" title="불러오는 중" code={`<DataTable label="장면 목록" columns={columns} rows={rows} rowId={(r) => r.id} loading pageSize={4} />`}>
          <DataTable label="불러오는 장면 목록" columns={columns} rows={initialScenes} rowId={(r) => r.id} loading pageSize={4} minWidth={640} />
        </Example>
        <Example align="stretch" title="짧은 표 — 행만큼 늘어나기" description="height='auto' 는 페이지를 나누지 않고 행만큼 늘다가 maxHeight(기본: 머리 + 12행, 창 높이의 70% 이하)를 넘으면 안에서 스크롤합니다. maxHeight='none' 이면 모든 행을 펼칩니다. 행이 없으면 빈 안내가 다 보이는 높이를 갖습니다 — 높이를 손으로 계산해 넘기지 않습니다." code={`<DataTable label="캐릭터 파일" columns={columns} rows={rows} rowId={(r) => r.id} height="auto" />`}>
          <div className="flex flex-col gap-3">
            <DataTable label="장면 세 개" columns={columns} rows={initialScenes.slice(0, 3)} rowId={(r) => r.id} height="auto" minWidth={640} />
            <DataTable label="빈 짧은 표" columns={columns} rows={[]} rowId={(r) => r.id} height="auto" empty="캐릭터 공장이 만든 파일을 업로드해 주세요." minWidth={640} />
          </div>
        </Example>
        <Example align="stretch" title="머리 고정 — 높이 안에서 스크롤" description="height 에 숫자를 주면 그 높이로 고정하고 안에서 스크롤합니다. 높이가 꼭 정해져야 하는 화면에만 씁니다(보통은 height='auto')." code={`<DataTable label="장면 전체" columns={columns} rows={rows} rowId={(r) => r.id} height={280} />`}>
          <DataTable label="장면 전체" columns={columns} rows={initialScenes} rowId={(r) => r.id} height={280} minWidth={640} />
        </Example>
      </Section>

      <Section title="BulkActionBar" description="선택한 개수 · 작업 버튼 · 선택 해제. DataTable 은 이 바를 위 막대에 겹쳐 띄우고, 따로 쓸 때는 자리를 직접 잡아 줍니다. 개수 칸은 폭이 고정이라 9개 → 10개가 되어도 버튼이 움직이지 않습니다. 넓은 화면에서 버튼이 많으면 막대 안에서 가로로 굴리고, 휴대폰 폭(640 미만)에서는 작업 버튼이 아래 줄로 내려가 줄을 바꿉니다(DataTable 위 막대도 그만큼 높아집니다).">
        <Example align="stretch" code={`<BulkActionBar count={3} onClear={clear}>\n  <Button size="sm" variant="secondary">검수 요청</Button>\n  <Button size="sm">배포</Button>\n</BulkActionBar>`}>
          <div className="h-12 overflow-hidden rounded-md max-sm:h-auto">
            <BulkActionBar count={3} onClear={() => toast('선택을 해제했어요')} className="h-full max-sm:h-auto">
              <Button size="sm" variant="secondary" leadingIcon={ClipboardCheck} onClick={() => toast('3개 장면의 검수를 요청했어요')}>
                검수 요청
              </Button>
              <Button size="sm" leadingIcon={Send} onClick={() => toast('3개 장면을 배포했어요')}>
                배포
              </Button>
            </BulkActionBar>
          </div>
        </Example>
      </Section>

      <Section title="속성">
        <PropsTable props={tableProps} />
        <p className="mt-6 mb-2 font-mono text-[13px] font-semibold">BulkActionBar</p>
        <PropsTable props={barProps} />
      </Section>

      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            'Tab 으로 표에 들어오면 ↑↓ · Home · End 로 행을 옮기고, Enter 로 열고, Space 로 고릅니다. 행은 하나만 Tab 순서에 있습니다 (나머지는 화살표로).',
            '정렬 머리는 버튼이고 th 에 aria-sort 가 붙습니다. 선택 칸은 체크박스, 머리 칸은 「이 페이지 전체 선택」(일부만 선택했으면 중간 상태).',
            '일괄 작업 바는 도구 막대(Toolbar)입니다 — Tab 멈춤은 하나이고 버튼 사이는 ←→ · Home · End 로 옮깁니다. 고른 개수는 aria-live 로 읽어 줍니다. 숨었을 때는 inert 라 Tab 이 들어가지 않습니다.',
            '행 구분선·선택 표시는 그림자와 바탕색이라 폭·높이를 바꾸지 않습니다. 빈 행은 aria-hidden.',
            '잘린 칸은 마우스를 올리면(0.5초) 그 칸 위에, 키보드로 행에 오면 첫 잘린 칸 위에 전체 글을 Tooltip 으로 보입니다(여럿이면 「머리: 글」). Esc 로 닫힙니다. 글은 칸에 그대로 있어 화면 읽기 프로그램은 잘리지 않은 글을 읽습니다.',
            '머리 글자와 단추는 잘리지 않습니다 — 열 폭이 머리 글자 + 정렬 표시, 칸 안의 단추·링크보다 좁아지지 않습니다.',
            'virtualize 표는 그린 행만 DOM 에 있으므로 표에 전체 행 수(aria-rowcount)와 행마다 몇 번째인지(aria-rowindex)를 달아 읽기 프로그램이 「1,000행 중 37행」처럼 읽습니다. ↑↓ 로 그리지 않은 행에 가면 표가 굴러간 뒤 그 행에 포커스가 갑니다.',
            '카드(좁은 화면 · layout="cards")는 이름이 붙은 목록(ul)이고 카드 하나가 목록 항목(li)입니다. 표처럼 카드 하나만 Tab 순서에 있고 ↑↓ · Home · End 로 옮기며, Enter 로 열고 Space 로 고릅니다. 선택 체크박스는 표와 같은 이름(「S01 선택」)이고, 맨 위 「이 페이지 전체 선택」 은 일부만 고르면 표 머리처럼 「일부 선택」 상태가 됩니다. 고른 카드와 편집 중인 카드는 바탕색(accent-soft)으로 보이고, 편집 중인 카드는 제목이 강조 글자이며 aria-current 로 알립니다. 포커스가 간 카드는 제목 칸 글로 읽힙니다(aria-labelledby). 카드 안 단추 · 링크 · 체크박스를 누르면 카드는 열리지 않습니다.',
            '「표시할 열 선택」 은 대화상자 팝오버(aria-haspopup="dialog") 안의 체크 상자 묶음입니다. 남은 한 열의 체크 상자는 꺼져 있어 표가 비지 않습니다. 「좁게 보기」 는 켜고 끄는 단추(aria-pressed)입니다.',
          ]}
        />
      </Section>
    </>
  );
}
