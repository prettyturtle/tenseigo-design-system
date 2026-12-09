import SwiftUI
import TenseigoUI

extension TTourTarget {
  static let catalogListen = TTourTarget("listen")
  static let catalogWords = TTourTarget("words")
}

/// 투어 — 대상을 비추는 단계 안내, 대상 없는 단계는 가운데, 이전 · 다음 · 건너뛰기
struct TourPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var open = false
  @State private var step = 0
  @State private var reason = ""

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "단계 안내", note: "대상만 뚫린 막 위에 카드가 붙습니다. 단계가 바뀌면 뚫린 자리가 미끄러지고, 마지막 단계는 대상 없이 화면 가운데에 뜹니다. 막은 뒤 화면 누름을 막습니다.") {
        TButton("안내 시작", size: .sm) {
          step = 0
          open = true
        }
        Text(reason.isEmpty ? "아직 닫지 않았습니다." : "닫은 까닭: \(reason)").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
      CatalogSection(title: "비출 대상", note: "대상에 .tourAnchor(…) 를 달고, 화면 맨 위에 .tTour(…) 를 답니다.") {
        HStack(spacing: TenseigoSpace.s4) {
          TIconButton("대사 듣기", icon: TIcon(.volume2), variant: .outline) {}
            .tourAnchor(.catalogListen)
          TButton("단어장", variant: .secondary, leadingIcon: TIcon(.bookOpen)) {}
            .tourAnchor(.catalogWords)
        }
      }
    }
    .tTour(isPresented: $open, step: $step, steps: [
      TTourStep(target: .catalogListen, title: "대사 듣기", body: "누르면 지금 대사를 다시 들려줘요."),
      TTourStep(target: .catalogWords, title: "단어장", body: "모르는 말을 모아 두는 곳이에요.", placement: .top),
      TTourStep(title: "준비 끝", body: "이제 첫 장면을 시작해 볼까요?"),
    ]) { why in
      reason = String(describing: why)
      open = false
    }
  }
}
