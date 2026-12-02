// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/actions/BottomCTA.page.tsx:47
struct DocSnippet_Actions_BottomCTA_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    EmptyView()
    .safeAreaInset(edge: .bottom) {
      TBottomCTA(primary: .init("다음", action: <#next#>))
    }
  }
}

// site/src/pages/actions/BottomCTA.page.tsx:69
struct DocSnippet_Actions_BottomCTA_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TBottomCTA(
      helper: "목표는 설정에서 언제든 바꿀 수 있어요",
      primary: .init("시작하기", action: <#start#>),
      secondary: .init("나중에", action: <#later#>)   // 보이는 자리는 보조 왼쪽 · 주요 오른쪽
    )
  }
}

// site/src/pages/actions/BottomCTA.page.tsx:95
struct DocSnippet_Actions_BottomCTA_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TBottomCTA(
      layout: .column,
      primary: .init("저장하고 나가기", action: <#save#>),
      secondary: .init("저장 안 하고 나가기", variant: .ghost, action: <#leave#>)
    )
  }
}

// site/src/pages/actions/BottomCTA.page.tsx:117
struct DocSnippet_Actions_BottomCTA_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TBottomCTA(primary: .init("저장", loading: true, action: <#save#>))
  }
}

// site/src/pages/actions/BottomCTA.page.tsx:163
struct DocSnippet_Actions_BottomCTA_6: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TBottomCTA(position: .static, primary: .init("확인", action: <#close#>))
  }
}
