// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/foundations/Mobile.page.tsx:46
struct DocSnippet_Foundations_Mobile_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    ViewThatFits(in: .horizontal) {
      HStack(spacing: TenseigoSpace.s2) { <#T##cancel##EmptyView#>; <#T##confirm##EmptyView#> }
      VStack(spacing: TenseigoSpace.s2) { <#T##confirm##EmptyView#>; <#T##cancel##EmptyView#> }
    }
  }
}

// site/src/pages/foundations/Mobile.page.tsx:56
struct DocSnippet_Foundations_Mobile_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    <#T##content##EmptyView#>
      .safeAreaInset(edge: .bottom) {
        TButton("다음") { <#next()#> }.padding(TenseigoSpace.s5)
      }
  }
}

// site/src/pages/foundations/Mobile.page.tsx:66
struct DocSnippet_Foundations_Mobile_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 키보드는 SwiftUI 가 기본으로 피한다 — 입력칸이 가려지지 않게 ScrollView 안에 둔다
    ScrollView { <#T##form##EmptyView#> }.scrollDismissesKeyboard(.interactively)
  }
}
