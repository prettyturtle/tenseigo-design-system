import SwiftUI
import TenseigoUI

/// Hero — 알약 · 큰 제목(강조 말) · 설명 · 버튼 · 믿음 줄 · 그림. 좁으면 위아래, 넓으면 두 칸
struct HeroPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var round = 0

  var body: some View {
    // 본문 열(catalogColumn)에 가두지 않는다 — 「자기 폭 768 이상이면 두 칸」을 넓은 칸에서 보여 주는 페이지라서
    ScrollView {
      VStack(alignment: .leading, spacing: TenseigoSpace.s6) {
        Text("자기 폭 768 이상이면 두 칸, 좁으면 위아래로 놓습니다. 알약 · 믿음 줄 · 그림은 차례로 떠오르고, 동작 줄이기에서는 투명도만 바뀝니다.")
          .tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
          .padding(.horizontal, TenseigoSpace.s4)
        THero(
          eyebrow: "봄 · 入学と花見",
          title: { Text("일본에서,\n") + Text("한 번 더").foregroundStyle(ts.colors.accentStrong) + Text(" 자라기.") },
          description: "아기의 첫 말부터 첫 출근 인사까지, 한 사람의 일생을 일본어로 다시 살아 봅니다.",
          actions: {
            TButton("무료로 다시 태어나기", size: .lg) {}
            TButton("1분 미리 듣기", variant: .secondary, size: .lg, leadingIcon: .play) {}
          },
          trust: ["카드 등록 없이 시작", "iOS · Android · 웹"],
          visual: {
            TBrandMark(size: .md)
              .scaleEffect(TenseigoSpace.s4 / TenseigoSpace.s1)
              .frame(height: TenseigoSpace.s16 * 2)
          }
        )
        .id(round)
        TButton("다시 보기", variant: .secondary, size: .sm) { round += 1 }
          .padding(.horizontal, TenseigoSpace.s4)
      }
      .padding(.vertical, TenseigoSpace.s4)
    }
  }
}
