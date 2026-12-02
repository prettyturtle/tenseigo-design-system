// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/TypewriterText.page.tsx:79
struct DocSnippet_Learning_TypewriterText_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTypewriterText("{今日|きょう}から{高校生|こうこうせい}だね。", finished: <#skip#>) { _ = true }
      .id(<#T##lineId##Int#>)   // 글자 단계는 style: (일본어 기본 ts.type.jaLine)
  }
}

// site/src/pages/learning/TypewriterText.page.tsx:97
struct DocSnippet_Learning_TypewriterText_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTypewriterText("다음 날 아침, 교문 앞.", lang: .ko, speed: 20)
  }
}
