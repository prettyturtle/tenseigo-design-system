// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/RadarChart.page.tsx:35
struct DocSnippet_Data_Display_RadarChart_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TRadarChart(
      axes: ["듣기", "말하기", "읽기", "쓰기", "한자"],
      series: [
        .init(name: "이번 학기", values: [5, 4, 4, 3, 2]),
        .init(name: "지난 학기", values: [4, 3, 4, 2, 2]),
      ],
      max: 5,
      label: "기술별 성적"
    )
  }
}
