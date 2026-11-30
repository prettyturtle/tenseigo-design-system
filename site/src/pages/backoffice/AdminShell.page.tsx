import { ThemeToggle } from '@tenseigo/ui/actions/ThemeToggle';
import { AdminMenuButton, AdminShell } from '@tenseigo/ui/backoffice/AdminShell';
import { DataTable, type DataTableColumn } from '@tenseigo/ui/backoffice/DataTable';
import { FilterBar } from '@tenseigo/ui/backoffice/FilterBar';
import { PageHeader as ScreenHeader } from '@tenseigo/ui/backoffice/PageHeader';
import { StatCard } from '@tenseigo/ui/backoffice/StatCard';
import { Avatar } from '@tenseigo/ui/data-display/Avatar';
import { DeviceFrame } from '@tenseigo/ui/data-display/DeviceFrame';
import { Brand } from '@tenseigo/ui/marketing/Brand';
import { Breadcrumb } from '@tenseigo/ui/navigation/Breadcrumb';
import { Sidebar, type SidebarSection } from '@tenseigo/ui/navigation/Sidebar';
import { Link } from '@tanstack/react-router';
import { BarChart3, Clapperboard, FileAudio, Flag, Home, Settings, Users } from 'lucide-react';
import { useState } from 'react';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'AdminShell',
  category: 'backoffice',
  order: 0.4,
  description: '백오피스 화면 틀 — 넓으면 왼쪽 옆 메뉴 칸 + 본문, 좁으면(1024 미만) 메뉴를 숨기고 머리 막대의 ☰ 단추로 왼쪽 서랍에서 엽니다.',
  status: 'beta',
  isNew: true,
};

const props: PropRow[] = [
  { name: 'sidebar', type: 'ReactNode', required: true, description: '옆 메뉴 — 보통 Sidebar. 넓으면 왼쪽 칸(sidebar.width 240)에, 좁으면 서랍 안에 같은 것을 그린다' },
  { name: 'children', type: 'ReactNode', description: '본문 칸 — 보통 <main>. 머리 막대 맨 앞에 AdminMenuButton 을 둔다. 틀은 화면에 고정이라 본문을 굴리는 칸(min-h-0 flex-1 overflow-y-auto)은 쓰는 쪽이 만든다' },
  { name: 'contained', type: 'boolean', default: 'false', description: '화면 대신 부모 칸에 맞춘다 — 문서 미리보기 · 휴대폰 틀 안. 서랍도 그 칸 안에 뜬다' },
  { name: 'className', type: 'string', description: '틀(가장 바깥 칸)에 더할 클래스. 기본은 화면 전체(fixed inset-0)' },
];

const menuProps: PropRow[] = [
  { name: 'label', type: 'string', default: "'메뉴 열기'", description: '읽어 주는 이름 — 기본은 공유 문구 사전(일본어 화면은 「メニューを開く」)' },
  { name: 'size · variant · className', type: 'IconButton 과 같음', description: '머리 막대 높이에 맞춘다(보통 size="sm")' },
];

const SECTIONS: SidebarSection[] = [
  { id: 'main', items: [{ id: 'home', label: '홈', icon: Home }] },
  {
    id: 'content',
    label: '콘텐츠',
    items: [
      { id: 'scenes', label: '장면', icon: Clapperboard, count: 128 },
      { id: 'audio', label: '음성', icon: FileAudio, count: '실패 2', countTone: 'danger' },
      { id: 'reports', label: '신고', icon: Flag, count: 3 },
    ],
  },
  {
    id: 'ops',
    label: '운영',
    items: [
      { id: 'users', label: '사용자', icon: Users },
      { id: 'stats', label: '통계', icon: BarChart3 },
      { id: 'settings', label: '설정', icon: Settings },
    ],
  },
];

const LABEL: Record<string, string> = Object.fromEntries(SECTIONS.flatMap((s) => s.items.map((i) => [i.id, i.label])));

/** 문서용 틀 — 실제 앱의 레이아웃(옆 메뉴) + 화면마다의 머리 막대(Frame)를 한 칸에 줄여 놓았다 */
function Demo() {
  const [value, setValue] = useState('scenes');
  return (
    <AdminShell
      contained
      sidebar={
        <Sidebar
          className="h-full border-r border-border"
          sections={SECTIONS}
          value={value}
          onChange={setValue}
          header={<Brand size="sm" suffix="백오피스" />}
          footer={
            <div className="flex items-center gap-2 px-2 py-1">
              <Avatar name="Mina Kim" size="sm" tone="neutral" decorative />
              <span className="truncate text-[13px] font-semibold">Mina Kim</span>
            </div>
          }
        />
      }
    >
      <div className="flex min-h-0 min-w-0 flex-col bg-bg">
        <header className="flex h-13 shrink-0 items-center gap-3 border-b border-border bg-surface px-4 @min-[1024px]/shell:px-5">
          <AdminMenuButton size="sm" className="-ml-1" />
          <Breadcrumb label="현재 위치" items={[{ label: '콘텐츠' }, { label: LABEL[value] ?? '' }]} />
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle size="sm" />
          </div>
        </header>
        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-4 pt-5 pb-10 @min-[1024px]/shell:px-6" data-scroll-region="y">
          <h3 className="text-headline font-semibold">{LABEL[value]}</h3>
          <p className="text-body text-text-muted">좁은 틀에서는 옆 메뉴가 숨고 머리 막대 앞에 ☰ 단추가 생깁니다. 단추를 눌러 서랍을 열고, 메뉴를 고르면 서랍이 닫히고 이 칸이 바뀝니다.</p>
        </div>
      </div>
    </AdminShell>
  );
}

interface SceneRow {
  id: string;
  title: string;
  status: string;
  updated: string;
}

const ROWS: SceneRow[] = [
  { id: 'sc-0312', title: '첫 등교', status: '편집 중', updated: '2026-11-29' },
  { id: 'sc-0313', title: '동아리 고르기', status: '원어민 검수', updated: '2026-11-28' },
  { id: 'sc-0314', title: '점심시간', status: '배포됨', updated: '2026-11-27' },
  { id: 'sc-0315', title: '하굣길', status: '초안', updated: '2026-11-26' },
];

const COLUMNS: DataTableColumn<SceneRow>[] = [
  { key: 'id', header: '장면 ID', fit: true },
  { key: 'title', header: '제목', grow: true },
  { key: 'status', header: '상태', fit: true },
  { key: 'updated', header: '수정일', fit: true },
];

function FullDemo() {
  const [value, setValue] = useState('scenes');
  const [filter, setFilter] = useState('all');
  const rows = filter === 'all' ? ROWS : ROWS.filter((r) => r.status === filter);
  return (
    <AdminShell
      contained
      sidebar={
        <Sidebar className="h-full border-r border-border" sections={SECTIONS} value={value} onChange={setValue} header={<Brand size="sm" suffix="백오피스" />} />
      }
    >
      <main className="flex min-h-0 min-w-0 flex-col bg-bg">
        <header className="flex h-13 shrink-0 items-center gap-3 border-b border-border bg-surface px-4 @min-[1024px]/shell:px-5">
          <AdminMenuButton size="sm" className="-ml-1" />
          <Breadcrumb label="현재 위치" items={[{ label: '콘텐츠' }, { label: LABEL[value] ?? '' }]} />
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle size="sm" />
          </div>
        </header>
        <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pt-5 pb-10 @min-[1024px]/shell:px-6" data-scroll-region="y">
          <ScreenHeader title="장면 목록" description="장면 128개. 고치려는 장면을 골라 편집기로 들어갑니다." />
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,calc(var(--spacing)*45)),1fr))] gap-3">
            <StatCard label="전체 장면" value={128} />
            <StatCard label="검수 대기" value={12} delta={-3} deltaUnit="" deltaLabel="지난주 대비" invert />
            <StatCard label="배포됨" value={96} delta={4} deltaUnit="" deltaLabel="지난주 대비" />
          </div>
          <DataTable
            label="장면 목록"
            columns={COLUMNS}
            rows={rows}
            rowId={(r) => r.id}
            height="auto"
            toolbar={
              <FilterBar
                filters={[{ value: 'all', label: '전체' }, { value: '편집 중', label: '편집 중' }, { value: '배포됨', label: '배포됨' }]}
                filter={filter}
                onFilterChange={setFilter}
              />
            }
          />
        </div>
      </main>
    </AdminShell>
  );
}

const FULL_CODE = `import { ThemeToggle } from '@tenseigo/ui/actions/ThemeToggle';
import { AdminMenuButton, AdminShell } from '@tenseigo/ui/backoffice/AdminShell';
import { DataTable } from '@tenseigo/ui/backoffice/DataTable';
import { FilterBar } from '@tenseigo/ui/backoffice/FilterBar';
import { PageHeader } from '@tenseigo/ui/backoffice/PageHeader';
import { StatCard } from '@tenseigo/ui/backoffice/StatCard';
import { Brand } from '@tenseigo/ui/marketing/Brand';
import { Breadcrumb } from '@tenseigo/ui/navigation/Breadcrumb';
import { Sidebar } from '@tenseigo/ui/navigation/Sidebar';

// app/admin/layout.tsx
<AdminShell sidebar={<Sidebar className="h-full border-r border-border" sections={sections} value={current} header={<Brand size="sm" suffix="백오피스" />} />}>
  <main id="main" className="flex min-h-0 min-w-0 flex-col bg-bg">{children}</main>
</AdminShell>

// app/admin/scenes/page.tsx — 머리 막대 + 굴러가는 본문
<>
  <header className="flex h-13 shrink-0 items-center gap-3 border-b border-border bg-surface px-4 @min-[1024px]/shell:px-5">
    <AdminMenuButton size="sm" className="-ml-1" />
    <Breadcrumb items={[{ label: '콘텐츠' }, { label: '장면' }]} />
    <div className="ml-auto flex items-center gap-2"><ThemeToggle size="sm" /></div>
  </header>
  {/* 본문 스크롤은 쓰는 쪽이 정한다 — 이 칸이 없으면 긴 화면 아래가 잘린다 */}
  <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pt-5 pb-10 @min-[1024px]/shell:px-6">
    <PageHeader title="장면 목록" description="장면 128개. 고치려는 장면을 골라 편집기로 들어갑니다." />
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,calc(var(--spacing)*45)),1fr))] gap-3">
      <StatCard label="전체 장면" value={128} />
      <StatCard label="검수 대기" value={12} delta={-3} deltaUnit="" deltaLabel="지난주 대비" invert />
      <StatCard label="배포됨" value={96} delta={4} deltaUnit="" deltaLabel="지난주 대비" />
    </div>
    <DataTable
      label="장면 목록"
      columns={columns}
      rows={rows}
      rowId={(r) => r.id}
      height="auto"
      toolbar={<FilterBar filters={filters} filter={filter} onFilterChange={setFilter} />}
    />
  </div>
</>`;

export default function AdminShellPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { AdminShell, AdminMenuButton } from '@tenseigo/ui/backoffice/AdminShell';" />
      <AdminNote />
      <Section title="본문 스크롤과 로고">
        <A11yNotes
          items={[
            <>
              AdminShell 은 화면에 고정(fixed inset-0)이라 문서가 굴러가지 않습니다. <b>본문 스크롤은 쓰는 쪽이 정합니다</b> — 머리 막대 아래에 본문을 굴리는 칸(min-h-0 flex-1 overflow-y-auto)을 두세요. 이 칸이 없으면 긴 화면 아래가 잘리고 굴러가지 않습니다.
            </>,
            <>
              옆 메뉴 머리의 로고는{' '}
              <Link to="/$category/$slug" params={{ category: 'marketing', slug: 'brand' }} className="font-semibold text-accent-strong underline underline-offset-4">
                Brand
              </Link>
              (size=&quot;sm&quot;, suffix 로 「백오피스」)를 씁니다. 아래 예제 코드에 둘 다 들어 있습니다.
            </>,
          ]}
        />
      </Section>
      <Section title="예제">
        <Example
          title="좁은 화면 — 휴대폰(390)"
          description="옆 메뉴 칸이 없고, 머리 막대의 ☰ 로 왼쪽 서랍을 엽니다. 메뉴를 고르거나, 서랍 오른쪽 막을 누르거나, Esc 를 누르면 닫힙니다."
          code={`// app/admin/layout.tsx — 화면 전체에 깐다 (넓으면 옆 메뉴 칸, 좁으면 서랍)
<AdminShell sidebar={<Sidebar className="h-full border-r border-border" sections={sections} value={current} header={<Brand />} />}>
  <main id="main" className="flex min-h-0 min-w-0 flex-col">
    {/* 화면마다의 머리 막대 — 맨 앞에 ☰ 단추 (넓으면 숨고, 셸 밖이면 그리지 않는다) */}
    <header className="flex h-13 shrink-0 items-center gap-3 border-b border-border bg-surface px-4 @min-[1024px]/shell:px-5">
      <AdminMenuButton size="sm" className="-ml-1" />
      <Breadcrumb items={crumb} />
      <div className="ml-auto flex items-center gap-2"><ThemeToggle size="sm" /></div>
    </header>
    {/* 본문 스크롤 칸 — 이 칸이 없으면 긴 화면 아래가 잘리고 굴러가지 않는다 */}
    <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-5 pb-10 @min-[1024px]/shell:px-6">{children}</div>
  </main>
</AdminShell>`}
        >
          <DeviceFrame height={560} scroll="none">
            <Demo />
          </DeviceFrame>
        </Example>
        <Example
          align="stretch"
          title="넓은 화면 — 1024 이상"
          description="틀의 폭이 1024(breakpoint.lg) 이상이면 옆 메뉴가 왼쪽 칸(240)에 늘 있고 ☰ 단추는 숨습니다. 미리보기 칸은 가로로 밀어 보세요."
          code={`// 좁은 화면에서만 바꾸는 여백은 틀의 이름(shell)으로 — 넓은 화면 모양은 그대로
<div className="px-4 @min-[1024px]/shell:px-6">…</div>`}
        >
          <DeviceFrame device="browser" size="lg" url="admin.tenseigo.app" height={480}>
            <div className="h-full w-(--breakpoint-lg)">
              <Demo />
            </div>
          </DeviceFrame>
        </Example>
        <Example
          align="stretch"
          title="한 화면 전체 — 옆 메뉴 + 머리 막대 + 화면 머리 + 굴러가는 본문"
          description="AdminShell · Sidebar(머리에 Brand) · 머리 막대 · PageHeader · 본문(StatCard 와 FilterBar + DataTable)을 한 화면으로 짠 모양입니다. 본문 칸만 굴러가고 머리 막대는 위에 남습니다."
          code={FULL_CODE}
        >
          <DeviceFrame device="browser" size="lg" url="admin.tenseigo.app/scenes" height={560}>
            <div className="h-full w-(--breakpoint-lg)">
              <FullDemo />
            </div>
          </DeviceFrame>
        </Example>
      </Section>
      <Section title="속성 — AdminShell">
        <PropsTable props={props} />
      </Section>
      <Section title="속성 — AdminMenuButton">
        <PropsTable props={menuProps} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            '넓음 · 좁음은 화면이 아니라 틀의 폭(컨테이너 쿼리, 이름 shell)으로 가릅니다. 화면 전체에 깔면 틀 폭이 곧 화면 폭이라 결과가 같고, 휴대폰 틀 미리보기 안에서도 좁은 모양이 나옵니다. 기준은 1024px(breakpoint.lg)이고 rem 이 아닌 px 라 브라우저 글자 크기 설정을 바꿔도 화면 breakpoint 와 같은 곳에서 갈립니다 — 좁은 화면만 바꾸는 여백도 @min-[1024px]/shell: 로 씁니다.',
            '서랍은 서버 첫 그림에 없고, 메뉴 칸 · ☰ 단추 중 무엇을 보일지는 CSS 로만 정합니다 — 서버와 첫 화면이 같아 하이드레이션 오류가 없습니다.',
            '☰ 단추는 「메뉴 열기」로 읽히고 aria-haspopup="dialog" · aria-expanded 로 서랍이 열렸는지 알립니다. 서랍(Sheet side="left")이 열리면 초점이 서랍 안으로 가고, 닫히면 ☰ 단추로 돌아옵니다.',
            '서랍 안에서 링크나 메뉴 항목을 누르면 서랍이 닫힙니다. 무언가를 펼치는 단추(aria-haspopup · aria-expanded), 켜고 끄는 단추(aria-pressed · 스위치), 누를 수 없는 항목은 그대로 두고, ⌘ · Ctrl · Shift 를 누른 채 클릭(새 탭 · 새 창)해도 닫지 않습니다. Esc · 오른쪽 막 누름 · 닫기(×)로도 닫힙니다.',
            '서랍이 열린 채 틀이 넓어지면 저절로 닫힙니다. 이때 ☰ 단추가 숨어 있어 초점을 돌려줄 수 없으므로, 옆 메뉴 칸의 지금 항목(aria-current)으로, 없으면 본문(main)으로 초점을 옮깁니다.',
            '서랍 안의 메뉴는 서랍 바탕을 쓰고, 넓은 화면의 칸 경계선(border-r)은 서랍 가장자리가 대신합니다.',
          ]}
        />
      </Section>
    </>
  );
}
