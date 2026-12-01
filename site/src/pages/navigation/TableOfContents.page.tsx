import { TableOfContents } from '@tenseigo/ui/navigation/TableOfContents';
import contract from '@tenseigo/ui/navigation/TableOfContents.contract.json';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'TableOfContents',
  category: 'navigation',
  order: 9,
  description: '글의 제목 목록(목차). 읽고 있는 절을 표시하고, 누르면 그 제목으로 부드럽게 옮겨 가 포커스를 줍니다. 옆에 붙는 sidebar 와 글 맨 앞 상자 inline.',
  status: 'beta',
};

// 이 문서 사이트의 위 막대 높이 (Shell 의 top-14) — 그 아래부터를 화면으로 본다
const TOP_BAR = 56;

const SECTIONS = [
  { id: 'toc-demo-greet', title: '인사', body: '「おはよう」는 아침 인사예요. 선생님께는 「おはようございます」라고 해요.' },
  { id: 'toc-demo-school', title: '학교에서', body: '교실에 들어갈 때는 「失礼します」, 나올 때는 「失礼しました」라고 해요.' },
  { id: 'toc-demo-club', title: '동아리', body: '선배에게는 존댓말을 써요. 「先輩、お疲れ様です」처럼 인사해요.' },
  { id: 'toc-demo-home', title: '집에 와서', body: '집에 오면 「ただいま」, 가족은 「おかえり」라고 답해요.' },
];

function Article() {
  return (
    <article id="toc-demo" className="flex min-w-0 flex-col gap-6">
      {SECTIONS.map((s) => (
        <section key={s.id} className="flex flex-col gap-2">
          <h2 id={s.id} className="scroll-mt-16 text-headline">
            {s.title}
          </h2>
          {/* 절마다 화면을 넘길 만큼 길게 — 지금 위치 표시가 바뀌는 것을 보려고 */}
          {[0, 1, 2].map((i) => (
            <p key={i} className="text-body text-text-muted">
              {s.body}
            </p>
          ))}
          <div className="h-64 rounded-md bg-surface-2" />
        </section>
      ))}
    </article>
  );
}

export default function TableOfContentsPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { TableOfContents } from '@tenseigo/ui/navigation/TableOfContents';" />

      <Section title="예제">
        <Example
          title="sidebar — 글 옆에 붙어 따라옴"
          description="아래로 내려가면 읽고 있는 절이 표시됩니다. 항목을 누르면 그 제목으로 옮겨 가고(동작 줄이기에서는 바로) 포커스가 제목으로 갑니다. 여기서는 글의 h2 를 화면이 뜬 뒤 훑어 모읍니다(container)."
          align="stretch"
          code={{
            web: `<div className="grid grid-cols-[1fr_200px] gap-8">
  <article id="doc">
    <h2 id="greet" className="scroll-mt-16">인사</h2> …
  </article>
  <TableOfContents container="doc" selector="h2" offset={56} />
</div>`,
            swift: `ScrollViewReader { proxy in
  HStack(alignment: .top) {
    ScrollView { article }            // 제목마다 .id("greet")
    TTableOfContents(items: items, current: current) { id in
      withAnimation(reduceMotion ? nil : ts.springs.gentle) { proxy.scrollTo(id, anchor: .top) }
    }
  }
}`,
            kotlin: `val listState = rememberLazyListState()
Row {
  LazyColumn(state = listState, modifier = Modifier.weight(1f)) { article() }
  TTableOfContents(
    items = items,
    current = items.getOrNull(listState.firstVisibleItemIndex)?.id,
    onItemPress = { index -> scope.launch { listState.animateScrollToItem(index) } },
  )
}`,
          }}
        >
          <div className="grid w-full gap-8 md:grid-cols-[1fr_200px]">
            <Article />
            <TableOfContents container="toc-demo" selector="h2" offset={TOP_BAR} className="hidden md:block" />
          </div>
        </Example>
      </Section>

      <Section title="모양">
        <VariantGrid columns={2}>
          <Variant label="inline" note="글 맨 앞 상자 — 좁은 화면">
            <TableOfContents
              variant="inline"
              className="w-full"
              items={[
                { id: 'toc-demo-greet', label: '인사' },
                { id: 'toc-demo-school', label: '학교에서' },
                { id: 'toc-demo-club', label: '동아리', level: 3 },
              ]}
            />
          </Variant>
          <Variant label="items" note="목록을 직접 넘기면 서버 그림에도 링크가 있다">
            <TableOfContents
              className="w-full"
              items={[
                { id: 'toc-demo-greet', label: '인사' },
                { id: 'toc-demo-home', label: '집에 와서' },
              ]}
            />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '<nav aria-label="목차"> 안의 링크 목록입니다. 지금 절의 링크에는 aria-current="location" 을 답니다.',
            '누르면 주소의 # 를 바꾸지 않고 그 제목으로 옮겨 가 포커스를 줍니다 — 다음 Tab 이 그 절 안에서 이어집니다. 제목은 원래 포커스를 받지 않으므로 tabindex=-1 을 답니다.',
            '위 막대에 제목이 가리지 않게 제목에 scroll-margin-top 을 주고, 같은 높이를 offset 으로 넘깁니다.',
            '훑어 모으는 목차(container)는 서버 그림에 없고 화면이 뜬 뒤에 나타납니다. 처음부터 보여야 하면 items 를 넘깁니다. id 가 없는 제목은 뺍니다.',
            '링크 높이는 누르는 영역 44(size.touch)입니다.',
          ]}
        />
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
