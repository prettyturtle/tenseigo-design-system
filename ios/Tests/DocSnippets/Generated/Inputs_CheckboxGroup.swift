// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/CheckboxGroup.page.tsx:63
struct DocSnippet_Inputs_CheckboxGroup_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCheckboxGroup(
      "오늘 연습할 것",
      options: [TCheckboxOption(value: "listen", label: "듣기", description: "대사를 듣고 고르기"), <#…#>],
      value: <#$skills#>,
      max: 2
    )
  }
}

// site/src/pages/inputs/CheckboxGroup.page.tsx:85
struct DocSnippet_Inputs_CheckboxGroup_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCheckboxGroup("검수 기준", options: <#criteria#>, value: <#$checked#>, spacing: .sm)
  }
}

// site/src/pages/inputs/CheckboxGroup.page.tsx:137
struct DocSnippet_Inputs_CheckboxGroup_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCheckboxGroup(
      "추가 구성",
      variant: .card,
      options: [
        TCheckboxOption(value: "wrap", label: "선물 포장", description: "받는 분께 가격이 보이지 않아요",
                        media: TIcon(.gift, size: .lg), trailing: Text("+2,000원")),
        <#…#>
      ],
      value: <#$extras#>
    )
  }
}
