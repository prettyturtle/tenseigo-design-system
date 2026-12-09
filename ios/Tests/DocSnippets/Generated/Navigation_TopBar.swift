// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/navigation/TopBar.page.tsx:99
struct DocSnippet_Navigation_TopBar_1: View {
  @Environment(\.tenseigo) private var ts
  @State private var scrolled = false
  var body: some View {

    TTopBar(
      title: "先輩に挨拶",
      subtitle: "3과 · 장면 2/4",
      scrolled: scrolled,
      onBack: { <#goBack()#> },
      actions: {
        TIconButton("장면 저장", icon: .bookmark, pressed: <#$saved#>, fillWhenPressed: true, pop: true)
        TIconButton("더 보기", icon: .moreHorizontal) { <#openMenu()#> }
      }
    )
    ScrollView { <#T##…##EmptyView#> }
      .onScrollGeometryChange(for: Bool.self) { $0.contentOffset.y > 0 } action: { _, isScrolled in scrolled = isScrolled }
  }
}

// site/src/pages/navigation/TopBar.page.tsx:139
struct DocSnippet_Navigation_TopBar_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    NavigationStack {
      List { <#T##…##EmptyView#> }
        .navigationTitle("오늘 배운 말")
        .navigationBarTitleDisplayMode(.large)
    }
  }
}

// site/src/pages/navigation/TopBar.page.tsx:164
struct DocSnippet_Navigation_TopBar_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTopBar(title: "첫 등교 — 문제 풀기", onBack: <#leave#>) {
      TProgressDots(total: 6, current: 2, results: [.correct, .wrong])
    } actions: { TIconButton("설정", icon: .settings) { } }
  }
}

// site/src/pages/navigation/TopBar.page.tsx:191
struct DocSnippet_Navigation_TopBar_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTopBar(title: "장면 편집", onBack: { if <#dirty#> { <#askLeave()#> } else { <#goBack()#> } }, swipeBack: false)
  }
}

// site/src/pages/navigation/TopBar.page.tsx:204
struct DocSnippet_Navigation_TopBar_5: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTopBar(title: "오늘 배운 말", onClose: { <#close()#> })
  }
}
