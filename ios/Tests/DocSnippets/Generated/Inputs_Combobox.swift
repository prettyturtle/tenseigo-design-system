// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/Combobox.page.tsx:114
struct DocSnippet_Inputs_Combobox_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCombobox(
      "단어 고르기",
      options: [TSelectOption(value: "senpai", label: "선배", prefix: "先輩", keywords: ["せんぱい"]), <#…#>],
      value: <#$word#>
    )
  }
}

// site/src/pages/inputs/Combobox.page.tsx:140
struct DocSnippet_Inputs_Combobox_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCombobox(
      "인물 찾기",
      options: [
        TSelectOption(value: "me", label: "하루 (주인공)", group: "이 장면 등장인물"),
        TSelectOption(value: "sakura", label: "사쿠라", group: "다른 인물"),
      ],
      value: <#$who#>
    )
  }
}

// site/src/pages/inputs/Combobox.page.tsx:175
struct DocSnippet_Inputs_Combobox_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCombobox("인물 찾기", options: <#people#>, value: <#$who#>, presentation: .auto, placeholder: "이름으로 찾기")   // 휴대폰은 .sheet + .searchable
  }
}

// site/src/pages/inputs/Combobox.page.tsx:230
struct DocSnippet_Inputs_Combobox_5: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCombobox(
      "검색",
      hideLabel: true,
      freeText: true,
      options: <#recent.map { TSelectOption(value: $0, label: $0, group: "최근 검색어", removable: true) }#>
             + <#popular.map { TSelectOption(value: $0, label: $0, group: "인기 검색어") }#>,
      value: <#$query#>,
      placeholder: "검색어를 입력해 주세요",
      onSubmit: <#search#>,
      onRemoveOption: { v in <#recent.removeAll { $0 == v }#> }
    )
  }
}

// site/src/pages/inputs/Combobox.page.tsx:267
struct DocSnippet_Inputs_Combobox_6: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCombobox("이메일", freeText: true, leadingIcon: nil, options: <#domainSuggestions(email)#>, value: <#$email#>)
      .keyboardType(.emailAddress)
      .textContentType(.emailAddress)
  }
}
