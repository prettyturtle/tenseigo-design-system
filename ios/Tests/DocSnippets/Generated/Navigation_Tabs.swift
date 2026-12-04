// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/navigation/Tabs.page.tsx:136
struct DocSnippet_Navigation_Tabs_1: View {
  @Environment(\.tenseigo) private var ts
  @State private var tab = "line"
  var body: some View {

    TTabs(
      label: "장면 보기",
      value: <#$tab#>,
      items: [
        TTabItem(id: "line", label: "대사", icon: TIcon.messageCircle) { <#T##Line()##EmptyView#> },
        TTabItem(id: "words", label: "단어", icon: TIcon.bookOpen, count: 3) { <#T##Words()##EmptyView#> },
        TTabItem(id: "listen", label: "듣기", icon: TIcon.headphones) { <#T##Listen()##EmptyView#> },
      ]
    )
  }
}

// site/src/pages/navigation/Tabs.page.tsx:181
struct DocSnippet_Navigation_Tabs_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTabs(
      label: "학습 기록",
      value: <#$tab#>,
      items: [
        TTabItem(id: "summary", label: "요약") { <#T##Summary()##EmptyView#> },
        TTabItem(id: "lessons", label: "목록", count: 2) { <#T##Lessons()##EmptyView#> },
        TTabItem(id: "cards", label: "카드") { TCarousel("복습할 단어", index: <#$card#>) { <#T##WordCards()##EmptyView#> } },
      ],
      panelHeight: .selected
    )
    // 고른 패널 하나만 그린다 — 패널 안 상태(넘긴 장 등)는 이렇게 패널 밖 @State 에 둔다
    // 새 패널은 투명도(duration.base · ease.standard)로 나타나고, 자리 높이는 gentle 스프링으로 따라간다
  }
}

// site/src/pages/navigation/Tabs.page.tsx:220
struct DocSnippet_Navigation_Tabs_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTabs(label: "장면 보기", value: <#$tab#>, items: <#items#>, swipeable: true)
    // 안쪽: TabView(selection: $tab) { <#T##…##EmptyView#> }.tabViewStyle(.page(indexDisplayMode: .never))
  }
}

// site/src/pages/navigation/Tabs.page.tsx:235
struct DocSnippet_Navigation_Tabs_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTabs(variant: .soft, label: "단어 거르기", value: <#$filter#>,
      items: [TTabItem(id: "all", label: "전체", count: 128), TTabItem(id: "new", label: "새 단어", count: 12), TTabItem(id: "hard", label: "어려움", count: 7)])
  }
}
