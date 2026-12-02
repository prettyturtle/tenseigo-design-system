// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/navigation/ScreenTop.page.tsx:37
struct DocSnippet_Navigation_ScreenTop_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TScreenTop(
      upper: "11월 27일 금요일",
      title: "오늘의 일과",
      lower: "새 장면 2개가 열렸어요. 아침 조회부터 시작해요.",
      art: { TStamp(stamp: .maru, size: 64) },
      bottom: { TButton("일과 목표 바꾸기", variant: .secondary, size: .sm) { } }
    )
  }
}
