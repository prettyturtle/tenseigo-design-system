// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/foundations/Color.page.tsx:179
struct DocSnippet_Foundations_Color_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    <#T##figure##EmptyView#>
      .colorMultiply(Color(white: <#dimmed#> ? 1 - TenseigoState.dimmed : 1))
      .animation(TenseigoEase.standard(TenseigoDuration.base), value: <#T##dimmed##Int#>)
  }
}

// site/src/pages/foundations/Color.page.tsx:204
struct DocSnippet_Foundations_Color_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {

    // 값이 아니라 역할 이름
    Text("보조 설명").foregroundStyle(ts.colors.textMuted)
    Text("계절 포인트").foregroundStyle(ts.colors.accentStrong).background(ts.colors.accentSoft)
  }
}
