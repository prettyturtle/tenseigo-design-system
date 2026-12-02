// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/MultiSelect.page.tsx:58
struct DocSnippet_Inputs_MultiSelect_1: View {
  @Environment(\.tenseigo) private var ts
  @State private var status: [String] = ["review"]   // 고른 순서대로
  var body: some View {

    TMultiSelect("상태", options: <#statusOptions#>, selection: <#$status#>, leadingIcon: .filter)
  }
}

// site/src/pages/inputs/MultiSelect.page.tsx:73
struct DocSnippet_Inputs_MultiSelect_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TMultiSelect("말하는 사람", options: <#speakers#>, selection: <#$speakers#>, searchable: true, max: 3, placeholder: "이름으로 검색")
  }
}

// site/src/pages/inputs/MultiSelect.page.tsx:84
struct DocSnippet_Inputs_MultiSelect_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TMultiSelect("함께 등장하는 인물", options: <#people#>, selection: <#$cast#>, presentation: .auto)
  }
}

// site/src/pages/inputs/MultiSelect.page.tsx:95
struct DocSnippet_Inputs_MultiSelect_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TMultiSelect("사용 어휘", options: <#words#>, selection: <#$words#>, searchable: true, max: 20, wrapTags: true)
  }
}

// site/src/pages/inputs/MultiSelect.page.tsx:114
struct DocSnippet_Inputs_MultiSelect_5: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TMultiSelect("말하는 사람", options: <#speakers#>, selection: <#$picked#>, tagTone: .accent)
  }
}
