import SwiftUI
import TenseigoUI

/// 끝 흐림 — 넘치는 칩 줄 · 넘치지 않는 줄 · 스크롤 막대 숨김
struct ScrollFogPage: View {
  @State private var picked = "전체"

  private let topics = ["전체", "인사", "편의점", "학교", "동아리", "아르바이트", "병원", "여행", "하나미", "축제"]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "넘치는 줄", note: "더 볼 것이 있는 쪽 끝만 흐립니다. 처음엔 끝 쪽, 밀면 양쪽, 끝까지 밀면 처음 쪽이 흐려집니다.") {
        TScrollFog {
          chips(topics)
        }
      }
      CatalogSection(title: "스크롤 막대 숨김", note: "손가락으로만 미는 칩 줄에서는 스크롤 막대를 숨깁니다.") {
        TScrollFog(hideScrollbar: true) {
          chips(topics.reversed())
        }
      }
      CatalogSection(title: "넘치지 않음", note: "다 들어가면 흐리지 않습니다.") {
        TScrollFog {
          chips(Array(topics.prefix(2)))
        }
      }
    }
  }

  private func chips(_ items: [String]) -> some View {
    HStack(spacing: TenseigoSpace.s2) {
      ForEach(items, id: \.self) { t in
        TChip(t, variant: .filter, selected: Binding(get: { picked == t }, set: { _ in picked = t }))
      }
    }
  }
}
