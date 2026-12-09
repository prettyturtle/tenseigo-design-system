import SwiftUI
import TenseigoUI

/// 선생님 도장 — 네 도장, 크기, 다시 찍기
struct SchoolStampPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var round = 0

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "네 도장", note: "손글씨 히라가나를 오른쪽 줄부터 세로로 씁니다. もうすこし 는 꾸중이 아니라 격려라 차분한 먹색입니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          ForEach(Array(TSchoolStamp.Kind.allCases.enumerated()), id: \.offset) { i, kind in
            TSchoolStamp(kind: kind, size: TenseigoSpace.s16 + TenseigoSpace.s4, delay: Double(i) * TenseigoDuration.slow * 1000)
          }
        }
        .id(round)
        TButton("다시 찍기", variant: .secondary, size: .sm, leadingIcon: TIcon(.rotateCcw)) { round += 1 }
      }
      CatalogSection(title: "크게", note: "도장은 그림이라 size(pt)를 따르고 큰 글자 설정과 상관없습니다.") {
        TSchoolStamp(kind: .taihenYokudekimashita, size: TenseigoSpace.s16 * 2)
          .id(round)
      }
    }
  }
}
