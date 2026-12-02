// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/ChatThread.page.tsx:141
struct DocSnippet_Learning_ChatThread_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TChatThread(messages: <#messages#>, typing: <#waiting#> ? "하루" : nil) {
      <#T##Composer(onSend: send)##EmptyView#>
    }
  }
}

// site/src/pages/learning/ChatThread.page.tsx:162
struct DocSnippet_Learning_ChatThread_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TChatThread(messages: <#messages#>, typing: <#waiting#> ? "하루" : nil) {
      TChatComposer(text: <#$draft#>, suggestions: <#suggestions#>, disabled: <#waiting#>, onSend: <#send#>)
    }
  }
}

// site/src/pages/learning/ChatThread.page.tsx:188
struct DocSnippet_Learning_ChatThread_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TChatThread(messages: <#messages#>, label: "지민과 대화", plain: true) {
      TChatComposer(text: <#$draft#>, label: "메시지", lang: .ko, onSend: <#send#>)
    }
    // 한 말: TChatMessage(id: "2", side: .me, line: "좋아", time: "오전 8:05",
    //   status: .failed, onRetry: { resend("2") }, quote: .init(name: "지민", text: "7시 어때?"),
    //   divider: "11월 27일 목요일")
  }
}
