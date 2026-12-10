import { toast } from '@tenseigo/ui/feedback/Toast';
import { DeviceFrame } from '@tenseigo/ui/data-display/DeviceFrame';
import { TabBar, type TabBarItem } from '@tenseigo/ui/navigation/TabBar';
import contract from '@tenseigo/ui/navigation/TabBar.contract.json';
import { TopBar } from '@tenseigo/ui/navigation/TopBar';
import { BookOpen, Home, NotebookPen, PenLine, Search, User } from 'lucide-react';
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
  search: { title: '찾기', rows: ['최근 찾은 말 · 先輩', '최근 찾은 말 · 挨拶', '자주 찾는 장면 · 入学式', '자주 찾는 장면 · 部活', '단어장 · 3과', '단어장 · 4과'] },
};

/** 가운데 강조 탭 — 탭이 홀수 개일 때 가운데 */
const CENTER_TABS: TabBarItem[] = [TABS[0]!, { id: 'search', label: '찾기', icon: Search }, { ...TABS[1]!, prominent: true }, TABS[2]!, TABS[3]!];

function AppDemo({ items = TABS, roomForCenter = false }: { items?: TabBarItem[]; roomForCenter?: boolean }) {
  const [tab, setTab] = useState('home');
  const scroller = useRef<HTMLDivElement>(null);
  const c = CONTENT[tab]!;
  return (
    <DeviceFrame height={576} scroll="none">
      <TopBar title={c.title} titleAs="h2" align="start" safeArea={false} />
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
        {/* 가운데 원이 막대 위로 솟은 만큼 목록 끝을 더 띄운다 */}
        <ul className={roomForCenter ? 'flex flex-col gap-2 p-4 pb-10' : 'flex flex-col gap-2 p-4'}>
          {[...c.rows, ...c.rows].map((r, i) => (
            <li key={`${tab}-${i}`} className="rounded-lg bg-surface px-4 py-3.5 text-[15px] shadow-[inset_0_0_0_1px_var(--color-border)]">
              {r}
            </li>
          ))}
        </ul>
      </div>
      <TabBar
        items={items}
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

/** 가운데 원이 솟을 자리를 위에 비워 둔 막대 — 원이 잘리지 않게 overflow 를 자르지 않는다 */
function RaisedBar({ items }: { items: TabBarItem[] }) {
  const [tab, setTab] = useState('home');
  return (
    <div className="w-full rounded-lg border border-border bg-bg pt-10">
      <TabBar items={items} value={tab} onChange={setTab} safeArea={false} className="rounded-b-lg" />
    </div>
  );
}

function ActionDemo() {
  return (
    <RaisedBar
      items={[
        TABS[0]!,
        TABS[1]!,
        { id: 'write', label: '일기 쓰기', icon: PenLine, prominent: true, onPress: () => toast('「일기 쓰기」를 눌렀어요', { id: 'compose' }) },
        TABS[2]!,
        TABS[3]!,
      ]}
    />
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
        <Example
          title="가운데 강조 탭"
          description="탭이 홀수(3 · 5)개일 때 가운데 탭에 prominent 를 주면 막대 위로 솟은 포인트 색 원이 됩니다. 보통 탭처럼 고를 수 있고, 고르면 알약 대신 라벨 색만 바뀝니다. 원이 막대 위 화면을 조금 가리므로 목록 끝을 그만큼 더 띄웁니다. 가운데가 아닌 탭이나 짝수 개에 주면 보통 탭으로 그리고 개발 중에 콘솔에 경고합니다."
          code={{
            web: `<TabBar
  items={[
    { id: 'home', label: '홈', icon: Home },
    { id: 'search', label: '찾기', icon: Search },
    { id: 'lesson', label: '수업', icon: BookOpen, prominent: true },
    { id: 'diary', label: '일기', icon: NotebookPen, badge: true },
    { id: 'me', label: '나', icon: User },
  ]}
  value={tab}
  onChange={setTab}
/>
{/* 원이 솟은 만큼 목록 끝을 더 띄운다 */}
<ul className="p-4 pb-10">…</ul>`,
            // hako-debt: TTabBarItem 에 prominent · action 이 생기면 snippet: partial 을 지워 컴파일 검사에 넣는다
            swift: `// snippet: partial
TTabBar(
  items: [
    TTabBarItem(id: "home", label: "홈", icon: TIcon.home),
    TTabBarItem(id: "search", label: "찾기", icon: TIcon.search),
    TTabBarItem(id: "lesson", label: "수업", icon: TIcon.bookOpen, prominent: true),
    TTabBarItem(id: "diary", label: "일기", icon: TIcon.notebookPen, badge: true),
    TTabBarItem(id: "me", label: "나", icon: TIcon.user),
  ],
  value: $tab
)`,
            kotlin: `TTabBar(
  items = listOf(
    TTabBarItem(id = "home", label = "홈", icon = TIcons.Home),
    TTabBarItem(id = "search", label = "찾기", icon = TIcons.Search),
    TTabBarItem(id = "lesson", label = "수업", icon = TIcons.BookOpen, prominent = true),
    TTabBarItem(id = "diary", label = "일기", icon = TIcons.NotebookPen, badge = true),
    TTabBarItem(id = "me", label = "나", icon = TIcons.User),
  ),
  value = tab,
  onChange = { tab = it },
)`,
          }}
        >
          <AppDemo items={CENTER_TABS} roomForCenter />
        </Example>
        <Example
          title="가운데 동작"
          description="가운데 탭에 onPress 를 주면 탭이 아니라 동작이 됩니다. 누르면 그 함수만 부르고 고른 탭은 그대로라, 글쓰기 화면을 여는 버튼처럼 씁니다. 눌러 보세요."
          code={{
            web: `<TabBar
  items={[
    { id: 'home', label: '홈', icon: Home },
    { id: 'lesson', label: '수업', icon: BookOpen },
    { id: 'write', label: '일기 쓰기', icon: PenLine, prominent: true, onPress: () => setComposing(true) },
    { id: 'diary', label: '일기', icon: NotebookPen },
    { id: 'me', label: '나', icon: User },
  ]}
  value={tab}
  onChange={setTab}
/>`,
            // hako-debt: TTabBarItem 에 prominent · action 이 생기면 snippet: partial 을 지워 컴파일 검사에 넣는다
            swift: `// snippet: partial
TTabBar(
  items: [
    TTabBarItem(id: "home", label: "홈", icon: TIcon.home),
    TTabBarItem(id: "lesson", label: "수업", icon: TIcon.bookOpen),
    TTabBarItem(id: "write", label: "일기 쓰기", icon: TIcon.penLine, prominent: true, action: { composing = true }),
    TTabBarItem(id: "diary", label: "일기", icon: TIcon.notebookPen),
    TTabBarItem(id: "me", label: "나", icon: TIcon.user),
  ],
  value: $tab
)`,
            kotlin: `TTabBar(
  items = listOf(
    TTabBarItem(id = "home", label = "홈", icon = TIcons.Home),
    TTabBarItem(id = "lesson", label = "수업", icon = TIcons.BookOpen),
    TTabBarItem(id = "write", label = "일기 쓰기", icon = TIcons.PenLine, prominent = true, onClick = { composing = true }),
    TTabBarItem(id = "diary", label = "일기", icon = TIcons.NotebookPen),
    TTabBarItem(id = "me", label = "나", icon = TIcons.User),
  ),
  value = tab,
  onChange = { tab = it },
)`,
          }}
        >
          <ActionDemo />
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
          <Variant label="3개 + 가운데 강조 배지" note="prominent · badge: 3 — 배지는 원 오른쪽 위">
            <RaisedBar items={[TABS[0]!, { ...TABS[2]!, prominent: true, badge: 3 }, TABS[3]!]} />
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
