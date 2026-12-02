import { BackToTop } from '@tenseigo/ui/navigation/BackToTop';
import contract from '@tenseigo/ui/navigation/BackToTop.contract.json';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'BackToTop',
  category: 'navigation',
  order: 10,
  description: '긴 화면을 내려가면 오른쪽 아래에 떠오르는 「맨 위로」 버튼. 누르면 맨 위로 올라가고 포커스를 맨 위 대상(main)에 줍니다.',
  status: 'beta',
};

export default function BackToTopPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { BackToTop } from '@tenseigo/ui/navigation/BackToTop';" />

      <Section title="예제">
        <Example
          description="이 페이지에도 하나 두었습니다. 화면 높이만큼 내려가면 오른쪽 아래에 올라오며 나타나고, 누르면 맨 위로 부드럽게 올라간 뒤(동작 줄이기에서는 바로) 포커스가 본문(main)으로 갑니다."
          code={{
            web: `// 레이아웃에 하나 — <main id="main"> 이 있는 화면
<BackToTop />

// 하단 탭바 · BottomCTA 가 있으면 그 높이만큼 띄운다
<BackToTop offset={88} threshold={800} />`,
            swift: `ScrollViewReader { proxy in
  ScrollView { Color.clear.frame(height: 0).id("top"); content }
    .overlay(alignment: .bottomTrailing) {
      if showsBackToTop {
        TIconButton(ts.messages.ui.backToTop, icon: .arrowUp, variant: .outline) {
          withAnimation(ts.reduceMotion ? nil : ts.springs.gentle) { proxy.scrollTo("top", anchor: .top) }
        }
        .background(ts.colors.surfaceRaised, in: Circle())
        .shadow(color: .black.opacity(ts.elevation[1].opacity), radius: ts.elevation[1].blur / 2, y: ts.elevation[1].y)
        .padding(TenseigoSpace.s4)
        .transition(TRiseTransition(reduceMotion: ts.reduceMotion))
      }
    }
}`,
            kotlin: `Box {
  LazyColumn(state = listState) { content() }
  AnimatedVisibility(visible = listState.firstVisibleItemIndex > 0, modifier = Modifier.align(Alignment.BottomEnd)) {
    TIconButton(icon = TIcons.ArrowUp, label = "맨 위로", variant = IconButtonVariant.Outline,
      onClick = { scope.launch { if (reduceMotion) listState.scrollToItem(0) else listState.animateScrollToItem(0) } })
  }
}`,
          }}
        >
          <p className="text-caption text-text-muted">페이지를 아래로 내려 보세요 — 오른쪽 아래에 나타납니다.</p>
          <BackToTop />
        </Example>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '숨어 있는 동안은 inert 라 Tab 이 닿지 않고 읽히지도 않습니다.',
            '누르면 버튼이 곧 사라지므로 포커스를 맨 위 대상(기본 main, SkipLink 와 같은 곳)으로 옮겨 둡니다 — 다음 Tab 이 화면 처음부터 이어집니다.',
            '스크롤 위치는 화면이 뜬 뒤에 봅니다. 서버 그림과 첫 그림은 숨은 상태라 하이드레이션 차이가 없습니다.',
            '아이콘 버튼이라 읽어 주는 이름 「맨 위로」가 있고, 누르는 영역은 44 입니다.',
            '앱의 하단 탭바는 지금 탭을 한 번 더 누르면 맨 위로 가는 것이 기본입니다. 이 버튼은 긴 목록 · 긴 글 화면에만 둡니다.',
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
