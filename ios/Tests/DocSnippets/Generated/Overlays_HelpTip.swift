// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/overlays/HelpTip.page.tsx:29
struct DocSnippet_Overlays_HelpTip_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    HStack(spacing: 4) {
      Text("장면 편집기").tenseigoText(ts.type.title)
      THelpTip(label: "장면 편집기 도움말") {
        Text("장면의 대사와 문제를 고쳐요. 바꾼 내용은 자동으로 저장돼요.")
      }
    }
  }
}

// site/src/pages/overlays/HelpTip.page.tsx:53
struct DocSnippet_Overlays_HelpTip_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // TSwitch 는 labelHelp 를 받지 않는다 — 라벨 옆에 THelpTip 을 나란히 둔다
    HStack(spacing: TenseigoSpace.s1) {
      TSwitch("한국어 가능", checked: <#$readsKorean#>)
      THelpTip(label: "한국어 가능 도움말") {
        Text("켜면 검수 기준표에 '한국어 뜻이 맞는가'가 나와요.")
      }
    }
  }
}

// site/src/pages/overlays/HelpTip.page.tsx:77
struct DocSnippet_Overlays_HelpTip_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSteps(steps: [
      TStep(id: "draft", label: "초안", help: "처음 쓰는 단계예요."),
      TStep(id: "polishing", label: "편집 중", help: "사람이 다듬어요."),
      TStep(id: "review", label: "원어민 검수", help: "검수자가 승인하면 넘어가요."),
    ], current: 1)
  }
}
