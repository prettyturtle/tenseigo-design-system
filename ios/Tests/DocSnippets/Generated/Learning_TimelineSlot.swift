// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/TimelineSlot.page.tsx:42
struct DocSnippet_Learning_TimelineSlot_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTimelineSlot(state: .done, month: "4月", day: 7, weekday: "火", title: "入学式", subtitle: "입학식 · 완료", position: .first) { <#open()#> }
    TTimelineSlot(state: .open, month: "4月", day: 14, weekday: "火", title: "先輩にあいさつ", subtitle: "선배에게 인사하기 · 오늘") { <#open()#> }
    TTimelineSlot(state: .locked, month: "4月", day: 20, weekday: "月", title: "お花見", subtitle: "꽃구경 · 4월 20일에 열려요", position: .last)
  }
}
