// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/feedback/NotificationCenter.page.tsx:72
struct DocSnippet_Feedback_NotificationCenter_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TNotificationCenter(items: <#items#>, onSelect: <#open#>, onMarkRead: <#markRead#>, onMarkAllRead: <#markAllRead#>) {
      if <#hasMore#> { TButton("더 보기", variant: .ghost, size: .sm, action: <#loadNext#>) }
    }
  }
}

// site/src/pages/feedback/NotificationCenter.page.tsx:87
struct DocSnippet_Feedback_NotificationCenter_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TNotificationCenter(items: [])
  }
}
