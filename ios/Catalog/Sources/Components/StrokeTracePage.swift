import SwiftUI
import TenseigoUI

/// StrokeTrace — 따라 쓰기 · 외워서 쓰기
struct StrokeTracePage: View {
  @State private var log = ""
  @Environment(\.tenseigo) private var ts
  // 109 칸 좌표의 획(KanjiVG 와 같은 칸) — 예시라 손으로 단순하게 그린 획이다
  private let ku = ["M72 16C58 30 44 44 34 55C44 66 58 80 72 94"]
  private let ni = ["M30 30C40 32 52 30 62 28", "M22 74C42 72 64 72 88 74"]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "따라 쓰기", note: "흐린 본보기 위에 손가락으로 한 획씩 긋습니다. 방향과 자리를 채점해 통과하면 먹 색이 들고, 아니면 이유를 알려 줍니다.") {
        // 첫 획을 다시 그으면(「다시 쓰기」 뒤) 앞 결과를 지운다
        TStrokeTrace(char: "く", strokes: ku, onStroke: { i, _ in if i == 0 { log = "" } }, onComplete: { log = "다 씀 · 틀린 획 \($0.mistakes)번" })
          .frame(maxWidth: TenseigoSpace.s16 * 5)
        if !log.isEmpty { Text(log).tenseigoText(ts.type.caption) }
      }
      CatalogSection(title: "외워서 쓰기", note: "showModel: false 면 본보기와 시작 동그라미를 숨깁니다. 「획순 보기」 는 획을 차례로 그려 보입니다.") {
        TStrokeTrace(char: "二", strokes: ni, showModel: false)
          .frame(maxWidth: TenseigoSpace.s16 * 5)
      }
    }
  }
}
