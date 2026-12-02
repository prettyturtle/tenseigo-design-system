// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/overlays/Popover.page.tsx:156
struct DocSnippet_Overlays_Popover_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TPopover(title: "先輩") { close in
      Text("선배 — 학교·동아리에 먼저 들어온 사람.")
      TButton("단어장에 넣기", size: .sm) { <#save()#>; close() }
    } trigger: { toggle in
      Button("先輩") { toggle() }
    }
  }
}

// site/src/pages/overlays/Popover.page.tsx:180
struct DocSnippet_Overlays_Popover_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TPopover(placement: .bottom, align: .start, label: "표시 설정") { _ in <#T##…##EmptyView#> } trigger: { toggle in
      TIconButton("표시 설정", icon: .settings2) { toggle() }
    }
  }
}

// site/src/pages/overlays/Popover.page.tsx:205
struct DocSnippet_Overlays_Popover_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TPopover(label: "글자 크기") { close in <#T##…##EmptyView#> } trigger: { toggle, isOpen in
      TButton("글자 크기 \(<#T##choice##String#>)", variant: .secondary) { toggle() }
        .accessibilityLabel("글자 크기")
        .accessibilityValue("\(<#T##choice##String#>), \(isOpen ? ts.messages.ui.accordionExpanded : ts.messages.ui.accordionCollapsed)")
    }
  }
}

// site/src/pages/overlays/Popover.page.tsx:243
struct DocSnippet_Overlays_Popover_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 앱은 좁아서 Popover 대신 아래 시트 — 같은 문구 · 같은 순서
    TButton("의견 보내기", variant: .secondary, leadingIcon: .messageSquare) { _ = true }
      .tSheet(isPresented: <#$open#>, title: "의견 보내기") {
        TTextField("의견", variant: .multiline, value: <#$text#>, placeholder: "불편한 점이나 바라는 점을 적어 주세요", hideLabel: true)
        TButton("보내기") { <#send(text)#>; _ = false }.disabled(<#text.isEmpty#>)
      }
  }
}
