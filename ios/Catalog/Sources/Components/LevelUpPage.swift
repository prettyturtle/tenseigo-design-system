import SwiftUI
import TenseigoUI

/// LevelUp — 꽃잎 도장 · 조각 · 숫자 넘어감, 다시 보기
struct LevelUpPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var round = 0

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "레벨 업", note: "꽃잎 고리가 찍히고, 숫자가 이전 레벨에서 새 레벨로 넘어가며, 조각이 한 번 흩날립니다(반복하지 않음). 동작 줄이기에서는 다 그려진 모양이 투명도로만 나타납니다.") {
        TLevelUp(level: 5, from: 4, ja: "レベルアップ！", subtitle: "여름 학기 장면이 열렸어요", action: {
          TButton("다시 보기", size: .lg, block: true) { round += 1 }
        }, replay: round)
      }
    }
  }
}
