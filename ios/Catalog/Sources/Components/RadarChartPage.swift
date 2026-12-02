import SwiftUI
import TenseigoUI

/// 레이더 그래프 — 계열 하나 · 둘, 축 수
struct RadarChartPage: View {
  var body: some View {
    CatalogScroll {
      CatalogSection(title: "지난 기간과 견주기", note: "첫째 계열은 선과 옅은 면, 둘째는 점선입니다. 그림은 장식이고 읽기 프로그램은 항목마다 값을 읽어 줍니다.") {
        TRadarChart(
          axes: ["듣기", "말하기", "읽기", "쓰기", "한자"],
          series: [.init(name: "이번 학기", values: [5, 4, 4, 3, 2]), .init(name: "지난 학기", values: [4, 3, 4, 2, 2])],
          max: 5,
          label: "기술별 성적"
        )
      }
      CatalogSection(title: "계열 하나 · 축 셋", note: "max 가 10 을 넘으면 눈금 고리는 넷입니다.") {
        TRadarChart(axes: ["어휘", "문법", "발음"], series: [.init(name: "점수", values: [82, 64, 90])], max: 100, label: "영역별 점수")
      }
    }
  }
}
