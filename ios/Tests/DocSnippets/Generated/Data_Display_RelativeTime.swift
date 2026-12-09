// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/RelativeTime.page.tsx:45
struct DocSnippet_Data_Display_RelativeTime_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TRelativeTime(date: <#comment.createdAt#>)
    // TimelineView(.everyMinute) 로 1분마다 다시 센다
  }
}
