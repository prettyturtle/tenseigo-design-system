import SwiftUI
import TenseigoUI

/// KanaCard — 소리 듣고 고르기 · 문제 카드
struct KanaCardPage: View {
  @State private var picked: Int?
  private let kana = ["か", "が", "きゃ", "っ"]
  private let answer = 0

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "소리 듣고 고르기", note: "카드를 누르면 바로 채점합니다. 정답은 ○, 오답은 흔들린 뒤 ✓ 가 오른쪽 아래에 찍히고, 나머지는 흐려집니다.") {
        LazyVGrid(columns: [GridItem(.flexible(), spacing: TenseigoSpace.s3), GridItem(.flexible())], spacing: TenseigoSpace.s3) {
          ForEach(kana.indices, id: \.self) { i in
            TKanaCard(kana: kana[i], index: i + 1, state: state(i)) { picked = i }
          }
        }
        TButton("다시", variant: .ghost, size: .sm) { picked = nil }
      }
      CatalogSection(title: "고른 상태", note: "채점 전에 고른 카드는 안쪽 테두리와 바탕으로 표시합니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          TKanaCard(kana: "か", index: 1, state: .selected) {}
          TKanaCard(kana: "が", index: 2) {}
        }
      }
      CatalogSection(title: "문제 카드", note: "readonly 면 누를 수 없는 그림 카드입니다. 다섯 글자가 넘으면 한 단계 작은 글자로 씁니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          TKanaCard(kana: "さくら", readonly: true)
          TKanaCard(kana: "ありがとうございます", readonly: true)
        }
      }
    }
  }

  private func state(_ i: Int) -> TChoiceCardState {
    guard let picked else { return .idle }
    if i == picked { return i == answer ? .correct : .wrong }
    return .dim
  }
}
