'use client';
// 관리 화면 목록 — 화면 머리 + 필터 막대 + 표. 행을 누르면 상세 화면으로 간다. AdminLayout 안에 둔다.
// 놓는 곳: 앱의 부품 폴더(예: components/admin/ListScreen.tsx). 아이콘은 lucide-react — 앱에 없으면 개발자에게 `pnpm add lucide-react` 를 부탁한다.
// Next App Router — app/admin/notices/page.tsx(서버에서 불러오기) + 같은 폴더 Client.tsx:
//   // page.tsx
//   import { Client } from './Client';
//   export default async function Page() {
//     return <Client notices={await getNotices()} />; // getNotices = 앱의 불러오기
//   }
//   // Client.tsx
//   'use client';
//   import { useRouter } from 'next/navigation';
//   import { ListScreen, type Notice } from '@/components/admin/ListScreen';
//   export function Client({ notices }: { notices: Notice[] }) {
//     const router = useRouter();
//     return <ListScreen notices={notices} navigate={router.push} />;
//   }
// 바꿀 곳: BASE · COLUMNS · STATUSES · 제목과 버튼 이름. 데이터는 notices 로 받는다(SAMPLE_NOTICES 는 문서 미리보기용 견본)
import { Button } from '@tenseigo/ui/actions/Button';
import { ThemeToggle } from '@tenseigo/ui/actions/ThemeToggle';
import { AdminPage } from '@tenseigo/ui/backoffice/AdminShell';
import { DataTable, type DataTableColumn } from '@tenseigo/ui/backoffice/DataTable';
import { FilterBar } from '@tenseigo/ui/backoffice/FilterBar';
import { PageHeader } from '@tenseigo/ui/backoffice/PageHeader';
import { StatusBadge, type ContentStatus } from '@tenseigo/ui/backoffice/StatusBadge';
import { EmptyState } from '@tenseigo/ui/feedback/EmptyState';
import { resolveUiText } from '@tenseigo/ui/lib/uiText';
import { Breadcrumb } from '@tenseigo/ui/navigation/Breadcrumb';
import { Plus, Search } from 'lucide-react';
import { useState } from 'react';

const BASE = '/admin/notices';
// 화면 언어 — 상태 배지와 필터 칩이 같은 사전(StatusBadge 의 이름)을 쓴다
const LOCALE = 'ko';
const STATUS_NAME = resolveUiText(LOCALE).status;

export interface Notice {
  id: string;
  title: string;
  status: ContentStatus;
  author: string;
  /** 날짜는 서버가 만든 글자를 그대로 쓴다 */
  updated: string;
}

/** 견본 — 문서 미리보기용. 앱에서는 불러온 목록을 notices 로 넘긴다 */
export const SAMPLE_NOTICES: Notice[] = [
  { id: 'n-1042', title: '12월 정기 점검 안내', status: 'ready', author: 'Mina Kim', updated: '2026-12-14' },
  { id: 'n-1041', title: '겨울 방학 이벤트', status: 'published', author: 'Jun Park', updated: '2026-12-10' },
  { id: 'n-1040', title: '개인정보 처리방침 변경 안내', status: 'published', author: 'Mina Kim', updated: '2026-12-02' },
  { id: 'n-1039', title: '새 학기 장면 추가', status: 'draft', author: 'Sora Lee', updated: '2026-11-28' },
  { id: 'n-1038', title: '추석 연휴 고객센터 운영', status: 'off', author: 'Jun Park', updated: '2026-09-20' },
];

const COLUMNS: DataTableColumn<Notice>[] = [
  { key: 'title', header: '제목', grow: true, fit: true, sortable: true },
  { key: 'status', header: '상태', fit: true, cell: (r) => <StatusBadge status={r.status} locale={LOCALE} /> },
  { key: 'author', header: '작성자', fit: true },
  { key: 'updated', header: '수정일', fit: true, sortable: true },
];

/** 상태 필터 칩 — 이름은 배지와 같은 사전에서 */
const STATUSES: ContentStatus[] = ['draft', 'ready', 'published', 'off'];

export interface ListScreenProps {
  /** 화면 옮기기 — Next 는 useRouter().push */
  navigate: (href: string) => void;
  notices: Notice[];
  /** 본문(main)의 id (기본 main) */
  mainId?: string;
}

export function ListScreen({ navigate, notices, mainId }: ListScreenProps) {
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const rows = notices.filter((n) => (filter === 'all' || n.status === filter) && n.title.includes(query.trim()));
  const filters = [
    { value: 'all', label: '전체', count: notices.length },
    ...STATUSES.map((s) => ({ value: s, label: STATUS_NAME[s], count: notices.filter((n) => n.status === s).length })),
  ];

  return (
    <AdminPage mainId={mainId} breadcrumb={<Breadcrumb items={[{ label: '공지' }]} />} actions={<ThemeToggle size="sm" />}>
      <PageHeader
        title="공지"
        description={`공지 ${notices.length}개. 고칠 공지를 선택해 주세요.`}
        actions={
          <Button leadingIcon={Plus} onClick={() => navigate(`${BASE}/new`)}>
            공지 추가
          </Button>
        }
      />
      {/* 행이 많아 서버에서 나누면 height 를 빼고 total · page · onPageChange 를 준다 */}
      <DataTable
        label="공지 목록"
        columns={COLUMNS}
        rows={rows}
        fitRows={notices}
        rowId={(r) => r.id}
        height="auto"
        onRowActivate={(r) => navigate(`${BASE}/${r.id}`)}
        empty={<EmptyState size="sm" icon={Search} title="조건에 맞는 공지가 없어요" />}
        toolbar={<FilterBar filters={filters} filter={filter} onFilterChange={setFilter} query={query} onQueryChange={setQuery} placeholder="제목 검색" />}
      />
    </AdminPage>
  );
}
