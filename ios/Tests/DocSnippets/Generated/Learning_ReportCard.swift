// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/ReportCard.page.tsx:60
struct DocSnippet_Learning_ReportCard_1: View {
  @Environment(\.tenseigo) private var ts
  @State private var round = 0
  var body: some View {
    TReportCard(rows: <#rows#>, replay: round)
    TButton("채우기") { round += 1 }
  }
}

// site/src/pages/learning/ReportCard.page.tsx:75
struct DocSnippet_Learning_ReportCard_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TReportCard(rows: <#rows#>, onGradeChange: { row, grade in _ = grade })
  }
}
