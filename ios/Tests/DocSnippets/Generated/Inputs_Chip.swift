// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/Chip.page.tsx:122
struct DocSnippet_Inputs_Chip_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    HStack {
      TChip("부활동", defaultSelected: true)
      TChip("존댓말")
      TChip("듣기", icon: TIcon.headphones)
      TChip("花見")
    }
    .accessibilityElement(children: .contain)
    .accessibilityLabel("관심 주제")
  }
}

// site/src/pages/inputs/Chip.page.tsx:152
struct DocSnippet_Inputs_Chip_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TChip("게시됨", variant: .filter, selected: Binding(get: { <#f#> == "pub" }, set: { _ in _ = "pub" }), count: 31)
  }
}

// site/src/pages/inputs/Chip.page.tsx:163
struct DocSnippet_Inputs_Chip_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TChip("전체", variant: .filter, size: .sm, selected: .constant(true), count: "1,234")
  }
}

// site/src/pages/inputs/Chip.page.tsx:189
struct DocSnippet_Inputs_Chip_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    HStack {
      ForEach(<#T##replies##[String]#>, id: \.self) { r in
        TChip(r, toggle: false) { <#send(r)#> }   // accessibilityAddTraits(.isButton) — isSelected 없음
      }
    }
    .accessibilityLabel("답변 예시")
  }
}

// site/src/pages/inputs/Chip.page.tsx:252
struct DocSnippet_Inputs_Chip_5: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    ForEach(<#T##reactions##[DocItem]#>) { r in
      TChip(r.emoji, size: .sm, selected: <#binding(r)#>, count: r.count).accessibilityLabel("\(r.emoji) 반응 \(r.count)개")
    }
    TIconButton("반응 추가", icon: .smilePlus, variant: .ghost, size: .sm) { _ = true }
      .popover(isPresented: <#$showPicker#>) { HStack { ForEach(<#T##emojis##[DocItem]#>) { e in TIconButton("\(e) 반응", size: .sm) { <#react(e)#> } content: { Text(e) } } } }
  }
}
