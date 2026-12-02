import SwiftUI
import TenseigoUI

/// 앱 화면 틀 — 위 막대 · 굴러가는 본문 · 아래 칸. 화면 하나를 통째로 띄워 안전 영역 · 스크롤 선 · 큰 글자를 본다
struct AppScreenPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var screen: Demo?

  enum Demo: String, Identifiable {
    case cta, plain
    var id: String { rawValue }
  }

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "위 막대 + 아래 버튼", note: "위 막대는 상태 표시줄까지, 아래 칸은 홈 표시줄까지 제 바탕을 칠하고 본문이 그 사이로 굴러갑니다. 본문이 막대 밑으로 들어가면 막대에 아래 선이 나타납니다. 넓은 화면에서 본문은 가운데 열입니다.") {
        TButton("화면 열기", variant: .secondary, size: .sm) { screen = .cta }
      }
      CatalogSection(title: "여백 없는 본문", note: "padded: false 면 목록 줄처럼 가장자리까지 채웁니다.") {
        TButton("화면 열기", variant: .secondary, size: .sm) { screen = .plain }
      }
    }
    .fullScreenCover(item: $screen) { demo in
      switch demo {
      case .cta:
        TAppScreen(top: { TTopBar(title: "오늘 배운 말", onClose: { screen = nil }) }, bottom: {
          TBottomCTA(primary: .init("복습 시작") { screen = nil })
        }) {
          VStack(alignment: .leading, spacing: TenseigoSpace.s4) {
            ForEach(1...20, id: \.self) { i in
              TCard(padding: .sm, title: "先輩 \(i)", description: "선배 · 3과")
            }
          }
        }
      case .plain:
        WordListScreen { screen = nil }.tToaster()
      }
    }
  }
}

/// 여백 없는 본문 — 줄을 누르면 갈 곳을 토스트로 알린다(토스트는 이 화면 안에서 뜬다)
private struct WordListScreen: View {
  let close: () -> Void
  @Environment(\.toast) private var toast

  var body: some View {
    TAppScreen(padded: false, top: { TTopBar(title: "단어장", onClose: close) }) {
      TList(variant: .plain) {
        ForEach(1...30, id: \.self) { i in
          TListItem("단어 \(i)", description: "뜻", chevron: true) { toast.show("단어 \(i) 뜻을 열어요", id: "appscreen-word") }
        }
      }
    }
  }
}
