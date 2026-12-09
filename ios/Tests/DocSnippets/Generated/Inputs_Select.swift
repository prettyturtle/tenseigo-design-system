// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/Select.page.tsx:194
struct DocSnippet_Inputs_Select_1: View {
  @Environment(\.tenseigo) private var ts
  @State private var stage = ""
  var body: some View {

    TSelect(
      "학년 단계",
      options: [TSelectOption(value: "m1", label: "중학 1학년", prefix: "中1"), <#…#>],
      value: <#$stage#>,
      placeholder: "단계를 선택해 주세요"
    )
  }
}

// site/src/pages/inputs/Select.page.tsx:226
struct DocSnippet_Inputs_Select_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSelect(
      "말하는 사람",
      options: [
        TSelectOption(value: "me", label: "하루 (주인공)", group: "이 장면 등장인물"),
        TSelectOption(value: "sakura", label: "사쿠라", group: "다른 인물"),
      ],
      value: <#$speaker#>
    )
  }
}

// site/src/pages/inputs/Select.page.tsx:264
struct DocSnippet_Inputs_Select_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // iOS 는 목록이 시스템 메뉴로 열려 시트·대화창 위에 뜹니다 — 따로 할 일 없음
    TSelect("화면 언어", options: <#languages#>, value: <#$language#>)
  }
}

// site/src/pages/inputs/Select.page.tsx:282
struct DocSnippet_Inputs_Select_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSelect("말 거는 사람", options: <#people#>, value: <#$who#>)                       // 칸: TSelectOption(avatar:, description:)
    TSelect("말 거는 사람", options: <#people#>, value: <#$who#>, presentation: .auto)   // 휴대폰은 .sheet + List
  }
}

// site/src/pages/inputs/Select.page.tsx:346
struct DocSnippet_Inputs_Select_7: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSelect("기간", options: <#recentRanges#>, value: <#$preset#>)
    if <#preset#> == "custom" {
      DatePicker("시작", selection: <#$start#>, displayedComponents: .date)
      DatePicker("끝", selection: <#$end#>, in: <#start#>..., displayedComponents: .date)
    }
  }
}
