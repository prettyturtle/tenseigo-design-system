// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/LanguageSelect.page.tsx:36
struct DocSnippet_Inputs_LanguageSelect_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 앱은 시스템 설정의 앱별 언어를 쓴다 — 앱 안에서는 그 설정을 연다
    TIconButton("화면 언어: 한국어", icon: .languages) {
      UIApplication.shared.open(URL(string: UIApplication.openSettingsURLString)!)
    }
  }
}
