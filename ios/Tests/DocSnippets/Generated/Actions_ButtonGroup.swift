// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/actions/ButtonGroup.page.tsx:27
struct DocSnippet_Actions_ButtonGroup_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TButtonGroup(align: .end) {
      TButton("취소", variant: .secondary) { }
      TButton("그만두기") { }
    }
  }
}

// site/src/pages/actions/ButtonGroup.page.tsx:51
struct DocSnippet_Actions_ButtonGroup_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TButtonGroup(label: "문제 이동", attached: true) {
      TButton("이전", variant: .secondary, leadingIcon: TIcon.chevronLeft) { }
      TButton("3 / 10", variant: .secondary) { }
      TButton("다음", variant: .secondary, trailingIcon: TIcon.chevronRight) { }
    }
  }
}

// site/src/pages/actions/ButtonGroup.page.tsx:81
struct DocSnippet_Actions_ButtonGroup_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TButtonGroup(orientation: .vertical, block: true) {
      TButton("저장하고 나가기", leadingIcon: TIcon.save) { }
      TButton("저장 안 하고 나가기", variant: .secondary, leadingIcon: TIcon.logOut) { }
      TButton("취소", variant: .ghost) { }
    }
  }
}
