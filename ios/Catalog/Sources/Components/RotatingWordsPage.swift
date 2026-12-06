import SwiftUI
import TenseigoUI

/// RotatingWords — 문장 속 낱말 바뀜(자리 폭이 낱말을 따라감), 계속 돌기, 가장 긴 낱말 폭 고정(slotWidth)
struct RotatingWordsPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var round = 0

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "한 바퀴 뒤 멈춤", note: "바뀌는 자리는 지금 낱말의 폭만 차지합니다. 낱말이 바뀌면 자리 폭이 부드럽게 늘거나 줄어, 뒤 글이 건너뛰지 않고 따라 움직입니다. 기본은 한 바퀴 돈 뒤 첫 낱말에서 멈춥니다. 화면 읽기는 바뀌지 않는 한 문장만 읽습니다.") {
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
      CatalogSection(title: "가운데 맞춘 제목 — slotWidth", note: "가운데 맞춘 제목은 낱말 폭이 바뀌면 줄 전체가 좌우로 흔들립니다. slotWidth 를 longest 로 주면 자리를 가장 긴 낱말 폭에 고정해 앞뒤 글이 움직이지 않습니다.") {
        TRotatingWords(before: "일본어로 ", words: ["주문", "길 묻기", "자기소개", "인사"], after: " 하기", rounds: 0, slotWidth: .longest)
          .tenseigoText(ts.type.title)
          .foregroundStyle(ts.colors.text)
          .frame(maxWidth: .infinity)
      }
    }
  }
}
