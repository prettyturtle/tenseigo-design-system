// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/actions/CopyButton.page.tsx:26
struct DocSnippet_Actions_CopyButton_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    HStack {
      Text("sc-2026-0412").tenseigoText(ts.type.body, family: .mono)
      TCopyButton(text: "sc-2026-0412", label: "장면 ID 복사")
    }
  }
}

// site/src/pages/actions/CopyButton.page.tsx:47
struct DocSnippet_Actions_CopyButton_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCopyButton(text: <#inviteLink#>, label: "초대 링크 복사", appearance: .button)
  }
}

// site/src/pages/actions/CopyButton.page.tsx:60
struct DocSnippet_Actions_CopyButton_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // sensitive: 이 기기에만 두고 2분 뒤 클립보드에서 지운다(열쇠 · 인증 코드)
    TCopyButton(text: <#apiKey#>, label: "열쇠 복사", sensitive: true)
      .accessibilityHint("이 열쇠는 다시 볼 수 없어요")
  }
}
