import { IconButton } from '@tenseigo/ui/actions/IconButton';
import { DeviceFrame } from '@tenseigo/ui/data-display/DeviceFrame';
import { Avatar } from '@tenseigo/ui/data-display/Avatar';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { ProgressDots } from '@tenseigo/ui/learning/ProgressDots';
import { TopBar } from '@tenseigo/ui/navigation/TopBar';
import contract from '@tenseigo/ui/navigation/TopBar.contract.json';
import { Bell, Bookmark, MoreHorizontal, Settings } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'TopBar',
  category: 'navigation',
  order: 1,
  description: '앱 화면 위 막대 — 뒤로 · 제목 · 동작. 상태 표시줄만큼 띄우고, 내용이 밑으로 스크롤되면 아래 선이 서서히 나타납니다.',
  status: 'stable',
};

function ScrollDemo() {
  const [scrolled, setScrolled] = useState(false);
  const [saved, setSaved] = useState(false);
  return (
    <DeviceFrame height={496} scroll="none">
      <TopBar
        title="先輩に挨拶"
        subtitle="3과 · 장면 2/4"
        titleAs="h2"
        safeArea={false}
        scrolled={scrolled}
        onBack={() => toast('시간표로 돌아가요', { id: 'topbar-back' })}
        actions={
          <>
            <IconButton label="장면 저장" icon={Bookmark} pressed={saved} onPressedChange={setSaved} fillWhenPressed pop />
            <IconButton label="더 보기" icon={MoreHorizontal} onClick={() => toast('메뉴는 Menu 부품이 엽니다', { id: 'topbar-more' })} />
          </>
        }
      />
      <div className="min-h-0 flex-1 overflow-y-auto" onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 0)}>
        <div className="flex flex-col gap-3 p-4">
          <p className="text-[15px] leading-[24px] text-text-muted">아래로 스크롤해 보세요. 내용이 막대 밑으로 들어가는 순간 아래 선이 나타납니다.</p>
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} className="rounded-lg bg-surface p-4 shadow-[inset_0_0_0_1px_var(--color-border)]">
              <span className="jp block text-[17px]">{['おはようございます', 'お疲れさまです', 'よろしくお願いします', 'ありがとうございます', '失礼します'][i % 5]}</span>
              <span className="mt-1 block text-[13px] text-text-muted">대사 {i + 1}</span>
            </div>
          ))}
        </div>
      </div>
    </DeviceFrame>
  );
}

function LargeDemo() {
  return (
    <DeviceFrame height={496} scroll="none">
      {/* large 는 TopBar 가 스스로 붙으므로 굴러가는 칸 안 맨 위에 둔다 */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <TopBar large title="오늘 배운 말" subtitle="1학기 · 3과" titleAs="h2" safeArea={false} onBack={() => toast('뒤로 가요', { id: 'topbar-large-back' })} />
        <ul className="flex flex-col">
          {['挨拶', '先輩', '教室', '宿題', '友達', '昼休み', '放課後', '忘れ物', '図書室', '購買', '部活', '文化祭'].map((w) => (
            <li key={w} className="jp border-b border-border px-5 py-3 text-[17px]">
              {w}
            </li>
          ))}
        </ul>
      </div>
    </DeviceFrame>
  );
}

const frame = 'w-full overflow-hidden rounded-lg border border-border';
// 미리보기 버튼은 무엇을 할지 알림으로 보여 준다
const say = (message: string) => () => toast(message, { id: 'topbar-variant' });

export default function TopBarPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { ProgressDots } from '@tenseigo/ui/learning/ProgressDots';
import { TopBar } from '@tenseigo/ui/navigation/TopBar';" />

      <Section title="예제">
        <Example
          title="스크롤하면 아래 선"
          description="scrolled 는 부모가 스크롤 위치를 보고 줍니다. 선은 처음부터 자리를 차지하고 색만 바뀌므로, 나타날 때 내용이 밀리지 않습니다."
          code={{
            web: `const [scrolled, setScrolled] = useState(false);
<TopBar
  title="先輩に挨拶"
  subtitle="3과 · 장면 2/4"
  scrolled={scrolled}
  onBack={goBack}
  actions={<>
    <IconButton label="장면 저장" icon={Bookmark} pressed={saved} onPressedChange={setSaved} fillWhenPressed pop />
    <IconButton label="더 보기" icon={MoreHorizontal} onClick={openMenu} />
  </>}
/>
<main onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 0)}>…</main>`,
            swift: `@State private var scrolled = false

TTopBar(
  title: "先輩に挨拶",
  subtitle: "3과 · 장면 2/4",
  scrolled: scrolled,
  onBack: { goBack() },
  actions: {
    TIconButton("장면 저장", icon: .bookmark, pressed: $saved, fillWhenPressed: true, pop: true)
    TIconButton("더 보기", icon: .moreHorizontal) { openMenu() }
  }
)
ScrollView { … }
  .onScrollGeometryChange(for: Bool.self) { $0.contentOffset.y > 0 } action: { _, isScrolled in scrolled = isScrolled }`,
            kotlin: `val listState = rememberLazyListState()

TTopBar(
  title = "先輩に挨拶",
  subtitle = "3과 · 장면 2/4",
  scrolled = listState.canScrollBackward,
  onBack = { goBack() },
  actions = {
    TIconButton(label = "장면 저장", icon = TIcons.Bookmark, pressed = saved, onPressedChange = { saved = it }, fillWhenPressed = true, pop = true)
    TIconButton(label = "더 보기", icon = TIcons.MoreHorizontal, onPress = { openMenu() })
  },
)
LazyColumn(state = listState) { … }`,
          }}
        >
          <ScrollDemo />
        </Example>

        <Example
          title="큰 제목 — 굴리면 막대로 접힘"
          description="large 를 주면 막대 아래에 큰 제목이 놓이고, 굴리면 큰 제목이 본문과 함께 막대 밑으로 들어가며 막대 제목이 나타납니다. 다 들어가면 아래 선도 생깁니다. TopBar 가 스스로 붙으므로 굴러가는 칸 안 맨 위에 두세요(AppScreen 의 top 에 두면 틀이 맞춰 줍니다). 동작 줄이기에서는 막대 제목이 중간값 없이 한 번에 나타납니다."
          code={{
            web: `<main className="overflow-y-auto">
  <TopBar large title="오늘 배운 말" subtitle="1학기 · 3과" onBack={goBack} />
  <WordList />
</main>`,
            swift: `NavigationStack {
  List { … }
    .navigationTitle("오늘 배운 말")
    .navigationBarTitleDisplayMode(.large)
}`,
            kotlin: `val scroll = TopAppBarDefaults.exitUntilCollapsedScrollBehavior()
Scaffold(
  modifier = Modifier.nestedScroll(scroll.nestedScrollConnection),
  topBar = { TTopBar(title = "오늘 배운 말", subtitle = "1학기 · 3과", large = true, scrollBehavior = scroll, onBack = goBack) },
) { padding -> WordList(Modifier.padding(padding)) }`,
          }}
        >
          <LargeDemo />
        </Example>

        <Example
          title="가운데에 진행 점 — 학습 중 머리"
          description="center 를 주면 제목 자리에 그 내용(ProgressDots 등)을 둡니다. 막대 제목과 부제는 보이지 않고, 제목은 화면 읽기 프로그램에만 읽힙니다 — 화면에 제목 요소가 하나 남아 있어야 지금 어디인지 알 수 있습니다."
          code={{
            web: `<TopBar
  title="첫 등교 — 문제 풀기"
  onBack={leave}
  center={<ProgressDots total={6} current={2} results={['correct', 'wrong']} />}
  actions={<IconButton label="설정" icon={Settings} />}
/>`,
            swift: `TTopBar(title: "첫 등교 — 문제 풀기", onBack: leave) {
  TProgressDots(total: 6, current: 2, results: [.correct, .wrong])
} actions: { TIconButton("설정", icon: .settings) { } }`,
            kotlin: `TTopBar(
  title = "첫 등교 — 문제 풀기",
  onBack = leave,
  center = { TProgressDots(total = 6, current = 2, results = listOf(DotResult.Correct, DotResult.Wrong)) },
  actions = { TIconButton(label = "설정", icon = TIcons.Settings, onClick = { }) },
)`,
          }}
        >
          <TopBar
            className={frame}
            title="첫 등교 — 문제 풀기"
            titleAs="span"
            safeArea={false}
            onBack={say('문제 풀기를 그만둘지 물어요')}
            center={<ProgressDots total={6} current={2} results={['correct', 'wrong']} />}
            actions={<IconButton label="설정" icon={Settings} onClick={say('설정을 열어요')} />}
          />
        </Example>

        <Example
          title="나가기 전에 묻는 화면 — 밀어서 뒤로 끄기"
          description="iOS 에서 onBack 이 있으면 화면 가장자리(iOS 26 부터는 한가운데도)를 밀어 뒤로 갈 수 있습니다. 밀어서 뒤로는 시스템이 화면을 바로 닫으므로 onBack 을 거치지 않습니다. 편집 중이나 시험 중처럼 나가기 전에 확인을 물어야 하는 화면은 SwiftUI 에서 swipeBack: false 로 밀기를 끄고 뒤로 버튼으로만 나가게 합니다."
          code={{
            web: `<TopBar title="장면 편집" onBack={() => (dirty ? askLeave() : goBack())} />`,
            swift: `TTopBar(title: "장면 편집", onBack: { if dirty { askLeave() } else { goBack() } }, swipeBack: false)`,
            kotlin: `BackHandler(enabled = dirty) { askLeave() }
TTopBar(title = "장면 편집", onBack = { if (dirty) askLeave() else goBack() })`,
          }}
        >
          <TopBar className={frame} title="장면 편집" titleAs="span" safeArea={false} onBack={say('저장하지 않고 나갈지 물어요')} />
        </Example>

        <Example
          title="아래에서 올라온 화면 — 닫기(X)"
          description="밀어 들어온 화면은 왼쪽 꺾쇠(onBack)로 뒤로 가고, 아래에서 올라온 화면(시트 · 전체 화면 덮개)은 onClose 로 X 를 둬 닫습니다. 화면이 들어온 방향과 나가는 방향을 맞춰야 어디로 돌아가는지 헷갈리지 않습니다. 둘 다 주면 onBack 이 이깁니다."
          code={{
            web: `<TopBar title="오늘 배운 말" onClose={close} />`,
            swift: `TTopBar(title: "오늘 배운 말", onClose: { close() })`,
            kotlin: `TTopBar(title = "오늘 배운 말", onClose = { close() })`,
          }}
        >
          <TopBar className={frame} title="오늘 배운 말" titleAs="span" safeArea={false} onClose={say('화면을 닫아요')} />
        </Example>
      </Section>

      <Section title="변형과 상태" description="제목은 양옆 칸이 달라도 진짜 가운데에 있고, 길면 양옆과 겹치지 않고 줄임표가 됩니다 (전체 제목은 읽힙니다).">
        <VariantGrid columns={2}>
          <Variant label="뒤로 + 제목" note="onBack">
            <TopBar className={frame} title="단어장" titleAs="span" safeArea={false} onBack={say('뒤로 가요')} />
          </Variant>
          <Variant label="닫기 + 제목" note="onClose — 아래에서 올라온 화면">
            <TopBar className={frame} title="오늘 배운 말" titleAs="span" safeArea={false} onClose={say('화면을 닫아요')} />
          </Variant>
          <Variant label="홈 — 왼쪽 정렬 + 아바타" note="align='start' · leading">
            <TopBar
              className={frame}
              align="start"
              title="유키"
              subtitle="1학기 · 연속 9일"
              titleAs="span"
              safeArea={false}
              leading={<Avatar name="유키" size="sm" decorative className="ml-2" />}
              actions={<IconButton label="알림" icon={Bell} onClick={say('알림을 열어요')} />}
            />
          </Variant>
          <Variant label="긴 제목" note="한 줄 줄임표">
            <TopBar
              className={frame}
              title="文化祭の準備で忙しい放課後の教室"
              titleAs="span"
              safeArea={false}
              onBack={say('뒤로 가요')}
              actions={<IconButton label="설정" icon={Settings} onClick={say('설정을 열어요')} />}
            />
          </Variant>
          <Variant label="스크롤됨" note="scrolled — color.border 선">
            <TopBar className={frame} title="통지표" titleAs="span" safeArea={false} scrolled onBack={say('뒤로 가요')} />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/navigation/TopBar.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
