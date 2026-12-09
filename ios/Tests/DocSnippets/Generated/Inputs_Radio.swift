// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/Radio.page.tsx:141
struct DocSnippet_Inputs_Radio_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TRadioGroup(
      "말투",
      options: [TRadioOption(value: "casual", label: "반말", description: "친구 · 후배에게"), <#…#>],
      value: <#$level#>
    )
  }
}

// site/src/pages/inputs/Radio.page.tsx:189
struct DocSnippet_Inputs_Radio_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TRadioGroup(
      "배송 방법",
      variant: .card,
      options: [
        TRadioOption(value: "normal", label: "일반 배송", description: "2~3일 걸려요",
                     media: TIcon(.truck, size: .lg), trailing: Text("3,000원")),
        <#…#>
      ],
      value: <#$shipping#>
    )
  }
}

// site/src/pages/inputs/Radio.page.tsx:228
struct DocSnippet_Inputs_Radio_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    if <#sent#> {
      <#T##TBarList("언제 공부하나요? 투표 결과", items: results, sort: false, showRank: false) { "\($0)표" }##EmptyView#>
    } else {
      TRadioGroup("언제 공부하나요?", options: <#choices#>, value: <#$choice#>)
      TButton("투표", action: <#vote#>).disabled(<#choice.isEmpty#>)
    }
  }
}

// site/src/pages/inputs/Radio.page.tsx:263
struct DocSnippet_Inputs_Radio_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TRadioGroup(
      "화면 모드",
      variant: .card,
      orientation: .horizontal,
      options: [
        TRadioOption(value: "light", label: "라이트 모드", media: <#T##Preview().tenseigo(theme: .light, season: season)##EmptyView#>),
        TRadioOption(value: "dark", label: "다크 모드", media: <#T##Preview().tenseigo(theme: .dark, season: season)##EmptyView#>),
        TRadioOption(value: "system", label: "기기 설정", description: "기기가 정한 대로", media: <#T##SplitPreview(season)##EmptyView#>),
      ],
      value: <#$mode#>
    )
  }
}
