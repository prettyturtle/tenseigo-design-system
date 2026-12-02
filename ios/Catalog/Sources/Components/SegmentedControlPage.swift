import SwiftUI
import TenseigoUI

/// 세그먼트 — md · lg, block, 아이콘, 꺼진 칸, 좁은 칸 줄 바꿈, 비활성
struct SegmentedControlPage: View {
  @State private var script = "hira"
  @State private var view = "grid"
  @State private var csat = "3"

  private let scripts = [TSegmentOption(value: "hira", label: "히라가나"), TSegmentOption(value: "kata", label: "가타카나"), TSegmentOption(value: "kanji", label: "한자+후리가나")]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "크기", note: "칸 높이 md 30 · lg 36 입니다. 칸은 모두 같은 너비이고, 고른 표시가 칸 번호만큼 옮겨 갑니다.") {
        TSegmentedControl("글자 표시 md", options: scripts, value: $script)
        TSegmentedControl("글자 표시 lg", options: scripts, value: $script, size: .lg)
      }
      CatalogSection(title: "부모 너비 채우기", note: "block 을 주면 부모 너비를 채웁니다.") {
        TSegmentedControl("결제 주기", options: [TSegmentOption(value: "m", label: "월간"), TSegmentOption(value: "y", label: "연간 · 36% 할인")], block: true)
      }
      CatalogSection(title: "아이콘", note: "칸 글자 앞에 아이콘을 둡니다.") {
        TSegmentedControl("보기 방식", options: [TSegmentOption(value: "grid", label: "칸", icon: .layoutGrid), TSegmentOption(value: "list", label: "목록", icon: .list)], value: $view)
      }
      CatalogSection(title: "꺼진 칸", note: "꺼진 칸은 흐리게 그리고 고를 수 없습니다. 처음 값은 첫 활성 칸입니다.") {
        TSegmentedControl("난이도", options: [TSegmentOption(value: "easy", label: "쉬움", disabled: true), TSegmentOption(value: "mid", label: "보통"), TSegmentOption(value: "hard", label: "어려움")])
      }
      CatalogSection(title: "좁은 칸 — 줄 바꿈", note: "칸이 좁으면 옆 여백이 먼저 줄고, 그래도 모자라면 글이 가운데 정렬로 줄을 바꾸며 칸이 높아집니다. 글을 자르지 않습니다.") {
        TSegmentedControl("상담 만족도", options: [
          TSegmentOption(value: "1", label: "매우 불만", icon: .angry),
          TSegmentOption(value: "2", label: "불만", icon: .frown),
          TSegmentOption(value: "3", label: "보통", icon: .meh),
          TSegmentOption(value: "4", label: "만족", icon: .smile),
          TSegmentOption(value: "5", label: "매우 만족", icon: .laugh),
        ], value: $csat, size: .lg, block: true)
      }
      CatalogSection(title: "비활성", note: "누를 수 없고 흐리게 그립니다.") {
        TSegmentedControl("비활성", options: scripts, defaultValue: "kata")
          .disabled(true)
      }
    }
  }
}
