import SwiftUI
import TenseigoUI

/// 채점 표시(선생님 빨간 펜) — 여덟 표시, 물결 밑줄, 다시 찍기
struct TeacherMarksPage: View {
  @Environment(\.tenseigo) private var ts
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize
  @State private var round = 0

  private let marks: [(TStampDefinition, String)] = [
    (.nijuumaru, "◎ 아주 잘함"), (.sankaku, "△ 부분 정답"), (.hoshi, "☆ 별"), (.oohanamaru, "큰 하나마루 — 만점"),
    (.kurukuru, "くるくる — 잘한 줄"), (.namisen, "물결 밑줄"), (.yajirushi, "화살표 — 다시 보기"), (.kagikakko, "「」 강조"),
  ]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "여덟 표시", note: "기본 ○ ✓ 💮 와 같은 굵기 · 색의 펜 자국입니다. 테두리 없이 펜 한두 획이 0.9초 안에 그어집니다. 동작 줄이기면 다 그려진 모양이 투명도로만 나타납니다.") {
        // 아주 큰 글자에서는 두 줄로 — 좁은 칸에서 이름이 잘리지 않게
        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: TenseigoSpace.s3), count: dynamicTypeSize.isAccessibilitySize ? 2 : 4), spacing: TenseigoSpace.s4) {
          ForEach(Array(marks.enumerated()), id: \.offset) { i, m in
            VStack(spacing: TenseigoSpace.s1) {
              TStamp(stamp: m.0, size: TenseigoSpace.s16, delay: Double(i) * TenseigoDuration.base * 1000)
              Text(m.1).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted).multilineTextAlignment(.center)
                // 격자 줄 높이를 다른 폭으로 잰 뒤 줄여 말줄임하지 않게 — 필요한 줄 수만큼 늘린다
                .fixedSize(horizontal: false, vertical: true)
                .accessibilityHidden(true)
            }
          }
        }
        .id(round)
        TButton("다시 찍기", variant: .secondary, size: .sm, leadingIcon: TIcon(.rotateCcw)) { round += 1 }
      }
      CatalogSection(title: "물결 밑줄", note: "밑줄 칠 글의 폭에 맞춘 낮은 상자에 그립니다. 글을 가리키는 장식이라 보통 읽지 않습니다.") {
        HStack(alignment: .top, spacing: TenseigoSpace.s3) {
          TStamp(stamp: .maru, size: TenseigoSpace.s10, decorative: true)
            .accessibilityHidden(true)
          TRubyText("{本当|ほんとう}にありがとうございます。")
            .overlay(alignment: .bottom) {
              // 낮은 상자 안에 비율대로(웹 viewBox meet) — 가로가 남으면 가운데
              GeometryReader { g in
                let box = TStampDefinition.namisen.viewBox
                TStamp(stamp: .namisen, size: min(g.size.width, g.size.height * box.width / box.height), delay: TStampDefinition.maru.duration * 1000, decorative: true)
                  .frame(width: g.size.width, height: g.size.height)
              }
              .frame(height: TenseigoSpace.s5)
                .offset(y: TenseigoSpace.s3)
            }
        }
        .id(round)
      }
    }
  }
}
