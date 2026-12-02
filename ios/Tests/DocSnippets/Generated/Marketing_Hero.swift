// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/marketing/Hero.page.tsx:100
struct DocSnippet_Marketing_Hero_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {

    THero(
      eyebrow: "봄 · 入学と花見",
      title: { Text("일본에서,\n") + Text("한 번 더").foregroundStyle(ts.colors.accentStrong) + Text(" 자라기.") },
      description: "아기의 첫 말부터 첫 출근 인사까지 …",
      actions: {
        TButton("무료로 다시 태어나기", size: .lg) { <#start()#> }
        TButton("1분 미리 듣기", variant: .secondary, size: .lg, leadingIcon: TIcon.play) { <#preview()#> }
      },
      trust: ["카드 등록 없이 시작", "iOS · Android · 웹"],
      visual: { <#T##AppPreview()##EmptyView#> }
    )
  }
}
