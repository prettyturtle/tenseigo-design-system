import SwiftUI
import TenseigoUI

/// 한자 인 — 일곱 도장, 다시 찍기, 다 찍힌 모양 · 색 덮어쓰기
struct SealStampPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var round = 0

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "일곱 도장", note: "1.3배에서 bouncy 로 찍히고 테두리 → 한자 획 순서로 그어집니다. 동작 줄이기면 다 그려진 모양이 투명도로만 나타납니다. 찍히면 성공 진동이 울립니다.") {
        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: TenseigoSpace.s3), count: 4), spacing: TenseigoSpace.s4) {
          ForEach(Array(TSealStamp.Kind.allCases.enumerated()), id: \.offset) { i, kind in
            TSealStamp(kind: kind, size: TenseigoSpace.s16, delay: Double(i) * TenseigoDuration.base * 1000)
          }
        }
        .id(round)
        TButton("다시 찍기", variant: .secondary, size: .sm, leadingIcon: TIcon(.rotateCcw)) { round += 1 }
      }
      CatalogSection(title: "다 찍힌 모양 · 색", note: "animate: false 면 움직임 없이 다 찍힌 모양입니다. tone 으로 정의의 기본 색을 덮어씁니다.") {
        HStack(spacing: TenseigoSpace.s4) {
          TSealStamp(kind: .goukaku, animate: false)
          TSealStamp(kind: .shu, tone: .accent, animate: false)
          TSealStamp(kind: .ken, tone: .text, animate: false)
        }
      }
    }
  }
}
