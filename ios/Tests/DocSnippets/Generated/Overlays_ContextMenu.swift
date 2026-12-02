// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/overlays/ContextMenu.page.tsx:78
struct DocSnippet_Overlays_ContextMenu_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCard(title: "お疲れさまです", description: "다이치 선배 · 수고하셨습니다") {
      TMenu(label: "대사 메뉴", items: <#items#>, onSelect: { _ in }) { toggle in TIconButton("더 보기", icon: .ellipsis, size: .sm) { toggle() } }
    }
    .tContextMenu(label: "대사 메뉴", items: <#items#>, onSelect: { value in <#T##…##EmptyView#> })   // 길게 누르기 · iPad 오른쪽 클릭
  }
}
