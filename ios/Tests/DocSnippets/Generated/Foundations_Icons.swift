// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/foundations/Icons.page.tsx:130
struct DocSnippet_Foundations_Icons_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 같은 SVG 원본(lucide-react 1.63.0)에서 만든 자산 — 웹도 같은 판이면 그림이 같다
    TIcon.heart                            // 장식 (읽지 않음)
    TIcon.heart.size(16).label("좋아요")  // 읽어 주는 그림
  }
}
