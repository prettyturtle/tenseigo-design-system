// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/overlays/HoverCard.page.tsx:75
struct DocSnippet_Overlays_HoverCard_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // iOS 는 마우스 올림이 없다 — 누르면 같은 카드를 popover 로 (iPad 포인터는 .onHover)
    TButton("다이치 선배", variant: .ghost, size: .sm) { _ = true }
      .popover(isPresented: <#$showCard#>) {
        <#T##TCharacterPreview(character: daichi)##EmptyView#>
        TButton("인물 보기", variant: .secondary, size: .sm) { <#open(daichi)#> }
      }
  }
}
