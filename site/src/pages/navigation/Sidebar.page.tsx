import { IconButton } from '@tenseigo/ui/actions/IconButton';
import { Avatar } from '@tenseigo/ui/data-display/Avatar';
import { Brand } from '@tenseigo/ui/marketing/Brand';
import { Sidebar, type SidebarSection } from '@tenseigo/ui/navigation/Sidebar';
import contract from '@tenseigo/ui/navigation/Sidebar.contract.json';
import { BarChart3, Clapperboard, FileAudio, Flag, Home, PanelLeftClose, PanelLeftOpen, Settings, Users } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Sidebar',
  category: 'navigation',
  order: 4,
  description: '사이트·백오피스의 메뉴. 선택한 항목은 옅은 포인트 바탕(굵기 그대로), 아이콘만 보이는 접힌 막대로 바꿀 수 있습니다.',
  status: 'stable',
};

const SECTIONS: SidebarSection[] = [
  { id: 'main', items: [{ id: 'home', label: '홈', icon: Home }] },
  {
    id: 'content',
    label: '콘텐츠',
    items: [
      { id: 'scenes', label: '장면', icon: Clapperboard, count: 128 },
      { id: 'audio', label: '음성', icon: FileAudio, count: 12 },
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

function AdminDemo() {
  const [value, setValue] = useState('scenes');
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="flex h-[440px] w-full overflow-hidden rounded-lg border border-border bg-bg">
      <Sidebar
        className="shrink-0 border-r border-border"
        sections={SECTIONS}
        value={value}
        onChange={setValue}
        collapsed={collapsed}
        header={<Brand size="sm" wordmark={!collapsed} suffix={collapsed ? undefined : '백오피스'} />}
        footer={
          <div className={collapsed ? 'grid place-items-center' : 'flex items-center gap-2 px-2'}>
            <Avatar name="Mina Kim" size="sm" tone="neutral" decorative />
            {!collapsed && <span className="truncate text-[13px] font-semibold">Mina Kim</span>}
          </div>
        }
      />
      <div className="min-w-0 flex-1 p-4">
        <div className="flex items-center gap-2">
          <IconButton
            label={collapsed ? '메뉴 펼치기' : '메뉴 접기'}
            icon={collapsed ? PanelLeftOpen : PanelLeftClose}
            aria-expanded={!collapsed}
            onClick={() => setCollapsed((c) => !c)}
          />
          <h3 className="min-w-0 flex-1 text-[17px] font-bold">{LABEL[value]}</h3>
        </div>
        <p className="mt-2 text-[14px] leading-[22px] text-text-muted">왼쪽에서 고른 화면이 여기에 옵니다. 접기 버튼을 누르면 아이콘만 남은 64 막대로 바뀌고, 아이콘은 제자리에 있습니다.</p>
      </div>
    </div>
  );
}

export default function SidebarPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Sidebar } from '@tenseigo/ui/navigation/Sidebar';" />

      <Section title="예제">
        <Example
          align="stretch"
          title="백오피스 메뉴"
          description={
            <>
              선택한 항목도 굵기를 바꾸지 않아 이름 폭이 그대로입니다. 접힘 상태(collapsed)도 부모가 가집니다. 옆 메뉴 머리(header)의 로고는{' '}
              <Link to="/$category/$slug" params={{ category: 'marketing', slug: 'brand' }} className="font-semibold text-accent-strong underline underline-offset-4">
                Brand
              </Link>
              를 씁니다. 백오피스 머리는 size=&quot;sm&quot;, 어느 화면인지는 suffix 로 적습니다.
            </>
          }
          code={{
            web: `const [value, setValue] = useState('scenes');
const [collapsed, setCollapsed] = useState(false);
<Sidebar
  sections={[
    { id: 'main', items: [{ id: 'home', label: '홈', icon: Home }] },
    { id: 'content', label: '콘텐츠', items: [
      { id: 'scenes', label: '장면', icon: Clapperboard, count: 128 },
      { id: 'audio', label: '음성', icon: FileAudio, count: 12 },
    ] },
  ]}
  value={value}
  onChange={setValue}
  collapsed={collapsed}
  header={<Brand size="sm" suffix="백오피스" />} // @tenseigo/ui/marketing/Brand
/>`,
            swift: `@State private var value = "scenes"
@State private var collapsed = false

TSidebar(
  sections: [
    TSidebarSection(id: "main", items: [TSidebarItem(id: "home", label: "홈", icon: TIcon.home)]),
    TSidebarSection(id: "content", label: "콘텐츠", items: [
      TSidebarItem(id: "scenes", label: "장면", icon: TIcon.clapperboard, count: 128),
      TSidebarItem(id: "audio", label: "음성", icon: TIcon.fileAudio, count: 12),
    ]),
  ],
  value: $value,
  collapsed: collapsed,
  header: { TBrand(size: .sm, suffix: "백오피스") }
)`,
            kotlin: `var value by remember { mutableStateOf("scenes") }
var collapsed by remember { mutableStateOf(false) }

TSidebar(
  sections = listOf(
    TSidebarSection(id = "main", items = listOf(TSidebarItem(id = "home", label = "홈", icon = TIcons.Home))),
    TSidebarSection(id = "content", label = "콘텐츠", items = listOf(
      TSidebarItem(id = "scenes", label = "장면", icon = TIcons.Clapperboard, count = 128),
      TSidebarItem(id = "audio", label = "음성", icon = TIcons.FileAudio, count = 12),
    )),
  ),
  value = value,
  onChange = { value = it },
  collapsed = collapsed,
  header = { TBrand(size = TBrandSize.Sm, suffix = "백오피스") },
)`,
          }}
        >
          <AdminDemo />
        </Example>
      </Section>

      <Section
        title="변형과 상태"
        description={
          <>
            화면 너비가 좁으면(태블릿 세로) 접힌 막대를 씁니다. 백오피스의 좁은 화면(1024 미만)에서는{' '}
            <Link to="/$category/$slug" params={{ category: 'backoffice', slug: 'admin-shell' }} className="font-semibold text-accent-strong underline underline-offset-4">
              AdminShell
            </Link>
            이 옆 메뉴를 숨기고 ☰ 단추로 왼쪽 서랍에서 엽니다.
          </>
        }
      >
        <VariantGrid columns={2}>
          <Variant label="펼침" note="폭 240">
            <Sidebar className="rounded-md border border-border" sections={SECTIONS.slice(0, 2)} defaultValue="audio" />
          </Variant>
          <Variant label="접힘" note="collapsed — 폭 64, 이름은 읽기용으로 남음">
            <Sidebar className="rounded-md border border-border" sections={SECTIONS.slice(0, 2)} defaultValue="audio" collapsed />
          </Variant>
          <Variant label="주의 개수 · 아직 쓸 수 없는 메뉴" note="countTone=danger · disabled + hint · 묶음 badge">
            <Sidebar
              className="rounded-md border border-border"
              defaultValue="scenes"
              sections={[
                {
                  id: 'content',
                  label: '콘텐츠',
                  items: [
                    { id: 'scenes', label: '장면', icon: Clapperboard, count: '1,240' },
                    { id: 'audio', label: '음성', icon: FileAudio, count: '실패 2', countTone: 'danger' },
                  ],
                },
                {
                  id: 'ops',
                  label: '운영',
                  badge: '2차 · 출시 전',
                  items: [
                    { id: 'users', label: '사용자', icon: Users, disabled: true, hint: '출시 전 공개 — 지금은 쓸 수 없어요' },
                    { id: 'reports', label: '신고', icon: Flag, disabled: true, hint: '출시 전 공개 — 지금은 쓸 수 없어요' },
                  ],
                },
              ]}
            />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/navigation/Sidebar.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
