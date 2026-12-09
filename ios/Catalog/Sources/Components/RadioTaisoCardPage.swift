import SwiftUI
import TenseigoUI

/// 라디오 체조 출석 카드 — 날짜 격자, 방금 찍은 칸만 움직임, 개근 도장, 해님 · 出
struct RadioTaisoCardPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var stamped = 10
  @State private var latest: Int?

  private func days(_ n: Int) -> [TRadioTaisoDay] {
    (0..<14).map { i in
      let day = 21 + i
      return TRadioTaisoDay(label: "\(day)", date: "7월 \(day)일", stamped: i < n, weekend: [5, 6, 12, 13].contains(i))
    }
  }

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "출석 카드", note: "날짜 칸에 해님 도장이 하나씩 쌓입니다. 방금 찍은 칸만 움직이고, 하루도 빠지지 않으면 머리에 皆勤 도장이 찍힙니다. 토 · 일은 날짜 글자 색만 다릅니다.") {
        TRadioTaisoCard(days: days(stamped), owner: "はると", latest: latest)
        HStack(spacing: TenseigoSpace.s2) {
          TButton("오늘 출석", size: .sm) {
            guard stamped < 14 else { return }
            latest = stamped
            stamped += 1
          }
          .disabled(stamped == 14)
          TButton("처음부터", variant: .secondary, size: .sm) {
            stamped = 0
            latest = nil
          }
        }
      }
      CatalogSection(title: "出 도장", note: "stamp: .shusseki 면 해님 대신 出 도장을 찍습니다.") {
        TRadioTaisoCard(days: days(7), title: "あさの ラジオ体操", stamp: .shusseki)
      }
    }
  }
}
