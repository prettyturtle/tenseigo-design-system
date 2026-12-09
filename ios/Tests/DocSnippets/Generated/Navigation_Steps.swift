// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/navigation/Steps.page.tsx:92
struct DocSnippet_Navigation_Steps_1: View {
  @Environment(\.tenseigo) private var ts
  @State private var current = 1
  var body: some View {

    TSteps(
      steps: [
        TStep(id: "goal", label: "목표", description: "하루 15분"),
        TStep(id: "level", label: "수준"),
        TStep(id: "voice", label: "목소리"),
        TStep(id: "done", label: "시작"),
      ],
      current: current,
      onStepPress: { current = $0 }
    )
  }
}

// site/src/pages/navigation/Steps.page.tsx:156
struct DocSnippet_Navigation_Steps_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCard(divided: true, title: "배송 현황", description: "주문 번호 20261126-0412",
      trailing: { TTag("배송 중", tone: .accent, size: .sm) },
      footer: { TButton("배송 상태 새로고침", variant: .secondary, size: .sm) { <#refresh()#> } }) {
      TSteps(
        steps: <#delivery.enumerated().map { i, s in TStep(id: s.id, label: s.label, description: i < current ? s.doneAt : s.pending) }#>,
        current: <#current#>,
        orientation: .vertical,
        label: "배송 단계"
      )
      .padding(16)
    }
  }
}
