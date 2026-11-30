import { toast } from '@tenseigo/ui/feedback/Toast';
import { DeviceFrame } from '@tenseigo/ui/data-display/DeviceFrame';
import { TabBar, type TabBarItem } from '@tenseigo/ui/navigation/TabBar';
import contract from '@tenseigo/ui/navigation/TabBar.contract.json';
import { TopBar } from '@tenseigo/ui/navigation/TopBar';
import { BookOpen, Home, NotebookPen, Search, User } from 'lucide-react';
import { useRef, useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'TabBar',
  category: 'navigation',
  order: 2,
  description: '앱 아래 탭 막대. 고른 탭의 아이콘 뒤 알약이 미끄러지고 아이콘이 톡 튑니다. 고른 탭을 다시 누르면 살짝 눌렸다 돌아오며 맨 위로 올라갑니다.',
  status: 'stable',
};

const TABS: TabBarItem[] = [
  { id: 'home', label: '홈', icon: Home },
  { id: 'lesson', label: '수업', icon: BookOpen },
  { id: 'diary', label: '일기', icon: NotebookPen, badge: true },
  { id: 'me', label: '나', icon: User },
];

const CONTENT: Record<string, { title: string; rows: string[] }> = {
  home: { title: '홈', rows: ['오늘의 장면 · 先輩に挨拶', '통지표 1学期 · 中間', '인연 · 다이치 선배 3/5', '계절 이벤트 · お花見', '복습할 단어 12개', '연속 학습 9일'] },
  lesson: { title: '수업', rows: ['1과 · 入学式', '2과 · 部活の見学', '3과 · 先輩に挨拶', '4과 · 放課後', '5과 · 雨の日', '6과 · 文化祭の準備'] },
  diary: { title: '일기', rows: ['11월 5일 · 배구부 연습', '11월 4일 · 비 오는 날', '11월 3일 · 문화의 날', '11월 2일 · 도서관', '11월 1일 · 새 학기', '10월 31일 · 할로윈'] },
  me: { title: '나', rows: ['프로필', '학습 목표 · 하루 15분', '알림', '글자 표시 · 한자+후리가나', '소리 · 천천히 듣기', '도움말'] },
};

function AppDemo() {
  const [tab, setTab] = useState('home');
  const scroller = useRef<HTMLDivElement>(null);
  const c = CONTENT[tab]!;
  return (
    <DeviceFrame height={576} scroll="none">
      <TopBar title={c.title} titleAs="h2" align="start" safeArea={false} />
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
        <ul className="flex flex-col gap-2 p-4">
          {[...c.rows, ...c.rows].map((r, i) => (
            <li key={`${tab}-${i}`} className="rounded-lg bg-surface px-4 py-3.5 text-[15px] shadow-[inset_0_0_0_1px_var(--color-border)]">
              {r}
            </li>
          ))}
        </ul>
      </div>
      <TabBar
        items={TABS}
        value={tab}
        onChange={setTab}
        safeArea={false}
        onReselect={() => {
          scroller.current?.scrollTo({ top: 0, behavior: 'smooth' });
          toast('맨 위로', { id: 'reselect' });
        }}
      />
    </DeviceFrame>
  );
}

function Bar({ items, initial }: { items: TabBarItem[]; initial?: string }) {
  const [v, setV] = useState(initial ?? items[0]!.id);
  return (
    <div className="w-full overflow-hidden rounded-lg border border-border">
      <TabBar items={items} value={v} onChange={setV} safeArea={false} />
    </div>
  );
}

export default function TabBarPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { TabBar } from '@tenseigo/ui/navigation/TabBar';" />

      <Section title="예제">
        <Example
          title="앱 화면"
          description="탭을 눌러 보세요. 알약은 snappy 스프링으로 미끄러지고 새 아이콘은 bouncy 로 톡 튑니다. 이미 고른 탭을 다시 누르면 아이콘이 살짝 눌렸다 돌아오고, 목록이 맨 위로 올라갑니다 (onReselect)."
          code={{
            web: `const [tab, setTab] = useState('home');
<TabBar
  items={[
    { id: 'home', label: '홈', icon: Home },
    { id: 'lesson', label: '수업', icon: BookOpen },
    { id: 'diary', label: '일기', icon: NotebookPen, badge: true },
    { id: 'me', label: '나', icon: User },
  ]}
  value={tab}
  onChange={setTab}
  onReselect={() => listRef.current?.scrollTo({ top: 0 })}
/>`,
            swift: `@State private var tab = "home"

TTabBar(
  items: [
    TTabBarItem(id: "home", label: "홈", icon: TIcon.home),
    TTabBarItem(id: "lesson", label: "수업", icon: TIcon.bookOpen),
    TTabBarItem(id: "diary", label: "일기", icon: TIcon.notebookPen, badge: true),
    TTabBarItem(id: "me", label: "나", icon: TIcon.user),
  ],
  value: $tab,
  onReselect: { scrollProxy.scrollTo(topID, anchor: .top) }
)`,
            kotlin: `var tab by remember { mutableStateOf("home") }

TTabBar(
  items = listOf(
    TTabBarItem(id = "home", label = "홈", icon = TIcons.Home),
    TTabBarItem(id = "lesson", label = "수업", icon = TIcons.BookOpen),
    TTabBarItem(id = "diary", label = "일기", icon = TIcons.NotebookPen, badge = true),
    TTabBarItem(id = "me", label = "나", icon = TIcons.User),
  ),
  value = tab,
  onChange = { tab = it },
  onReselect = { scope.launch { listState.animateScrollToItem(0) } },
)`,
          }}
        >
          <AppDemo />
        </Example>
      </Section>

      <Section title="변형과 상태" description="탭은 3~5개. 칸은 늘 같은 너비이고, 고른 표시는 굵기 대신 색과 알약이라 라벨 폭이 변하지 않습니다.">
        <VariantGrid columns={2}>
          <Variant label="3개" note="items.length = 3">
            <Bar items={TABS.filter((t) => t.id !== 'diary')} />
          </Variant>
          <Variant label="5개 + 숫자 배지" note="badge: 3 · badge: 120 → 99+">
            <Bar
              items={[
                TABS[0]!,
                { id: 'search', label: '찾기', icon: Search },
                { ...TABS[1]!, badge: 3 },
                { ...TABS[2]!, badge: 120 },
                TABS[3]!,
              ]}
              initial="lesson"
            />
          </Variant>
          <Variant label="새 소식 점" note="badge: true">
            <Bar items={TABS} initial="diary" />
          </Variant>
          <Variant label="비제어" note="defaultValue — 상태를 안에서 기억">
            <div className="w-full overflow-hidden rounded-lg border border-border">
              <TabBar items={TABS} defaultValue="me" safeArea={false} />
            </div>
          </Variant>
        </VariantGrid>
        <p className="mt-4 text-[14px] leading-[22px] text-text-muted">
          동작 줄이기를 켜면 알약은 미끄러지지 않고 제자리에서 투명도로 바뀌며, 아이콘도 크기 대신 투명도로만 반응합니다. 실제 앱에서는 아래 안전 영역(홈 막대)만큼 띄웁니다
          (<code className="font-mono text-[13px]">safeArea</code>, 기본 켜짐).
        </p>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/navigation/TabBar.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
