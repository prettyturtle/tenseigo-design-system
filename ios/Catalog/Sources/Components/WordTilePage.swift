import SwiftUI
import TenseigoUI

/// WordTile — 두께 · 빈 칸 · 틀린 곳 찾기
struct WordTilePage: View {
  @State private var picked: Int?
  private let tiles = ["{私|わたし}は", "{学校|がっこう}に", "{行|い}きました", "{昨日|きのう}"]
  private let wrong = 3

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "조각", note: "누르면 아래 두께만큼 눌려 들어갑니다. 빈 칸은 조각이 떠난 자리로, 크기가 조각과 같습니다.") {
        TFlowLayout(spacing: TenseigoSpace.s2) {
          TWordTile(text: "{猫|ねこ}", pron: "네코")
          TWordTile(text: "{猫|ねこ}", pron: "네코", empty: true)
          TWordTile(text: "かわいい").disabled(true)
        }
      }
      CatalogSection(title: "틀린 곳 찾기", note: "조각 하나를 누르면 채점합니다. 틀린 곳은 정답 칠, 잘못 고른 조각은 오답 칠로 바닥에 붙습니다.") {
        TFlowLayout(spacing: TenseigoSpace.s2) {
          ForEach(tiles.indices, id: \.self) { i in
            // 채점한 뒤에는 남은 조각도 누를 수 없다(웹과 같다) — 「다시」 로 처음부터
            TWordTile(text: tiles[i], state: state(i)) { picked = i }
              .disabled(picked != nil && state(i) == .idle)
          }
        }
        TButton("다시", variant: .ghost, size: .sm) { picked = nil }
          .disabled(picked == nil)
      }
    }
  }

  private func state(_ i: Int) -> TWordTileState {
    guard let picked else { return .idle }
    return i == wrong ? .correct : i == picked ? .wrong : .idle
  }
}
