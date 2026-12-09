// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/marketing/PricingCard.page.tsx:169
struct DocSnippet_Marketing_PricingCard_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 앱 요금제 화면 — Grid 로 같은 줄 · 같은 순서. 포함은 checkmark + accessibilityLabel("포함")
    Grid {
      GridRow { Text("기능"); ForEach(<#T##plans##[DocItem]#>) { Text($0.name).tenseigoText(ts.type.label) } }
      ForEach(<#T##rows##[DocItem]#>) { row in
        GridRow { Text(row.label); ForEach(<#T##plans##[DocItem]#>) { plan in <#T##CompareMark(row.value(plan))##EmptyView#> } }
      }
    }
  }
}
