// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/actions/Toolbar.page.tsx:90
struct DocSnippet_Actions_Toolbar_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TToolbar(label: "글자 서식") {
      TIconButton("되돌리기", icon: TIcon.undo, variant: .ghost) { }
      TDivider(orientation: .vertical)
      TIconButton("굵게", icon: TIcon.bold, variant: .ghost, pressed: <#$bold#>)
    }
  }
}

// site/src/pages/actions/Toolbar.page.tsx:119
struct DocSnippet_Actions_Toolbar_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TToolbar(label: "글자 서식", overflow: [
      TToolbarItem(value: "strike", label: "취소선", icon: TIcon.strikethrough) { <#strike()#> },
    ]) {
      TIconButton("굵게", icon: TIcon.bold, variant: .ghost) { }
    }
  }
}

// site/src/pages/actions/Toolbar.page.tsx:143
struct DocSnippet_Actions_Toolbar_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TToolbar(label: "미리보기 조작", gap: .sm) { <#T##…##EmptyView#> }
  }
}
