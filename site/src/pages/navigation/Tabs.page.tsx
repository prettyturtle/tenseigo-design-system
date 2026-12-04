import { Tabs, type TabItem } from '@tenseigo/ui/navigation/Tabs';
import contract from '@tenseigo/ui/navigation/Tabs.contract.json';
import { Carousel } from '@tenseigo/ui/data-display/Carousel';
import { RubyText } from '@tenseigo/ui/learning/RubyText';
import { BookOpen, Headphones, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Tabs',
  category: 'navigation',
  order: 3,
  description: '같은 화면 안 구역 바꾸기. 표시가 고른 탭으로 미끄러지고, 패널은 한 칸에 겹쳐 두어 탭을 바꿔도 아래 내용이 들썩이지 않습니다.',
  status: 'stable',
};

const PANELS: TabItem[] = [
  {
    id: 'line',
    label: '대사',
    icon: MessageCircle,
    content: (
      <div className="flex flex-col gap-1">
        <p className="text-ja-line">
          <RubyText pron="[센빠이, 오츠카레사마데스]">{'{先輩|せんぱい}、お{疲|つか}れ{様|さま}です。'}</RubyText>
        </p>
        <p className="text-[15px] text-text-muted">선배, 수고하셨습니다.</p>
      </div>
    ),
  },
  {
    id: 'words',
    label: '단어',
    icon: BookOpen,
    count: 3,
    content: (
      <ul className="grid gap-2 text-[15px]">
        <li><span className="jp font-medium">先輩</span> <span className="text-text-muted">· 선배</span></li>
        <li><span className="jp font-medium">疲れる</span> <span className="text-text-muted">· 지치다</span></li>
        <li><span className="jp font-medium">様</span> <span className="text-text-muted">· 님 (높임)</span></li>
      </ul>
    ),
  },
  {
    id: 'listen',
    label: '듣기',
    icon: Headphones,
    content: <p className="text-[15px] leading-[24px] text-text-muted">천천히 듣기(ゆっくり)는 0.75배 속도로 다시 들려줍니다. 듣기 문제에서는 글자를 가린 채 시작합니다.</p>,
  },
];

// 길이 차이가 큰 패널 — 요약은 길고 목록은 짧다
const RECORD: TabItem[] = [
  {
    id: 'summary',
    label: '요약',
    content: (
      <ul className="grid gap-2 text-[15px]">
        {[
          ['이번 주 학습', '5일'],
          ['푼 문제', '84개'],
          ['정답률', '82%'],
          ['새로 익힌 단어', '31개'],
          ['복습할 단어', '12개'],
          ['들은 대사', '46개'],
        ].map(([k, v]) => (
          <li key={k} className="flex justify-between rounded-md bg-surface-2 px-3 py-2">
            <span className="text-text-muted">{k}</span>
            <span className="font-medium tabular-nums">{v}</span>
          </li>
        ))}
      </ul>
    ),
  },
  {
    id: 'lessons',
    label: '목록',
    count: 2,
    content: (
      <ul className="grid gap-2 text-[15px]">
        <li>3과 회사에서 인사하기</li>
        <li>4과 카페에서 주문하기</li>
      </ul>
    ),
  },
  {
    id: 'cards',
    label: '카드',
    // 처음부터 세 번째 장 — 고르지 않은 패널 안에서도 넘긴 자리가 그대로인지 스모크가 본다
    content: (
      <Carousel
        label="복습할 단어"
        defaultIndex={2}
        slides={[
          ['先輩', '선배'],
          ['疲れる', '지치다'],
          ['様', '님 (높임)'],
          ['注文', '주문'],
        ].map(([word, meaning]) => (
          <div key={word} className="flex flex-col gap-1 rounded-lg bg-surface-2 p-4">
            <span className="jp text-title">{word}</span>
            <span className="text-[15px] text-text-muted">{meaning}</span>
          </div>
        ))}
      />
    ),
  },
];

export default function TabsPage() {
  const [tab, setTab] = useState('line');
  const [soft, setSoft] = useState('all');
  const [swiped, setSwiped] = useState('line');
  const [record, setRecord] = useState('summary');
  return (
    <>
      <PageHeader meta={meta} importLine="import { Tabs } from '@tenseigo/ui/navigation/Tabs';" />

      <Section title="예제">
        <Example
          align="stretch"
          title="패널이 있는 탭"
          description="← → 키로도 옮깁니다. 패널 높이는 가장 큰 패널에 맞춰져 있어, 탭을 바꿔도 아래의 이 문장이 움직이지 않습니다."
          code={{
            web: `const [tab, setTab] = useState('line');
<Tabs
  label="장면 보기"
  value={tab}
  onChange={setTab}
  items={[
    { id: 'line', label: '대사', icon: MessageCircle, content: <Line /> },
    { id: 'words', label: '단어', icon: BookOpen, count: 3, content: <Words /> },
    { id: 'listen', label: '듣기', icon: Headphones, content: <Listen /> },
  ]}
/>`,
            swift: `@State private var tab = "line"

TTabs(
  label: "장면 보기",
  value: $tab,
  items: [
    TTabItem(id: "line", label: "대사", icon: TIcon.messageCircle) { Line() },
    TTabItem(id: "words", label: "단어", icon: TIcon.bookOpen, count: 3) { Words() },
    TTabItem(id: "listen", label: "듣기", icon: TIcon.headphones) { Listen() },
  ]
)`,
            kotlin: `var tab by remember { mutableStateOf("line") }

TTabs(
  label = "장면 보기",
  value = tab,
  onChange = { tab = it },
  items = listOf(
    TTabItem(id = "line", label = "대사", icon = TIcons.MessageCircle, content = { Line() }),
    TTabItem(id = "words", label = "단어", icon = TIcons.BookOpen, count = 3, content = { Words() }),
    TTabItem(id = "listen", label = "듣기", icon = TIcons.Headphones, content = { Listen() }),
  ),
)`,
          }}
        >
          <Tabs label="장면 보기" items={PANELS} value={tab} onChange={setTab} />
          <p className="border-t border-dashed border-border pt-3 text-[13px] text-text-subtle">패널 아래 내용 — 탭을 바꿔도 제자리</p>
        </Example>

        <Example
          align="stretch"
          title="고른 패널 높이만 — panelHeight"
          description="패널 길이 차이가 클 때 씁니다. 짧은 탭으로 바꾸면 패널 자리가 줄어들고 아래 내용이 따라 올라옵니다. 높이는 스프링으로 바뀌고, 동작 줄이기에서는 바로 바뀝니다. 고르지 않은 패널도 접어 둘 뿐이라 패널 안에 입력한 값이나 넘긴 카드 자리가 남습니다."
          code={{
            web: `<Tabs
  panelHeight="selected"
  label="학습 기록"
  value={tab}
  onChange={setTab}
  items={[
    { id: 'summary', label: '요약', content: <Summary /> },
    { id: 'lessons', label: '목록', count: 2, content: <Lessons /> },
    { id: 'cards', label: '카드', content: <Carousel label="복습할 단어" defaultIndex={2} slides={cards} /> },
  ]}
/>`,
            swift: `TTabs(
  label: "학습 기록",
  value: $tab,
  items: [
    TTabItem(id: "summary", label: "요약") { Summary() },
    TTabItem(id: "lessons", label: "목록", count: 2) { Lessons() },
    TTabItem(id: "cards", label: "카드") { TCarousel("복습할 단어", index: $card) { ForEach(cards) { c in WordCard(c) } } },
  ],
  panelHeight: .selected
)
// 안쪽: 고른 패널 하나만 그리고 .transition(.opacity.animation(TenseigoEase.standard(TenseigoDuration.base)))
//       + .animation(.spring(response: 0.5, dampingFraction: 1), value: tab) — 투명도는 높이 스프링을 타지 않는다`,
            kotlin: `TTabs(
  label = "학습 기록",
  value = tab,
  onChange = { tab = it },
  items = listOf(
    TTabItem(id = "summary", label = "요약", content = { Summary() }),
    TTabItem(id = "lessons", label = "목록", count = 2, content = { Lessons() }),
    TTabItem(id = "cards", label = "카드", content = { TCarousel(label = "복습할 단어", count = cards.size, index = card, onIndexChange = { card = it }) { page -> WordCard(cards[page]) } }),
  ),
  panelHeight = TTabsPanelHeight.Selected,
)
// 안쪽: AnimatedContent(tab, transitionSpec = { fadeIn(tween(base, standard)) togetherWith fadeOut() using SizeTransform { _, _ -> spring(1f, 158f) } })`,
          }}
        >
          {/* 탭을 바꾸면 아래가 따라 움직이는 것이 이 예제의 일이라 「누를 때 들썩임」 스모크에서 뺀다 — 탭 줄 제자리는 Tabs 패널 높이 스모크가 본다 */}
          <Tabs data-smoke-dynamic panelHeight="selected" label="학습 기록" items={RECORD} value={record} onChange={setRecord} />
          <p data-smoke-dynamic className="border-t border-dashed border-border pt-3 text-[13px] text-text-subtle">
            패널 아래 내용 — 짧은 탭으로 바꾸면 따라 올라옴
          </p>
        </Example>

        <Example
          align="stretch"
          title="밀어서 넘기기 — swipeable"
          description="패널을 옆으로 밀면 다음 탭이 골라지고, 탭을 고르면 그 패널로 미끄러집니다. 패널은 장마다 멈춥니다. 탭 줄 · 키보드 · 화면 낭독기는 그대로이고, 패널 안의 세로 스크롤도 막지 않습니다."
          code={{
            web: `<Tabs swipeable label="장면 보기" value={tab} onChange={setTab} items={items} />`,
            swift: `TTabs(label: "장면 보기", value: $tab, items: items, swipeable: true)
// 안쪽: TabView(selection: $tab) { … }.tabViewStyle(.page(indexDisplayMode: .never))`,
            kotlin: `TTabs(label = "장면 보기", value = tab, onChange = { tab = it }, items = items, swipeable = true)
// 안쪽: HorizontalPager(pagerState) + TabRow(selectedTabIndex = pagerState.currentPage)`,
          }}
        >
          <Tabs swipeable label="장면 보기 (밀어서 넘기기)" items={PANELS} value={swiped} onChange={setSwiped} />
        </Example>

        <Example
          title="soft — 카드 안 · 좁은 곳"
          description="패널 없이 탭 줄만 쓰고, 목록 거르기는 부모가 합니다."
          code={{
            web: `<Tabs variant="soft" label="단어 거르기" value={filter} onChange={setFilter}
  items={[{ id: 'all', label: '전체', count: 128 }, { id: 'new', label: '새 단어', count: 12 }, { id: 'hard', label: '어려움', count: 7 }]} />`,
            swift: `TTabs(variant: .soft, label: "단어 거르기", value: $filter,
  items: [TTabItem(id: "all", label: "전체", count: 128), TTabItem(id: "new", label: "새 단어", count: 12), TTabItem(id: "hard", label: "어려움", count: 7)])`,
            kotlin: `TTabs(variant = TTabsVariant.Soft, label = "단어 거르기", value = filter, onChange = { filter = it },
  items = listOf(TTabItem(id = "all", label = "전체", count = 128), TTabItem(id = "new", label = "새 단어", count = 12), TTabItem(id = "hard", label = "어려움", count = 7)))`,
          }}
        >
          <Tabs
            variant="soft"
            label="단어 거르기"
            value={soft}
            onChange={setSoft}
            items={[
              { id: 'all', label: '전체', count: 128 },
              { id: 'new', label: '새 단어', count: 12 },
              { id: 'hard', label: '어려움', count: 7 },
            ]}
          />
        </Example>
      </Section>

      <Section title="변형과 상태">
        <VariantGrid columns={2}>
          <Variant label="fill" note="탭이 같은 너비로 줄을 채움">
            <Tabs className="w-full" fill label="기간" defaultValue="week" items={[{ id: 'day', label: '오늘' }, { id: 'week', label: '이번 주' }, { id: 'month', label: '이번 달' }]} />
          </Variant>
          <Variant label="비활성 탭" note="disabled — 키보드 이동에서도 건너뜀">
            <Tabs className="w-full" label="학기" defaultValue="1" items={[{ id: '1', label: '1학기' }, { id: '2', label: '2학기' }, { id: '3', label: '3학기', disabled: true }]} />
          </Variant>
          <Variant label="많은 탭" note="넘치면 가로 스크롤">
            <Tabs
              className="w-full"
              label="과"
              defaultValue="c3"
              items={Array.from({ length: 9 }, (_, i) => ({ id: `c${i + 1}`, label: `${i + 1}과` }))}
            />
          </Variant>
          <Variant label="soft + 아이콘" note="variant='soft'">
            <Tabs variant="soft" label="보기" defaultValue="listen" items={PANELS.map(({ id, label, icon }) => ({ id, label, icon }))} />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/navigation/Tabs.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
