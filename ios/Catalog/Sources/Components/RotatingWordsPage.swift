import SwiftUI
import TenseigoUI

/// RotatingWords — 문장 속 낱말 바뀜(자리 폭 고정), 계속 돌기
struct RotatingWordsPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var round = 0

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "한 바퀴 뒤 멈춤", note: "자리는 가장 긴 낱말 폭이라 뒤 글이 들썩이지 않습니다. 기본은 한 바퀴 돈 뒤 첫 낱말에서 멈춥니다. 화면 읽기는 바뀌지 않는 한 문장만 읽습니다.") {
        TRotatingWords(before: "일본어로 ", words: ["주문", "길 묻기", "자기소개", "인사"], after: " 하기")
          .tenseigoText(ts.type.title)
          .foregroundStyle(ts.colors.text)
          .id(round)
        TButton("다시 보기", variant: .secondary, size: .sm) { round += 1 }
      }
      CatalogSection(title: "계속 돌기", note: "rounds 0 이면 계속 돕니다. 동작 줄이기면 첫 낱말에 멈춰 있습니다.") {
        TRotatingWords(words: ["봄", "여름", "가을", "겨울"], after: "에도 매일 한 장면", interval: TenseigoDuration.deliberate * 2, rounds: 0)
          .tenseigoText(ts.type.headline)
          .foregroundStyle(ts.colors.accentStrong)
      }
    }
  }
}
