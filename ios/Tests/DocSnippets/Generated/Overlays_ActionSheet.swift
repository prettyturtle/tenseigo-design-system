// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/overlays/ActionSheet.page.tsx:109
struct DocSnippet_Overlays_ActionSheet_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TIconButton("학습 기록 메뉴", icon: .ellipsis) { _ = true }
      .tActionSheet(
      isPresented: <#$open#>,
      label: "학습 기록 메뉴",
      title: "お疲れさまです",
      actions: [
        .item(value: "replay", label: "다시 듣기", icon: TIcon.volume2),
        .item(value: "save", label: "단어장에 넣기", icon: TIcon.bookmarkPlus, description: "복습 목록에서 다시 볼 수 있어요"),
        .separator,
        .item(value: "delete", label: "이 기록 삭제", icon: TIcon.trash2, danger: true),
      ],
      onSelect: { value in <#T##…##EmptyView#> }
    )
  }
}

// site/src/pages/overlays/ActionSheet.page.tsx:150
struct DocSnippet_Overlays_ActionSheet_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    ZStack { <#T##…##EmptyView#> }
      .tActionSheet(isPresented: <#$open#>, contained: true, label: "프로필 사진", actions: <#photoActions#>, onSelect: { _ in })
  }
}
