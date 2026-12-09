import SwiftUI
import TenseigoUI

/// PitchAccent — 악센트 번호 · 높낮이 직접
struct PitchAccentPage: View {
  @Environment(\.tenseigo) private var ts

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "악센트 번호", note: "높음은 위 선, 낮음은 아래 선입니다. 내려가는 자리에 꺾인 선이 붙습니다.") {
        HStack(spacing: TenseigoSpace.s6) {
          TPitchAccent(kana: "はし", accent: 1)
          TPitchAccent(kana: "はし", accent: 2)
          TPitchAccent(kana: "はし", accent: 0)
        }
      }
      CatalogSection(title: "높낮이 직접", note: "박마다 높낮이를 직접 줄 수 있습니다.") {
        TPitchAccent(kana: "きょうしつ", levels: [.low, .high, .high, .low])
      }
    }
  }
}
