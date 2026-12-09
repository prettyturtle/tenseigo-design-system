import { BottomCTA } from '@tenseigo/ui/actions/BottomCTA';
import { IconButton } from '@tenseigo/ui/actions/IconButton';
import { DeviceFrame } from '@tenseigo/ui/data-display/DeviceFrame';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { AppScreen } from '@tenseigo/ui/navigation/AppScreen';
import contract from '@tenseigo/ui/navigation/AppScreen.contract.json';
import { TabBar } from '@tenseigo/ui/navigation/TabBar';
import { TopBar } from '@tenseigo/ui/navigation/TopBar';
import { BookOpen, Home, Map, Search, User } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'AppScreen',
  category: 'navigation',
  order: 10,
  description: '앱 화면 틀 — 위 막대 · 굴러가는 본문 · 아래 칸. 높이는 dvh 로 재고, 화면 가장자리에 닿는 쪽만 안전 영역만큼 띄우며, 위 · 아래 칸은 붙입니다.',
  status: 'beta',
};

const LINES = ['おはようございます', 'お疲れさまです', 'よろしくお願いします', 'ありがとうございます', '失礼します', 'いただきます'];

function Lines() {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: 9 }, (_, i) => (
        <div key={i} className="rounded-lg bg-surface p-4 shadow-[inset_0_0_0_1px_var(--color-border)]">
          <span className="jp block text-body">{LINES[i % LINES.length]}</span>
          <span className="mt-1 block text-caption text-text-muted">대사 {i + 1}</span>
        </div>
      ))}
    </div>
  );
}

export default function AppScreenPage() {
  const [tab, setTab] = useState('home');
  return (
    <>
      <PageHeader meta={meta} importLine="import { AppScreen } from '@tenseigo/ui/navigation/AppScreen';" />

      <Section title="예제">
        <Example
          title="큰 제목 + 아래 주요 버튼"
          description="위 막대와 아래 버튼 칸은 붙고, 본문만 굴러갑니다. 큰 제목 TopBar 를 위 칸에 두면 화면 틀이 큰 제목 높이를 재어, 굴리면 큰 제목은 막대 밑으로 들어가고 막대 줄만 남습니다. 문서 안이라 틀이 스스로 굴러가게(scroll='self') 했습니다."
          code={{
            web: `<AppScreen
  top={<TopBar large title="오늘 배운 말" onBack={goBack} />}
  bottom={<BottomCTA primary={{ label: '복습 시작', onClick: start }} />}
>
  <Lines />
</AppScreen>`,
            swift: `NavigationStack {
  ScrollView { Lines() }
    .navigationTitle("오늘 배운 말")
    .navigationBarTitleDisplayMode(.large)
    .safeAreaInset(edge: .bottom) {
      TBottomCTA(primary: .init("복습 시작", action: start))
    }
}`,
            kotlin: `val scroll = TopAppBarDefaults.exitUntilCollapsedScrollBehavior()
Scaffold(
  modifier = Modifier.nestedScroll(scroll.nestedScrollConnection),
  topBar = { TTopBar(title = "오늘 배운 말", large = true, scrollBehavior = scroll, onBack = goBack) },
  bottomBar = { TBottomCTA(primary = TBottomCTAAction(text = "복습 시작", onPress = start)) },
  contentWindowInsets = WindowInsets.systemBars,
) { padding -> Lines(Modifier.padding(padding)) }`,
          }}
        >
          <DeviceFrame height={536} scroll="none">
            <AppScreen
              scroll="self"
              contentAs="div"
              className="!h-full"
              top={<TopBar large title="오늘 배운 말" subtitle="1학기 · 3과" titleAs="h2" safeArea={false} onBack={() => toast('뒤로 가요', { id: 'appscreen-back' })} />}
              bottom={<BottomCTA primary={{ label: '복습 시작', onClick: () => toast('복습을 시작해요', { id: 'appscreen-start' }) }} />}
            >
              <Lines />
            </AppScreen>
          </DeviceFrame>
        </Example>

        <Example
          title="탭 막대가 있는 화면"
          description="아래 칸에 TabBar 를 둡니다. 홈 표시줄 안전 영역은 TabBar 가 맡습니다. 위 칸이 없으면 본문이 위 안전 영역만큼 띄웁니다."
          code={{
            web: `<AppScreen
  top={<TopBar title="홈" align="start" actions={<IconButton label="찾기" icon={Search} />} />}
  bottom={<TabBar value={tab} onChange={setTab} items={TABS} />}
>
  …
</AppScreen>`,
            swift: `// snippet: partial
TabView(selection: $tab) {
  NavigationStack { Home().navigationTitle("홈") }.tag("home")
  …
}`,
            kotlin: `Scaffold(
  topBar = { TTopBar(title = "홈", align = TTopBarAlign.Start, actions = { TIconButton(label = "찾기", icon = TIcons.Search) }) },
  bottomBar = { TTabBar(value = tab, onChange = { tab = it }, items = tabs) },
) { padding -> Home(Modifier.padding(padding)) }`,
          }}
        >
          <DeviceFrame height={536} scroll="none">
            <AppScreen
              scroll="self"
              contentAs="div"
              className="!h-full"
              top={<TopBar title="홈" align="start" titleAs="h2" safeArea={false} actions={<IconButton label="찾기" icon={Search} onClick={() => toast('찾기 화면을 열어요', { id: 'appscreen-search' })} />} />}
              bottom={
                <TabBar
                  safeArea={false}
                  value={tab}
                  onChange={setTab}
                  items={[
                    { id: 'home', label: '홈', icon: Home },
                    { id: 'map', label: '인생 지도', icon: Map },
                    { id: 'words', label: '단어장', icon: BookOpen },
                    { id: 'me', label: '나', icon: User },
                  ]}
                />
              }
            >
              <Lines />
            </AppScreen>
          </DeviceFrame>
        </Example>

        <Example
          title="옆 패널 (aside)"
          description="넓은 화면(lg 이상)에서는 본문 오른쪽에 옆 패널이 붙어 따라옵니다 — 붙은 위 막대 바로 아래에 멈춥니다. 좁은 화면에서는 본문 아래로 내려갑니다. 창 너비 기준이라 문서 창을 좁히면 아래로 내려가는 모습을 볼 수 있습니다."
          code={{
            web: `<AppScreen
  top={<TopBar title="오늘 배운 말" />}
  aside={<Card>이번 주 기록</Card>}
>
  <Lines />
</AppScreen>`,
            swift: `// 틀 폭이 breakpoint.lg 이상이면 오른쪽 칸, 좁으면 본문 아래 — 창 크기를 바꿔도 패널 상태가 그대로 남는다
TAppScreen(top: { TTopBar(title: "오늘 배운 말") }, aside: { WeekCard() }) {
  Lines()
}`,
            kotlin: `TAppScreen(
  topBar = { TTopBar(title = "오늘 배운 말") },
  aside = { WeekCard() }, // Expanded 에서는 오른쪽 칸, 그 밖에는 본문 아래
) { Lines() }`,
          }}
        >
          <DeviceFrame device="browser" size="lg" url="tenseigo.app/today" height={480} className="w-full">
            <AppScreen
              scroll="self"
              contentAs="div"
              className="!h-full"
              top={<TopBar title="오늘 배운 말" titleAs="h2" safeArea={false} />}
              aside={
                <div className="rounded-lg bg-surface p-4 shadow-[inset_0_0_0_1px_var(--color-border)]">
                  <span className="block text-label text-text">이번 주 기록</span>
                  <span className="mt-1 block text-caption text-text-muted">5일 학습 · 대사 42개</span>
                </div>
              }
            >
              <Lines />
            </AppScreen>
          </DeviceFrame>
        </Example>
      </Section>

      <Section title="모바일 규칙" description="DESIGN.md 6장 「모바일 화면 규칙」을 틀이 대신 지킵니다.">
        <A11yNotes
          items={[
            '화면 높이는 100vh 가 아니라 dvh 입니다 — 주소창이 접히고 펴질 때 따라 바뀝니다.',
            '위 막대와 아래 칸만 붙이고, 붙은 칸 높이만큼 scroll-padding 을 줘 Tab 초점이 칸 뒤로 숨지 않습니다. 큰 글자로 칸이 높아지면 다시 잽니다.',
            '휴대폰 가로(화면 높이 480 미만이고 폭이 높이의 1.5배 이상)면 위 막대와 아래 칸도 본문과 함께 흘러갑니다. 서버 그림은 세로 화면 기준이고, 가로인지는 화면이 뜬 뒤에 압니다. SwiftUI 는 틀 크기로 같은 규칙을 씁니다.',
            '화면 가장자리에 닿는 것만 안전 영역만큼 띄웁니다. 위는 TopBar, 아래는 BottomCTA · TabBar 가 맡고, 칸이 없으면 본문이 간격과 안전 영역 중 큰 쪽을 띄웁니다. 좌우는 가로 화면의 노치만큼 틀이 띄웁니다.',
            'ScreenStack 안에 놓으면 틀이 스스로 굴러가는 칸이 되어, 화면마다 스크롤 자리를 따로 지킵니다.',
            'SwiftUI 는 본문을 끌어내리면 키보드도 따라 내려갑니다. 본문 안에 따로 굴러가는 목록이 있으면 그 목록에 .scrollDismissesKeyboard(.never) 를 걸어, 목록을 굴릴 때 키보드가 내려가지 않게 합니다.',
            'SwiftUI 에서 NavigationSplitView 의 detail 에 top 이 있는 TAppScreen 을 두면 시스템 막대와 함께 사이드바 여닫기 단추도 숨습니다. 사이드바를 다시 열 수 있게 TTopBar 의 leading 에 여닫는 단추를 둡니다(columnVisibility 를 바꾸는 TIconButton).',
          ]}
        />
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/navigation/AppScreen.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
