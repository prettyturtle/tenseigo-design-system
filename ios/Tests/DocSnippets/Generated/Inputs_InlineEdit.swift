// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/InlineEdit.page.tsx:189
struct DocSnippet_Inputs_InlineEdit_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TInlineEdit("장면 제목", text: <#$title#>) { next in
      try await <#api.renameScene(id, next)#>
    }
  }
}

// site/src/pages/inputs/InlineEdit.page.tsx:207
struct DocSnippet_Inputs_InlineEdit_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TInlineEdit("메모", text: <#$memo#>) { _ in throw <#SaveError.offline#> }
  }
}

// site/src/pages/inputs/InlineEdit.page.tsx:267
struct DocSnippet_Inputs_InlineEdit_3: View {
  @Environment(\.tenseigo) private var ts
  @State private var renaming = false
  @State private var back = false
  @FocusState private var moreFocused: Bool
  var body: some View {

    Group {
      if renaming {
        // 끝날 때 부품이 renaming 을 false 로 쓴다 (제어 중 저장이 실패하면 쓰지 않고 편집 유지)
        TInlineEdit("대화 이름", text: <#$chat.title#>, isEditing: $renaming) { next in
          try await <#api.renameChat(chat.id, next)#>
        } onEditingChange: { editing, reason in
          if !editing { back = reason != .blur } // Enter · Esc 면 「더 보기」로
        }
      } else {
        TListItem(<#T##chat.title##String#>, trailingAction: {
          TMenu(label: "더 보기", items: [.item(value: "rename", label: "이름 수정", icon: TIcon.pencil)],
            onSelect: { _ in renaming = true },
            trigger: { toggle in TIconButton("\(<#T##chat.title##String#>) 더 보기", icon: TIcon.ellipsis) { toggle() } })
            .focused($moreFocused)
        })
      }
    }
    .onChange(of: renaming) { _, now in
      // 줄이 다시 그려진 뒤에 포커스를 옮긴다
      if !now && back { back = false; moreFocused = true }
    }
  }
}

// site/src/pages/inputs/InlineEdit.page.tsx:341
struct DocSnippet_Inputs_InlineEdit_4: View {
  @Environment(\.tenseigo) private var ts
  @State private var editing = false
  var body: some View {

    TInlineEdit("장면 제목", text: <#$title#>, isEditing: $editing) { next in
      try await <#api.renameScene(id, next)#>
    }
    TButton("수정", variant: .secondary) { editing = true }
    TButton("닫기", variant: .secondary) { editing = false }
  }
}
