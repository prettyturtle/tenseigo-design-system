// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/backoffice/UiTextProvider.page.tsx:170
struct DocSnippet_Backoffice_UiTextProvider_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {

    Text(ts.messages.ui.cancel)                                         // 취소 · キャンセル
    Text(TenseigoMessages.fill(ts.messages.ui.paletteCount, ["n": 12]))  // {n} 자리 채우기
    Text(TenseigoMessages.fillJosa("{f:이/가} 비어 있음", ["f": <#field#>]))  // 받침에 맞는 조사
    Text(ts.messages.status["ready"] ?? "")                              // 상태 코드 → 이름
  }
}
