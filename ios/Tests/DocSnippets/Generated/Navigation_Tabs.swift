// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/navigation/Tabs.page.tsx:76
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

// site/src/pages/navigation/Tabs.page.tsx:111
struct DocSnippet_Navigation_Tabs_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTabs(label: "장면 보기", value: <#$tab#>, items: <#items#>, swipeable: true)
    // 안쪽: TabView(selection: $tab) { <#T##…##EmptyView#> }.tabViewStyle(.page(indexDisplayMode: .never))
  }
}

// site/src/pages/navigation/Tabs.page.tsx:126
struct DocSnippet_Navigation_Tabs_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTabs(variant: .soft, label: "단어 거르기", value: <#$filter#>,
      items: [TTabItem(id: "all", label: "전체", count: 128), TTabItem(id: "new", label: "새 단어", count: 12), TTabItem(id: "hard", label: "어려움", count: 7)])
  }
}
