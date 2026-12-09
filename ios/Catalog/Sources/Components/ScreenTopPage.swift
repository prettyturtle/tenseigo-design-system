import SwiftUI
import TenseigoUI

/// 화면 맨 위 큰 제목 칸 — 위 부제 · 큰 제목 · 아래 부제 · 오른쪽 그림 · 아래 버튼, 가장자리 여백 끄기
struct ScreenTopPage: View {
  var body: some View {
    ScreenTopDemo().tToaster()
  }
}

private struct ScreenTopDemo: View {
  @Environment(\.toast) private var toast
  @Environment(\.tenseigo) private var ts

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "모든 칸", note: "위 막대 바로 아래에 두고 내용과 같이 흘러갑니다. 큰 글자에서 글은 줄을 바꾸고 그림은 크기 그대로 오른쪽에 남습니다.") {
        TScreenTop(
          upper: "11월 27일 금요일",
          title: "오늘의 일과",
          lower: "새 장면 2개가 열렸어요. 아침 조회부터 시작해요.",
          headingLevel: .h2,
          inset: false,
          art: { TAvatar(name: "桜", size: .lg, decorative: true) },
          bottom: { TButton("일과 목표 바꾸기", variant: .secondary, size: .sm) { toast.show("일과 목표를 바꿔요", id: "screentop-goal") } }
        )
      }
      CatalogSection(title: "제목만", note: "부제 · 그림 · 버튼은 모두 고를 수 있습니다.") {
        TScreenTop(title: "단어장", headingLevel: .h2, inset: false)
        TScreenTop(upper: "3과", title: "先輩に挨拶", headingLevel: .h2, inset: false)
      }
    }
  }
}
