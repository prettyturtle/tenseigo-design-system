import SwiftUI
import TenseigoUI

/// 별점 — 고르기 md · sm, 읽기 전용(반 별), 비활성
struct RatingPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var stars = 0
  @State private var small = 3

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "고르기", note: "별마다 누르는 칸이 44 입니다. 한 번 고르면 0 으로 되돌리지 않습니다.") {
        TRating("장면 평가", value: $stars)
        Text(stars == 0 ? "아직 고르지 않았습니다." : "고른 별: \(stars)").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
      CatalogSection(title: "작은 별", note: "별 그림만 16 으로 작아지고 누르는 칸은 그대로 44 입니다.") {
        TRating("평가", value: $small, size: .sm)
      }
      CatalogSection(title: "보여 주기", note: "값만 넘기면 읽기 전용입니다. 소수는 가까운 0.5 로 맞춰 반 별까지 그리고, 읽기 프로그램은 그림 하나로 읽습니다.") {
        TRating("평균 평가", value: 3.5)
        TRating("평균 평가", value: 4.3, size: .sm)
        TRating("평균 평가", value: 2.5, size: .sm)
      }
      CatalogSection(title: "비활성", note: "누를 수 없고 흐리게 그립니다.") {
        TRating("평가", value: .constant(4))
          .disabled(true)
      }
    }
  }
}
