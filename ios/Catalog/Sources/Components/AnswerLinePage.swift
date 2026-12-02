import SwiftUI
import TenseigoUI

/// AnswerLine — 조각 옮기기 · 채점 결과
struct AnswerLinePage: View {
  @State private var value: [String] = []
  @State private var result: TAnswerResult?
  private let tiles = [
    TAnswerTile(id: "watashi", text: "{私|わたし}は"), TAnswerTile(id: "gakusei", text: "{学生|がくせい}"),
    TAnswerTile(id: "desu", text: "です"), TAnswerTile(id: "ka", text: "か"),
  ]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "문장 만들기", note: "조각을 누르면 답 줄 끝으로 날아가 붙고, 떠난 자리는 빈 칸으로 남습니다. 답 줄에서 다시 누르면 원래 자리로 돌아갑니다.") {
        TAnswerLine(tiles: tiles, value: $value, result: result, disabled: result != nil)
        HStack(spacing: TenseigoSpace.s2) {
          TButton("채점", variant: .secondary, size: .sm) { result = grade() }.disabled(value.isEmpty || result != nil)
          TButton("다시", variant: .ghost, size: .sm) {
            result = nil
            value = []
          }
        }
      }
      CatalogSection(title: "결과", note: "정답은 ○, 부분 정답은 △, 오답은 답 줄이 흔들린 뒤 ✓ 입니다.") {
        TAnswerLine(tiles: tiles, value: .constant(["watashi", "gakusei", "desu"]), result: .correct, disabled: true)
        TAnswerLine(tiles: tiles, value: .constant(["gakusei", "watashi", "desu"]), result: .partial, disabled: true)
      }
    }
  }

  private func grade() -> TAnswerResult {
    if value == ["watashi", "gakusei", "desu"] { return .correct }
    return Set(value) == Set(["watashi", "gakusei", "desu"]) ? .partial : .wrong
  }
}
