// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/marketing/AppStoreBadges.page.tsx:47
struct DocSnippet_Marketing_AppStoreBadges_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 앱 안에서는 스토어 배지를 쓰지 않는다 — 메인 사이트(웹)용
    // 앱에서 다른 앱을 권할 때는 SKOverlay · SKStoreProductViewController
  }
}

// site/src/pages/marketing/AppStoreBadges.page.tsx:61
struct DocSnippet_Marketing_AppStoreBadges_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 앱 안에서는 쓰지 않는다
  }
}
