import SwiftUI
import TenseigoUI

/// 툴팁 — 위 · 아래, 이름표 · 설명
struct TooltipPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var taps = 0
  @State private var saves = 0

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "이름표", note: "길게 누르면 말풍선이 뜨고, 손을 뗀 뒤 1.5초 머뭅니다. 트랙패드를 올려도 뜹니다. 짧게 누르면 버튼이 그대로 눌립니다.") {
        HStack(spacing: TenseigoSpace.s6) {
          TIconButton("천천히 듣기", icon: .snail) { taps += 1 }
            .tTooltip("천천히 듣기")
          TIconButton("아래에 이름표", icon: .snail) { taps += 1 }
            .tTooltip("아래에 이름표", placement: .bottom)
        }
        .padding(.vertical, TenseigoSpace.s8)
        Text("누른 횟수: \(taps)").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
      CatalogSection(title: "덧붙이는 설명", note: "kind 를 description 으로 주면 말풍선 글을 덧붙이는 설명으로 읽어 줍니다. 이름표는 트리거 이름과 같아 따로 읽지 않습니다.") {
        TIconButton("저장", icon: .save) { saves += 1 }
          .tTooltip("오늘 기록을 기기에 저장해요", kind: .description)
          .padding(.top, TenseigoSpace.s8)
        Text("누른 횟수: \(saves)").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
    }
  }
}
