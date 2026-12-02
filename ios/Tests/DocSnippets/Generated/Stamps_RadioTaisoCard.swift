// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/stamps/RadioTaisoCard.page.tsx:96
struct DocSnippet_Stamps_RadioTaisoCard_1: View {
  @Environment(\.tenseigo) private var ts
  @State private var days: [TRadioTaisoDay] = <#…#>
  var body: some View {

    TRadioTaisoCard(
      days: days,          // TRadioTaisoDay(label: "21", date: "7월 21일", stamped:, weekend:)
      owner: "はると",
      latest: <#todayIndex#>,  // 방금 찍은 칸만 움직인다
      stamp: .taiso        // .taiso(해님) | .shusseki(出)
    )
  }
}

// site/src/pages/stamps/RadioTaisoCard.page.tsx:121
struct DocSnippet_Stamps_RadioTaisoCard_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TStamp(stamp: .taiso)
    TStamp(stamp: .shusseki)
  }
}
