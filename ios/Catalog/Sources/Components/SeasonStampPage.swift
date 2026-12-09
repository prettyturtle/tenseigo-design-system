import SwiftUI
import TenseigoUI

/// 계절 도장 — 네 계절(각자 고정색), 지금 계절 포인트 · 붉은 잉크
struct SeasonStampPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var round = 0

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "네 계절", note: "기본 색은 그 계절의 고정색이라 넷을 나란히 둬도 각자 제 색입니다. 불꽃놀이는 줄기들이 거의 동시에 터지듯 그어집니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          ForEach(Array(TSeasonStamp.Kind.allCases.enumerated()), id: \.offset) { i, kind in
            TSeasonStamp(kind: kind, size: TenseigoSpace.s16 + TenseigoSpace.s4, delay: Double(i) * TenseigoDuration.slow * 1000)
          }
        }
        .id(round)
        TButton("다시 찍기", variant: .secondary, size: .sm, leadingIcon: TIcon(.rotateCcw)) { round += 1 }
      }
      CatalogSection(title: "색 덮어쓰기", note: "tone: .accent 면 지금 계절 포인트를, .correct 면 붉은 잉크를 따릅니다.") {
        HStack(spacing: TenseigoSpace.s4) {
          TSeasonStamp(kind: .sakura, tone: .accent, animate: false)
          TSeasonStamp(kind: .sakura, tone: .correct, animate: false)
        }
      }
    }
  }
}
