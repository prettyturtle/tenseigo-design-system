import SwiftUI
import TenseigoUI

/// 스탬프 랠리 — 칸 모으기, 방금 모은 칸만 찍힘, 다 모으면 하나마루
struct StampRallyPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var collected = 3
  @State private var latest: Int?

  private let all: [(TStampDefinition, String)] = [
    (.sakura, "봄 · お花見"), (.hanabi, "여름 · 夏祭り"), (.momiji, "가을 · 紅葉狩り"), (.yuki, "겨울 · お正月"),
    (.fuji, "富士山"), (.torii, "鳥居"),
  ]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "랠리 카드", note: "칸마다 도장을 모으고 진행 막대가 찹니다. 방금 모은 칸만 찍히는 움직임이고, 다 모으면 머리에 하나마루가 찍힙니다. 카드 폭에 따라 3 · 4 · 5 · 6 열입니다.") {
        TStampRally(
          title: "一年スタンプラリー",
          description: "다 모으면 하나마루",
          slots: all.enumerated().map { i, s in TStampRallySlot(stamp: s.0, label: s.1, collected: i < collected) },
          latest: latest
        )
        HStack(spacing: TenseigoSpace.s2) {
          TButton("하나 모으기", size: .sm) {
            guard collected < all.count else { return }
            latest = collected
            collected += 1
          }
          .disabled(collected == all.count)
          TButton("처음부터", variant: .secondary, size: .sm) {
            collected = 0
            latest = nil
          }
        }
      }
      CatalogSection(title: "명소 도장", note: "스탬프 랠리 칸에 쓰는 명소 도장입니다.") {
        HStack(spacing: TenseigoSpace.s4) {
          TStamp(stamp: .fuji)
          TStamp(stamp: .torii)
        }
      }
    }
  }
}
