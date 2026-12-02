// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/actions/Button.page.tsx:93
struct DocSnippet_Actions_Button_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TButton("계속하기") { <#next()#> }
    TButton("나중에", variant: .secondary) { <#later()#> }
    TButton("건너뛰기", variant: .ghost) { <#skip()#> }
    TButton("기록 지우기", variant: .danger, leadingIcon: TIcon.trash2) { <#confirmDelete()#> }
  }
}

// site/src/pages/actions/Button.page.tsx:117
struct DocSnippet_Actions_Button_2: View {
  @Environment(\.tenseigo) private var ts
  @State private var loading = false
  var body: some View {

    TButton("수업 시작", loading: loading, leadingIcon: TIcon.play) { <#start()#> }
  }
}

// site/src/pages/actions/Button.page.tsx:131
struct DocSnippet_Actions_Button_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TButton("작게", size: .sm) { }
    TButton("보통", size: .md) { }
    TButton("크게", size: .lg, trailingIcon: TIcon.arrowRight) { }
  }
}

// site/src/pages/actions/Button.page.tsx:205
struct DocSnippet_Actions_Button_5: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TButton(<#following#> ? "팔로잉" : "팔로우",
      variant: <#following#> ? .secondary : .primary,
      loading: <#loading#>,
      leadingIcon: <#following#> ? TIcon.check : TIcon.userPlus) { <#toggleFollow()#> }
      .accessibilityAddTraits(<#following#> ? .isSelected : [])
  }
}
