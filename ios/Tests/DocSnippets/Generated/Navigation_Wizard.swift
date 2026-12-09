// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/navigation/Wizard.page.tsx:125
struct DocSnippet_Navigation_Wizard_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TWizard(
      steps: [
        TWizardStep(id: "goal", label: "하루 목표") { <#T##GoalStep()##EmptyView#> },
        TWizardStep(id: "name", label: "이름", validate: { await <#checkName(name)#> }) { <#T##NameStep()##EmptyView#> },
        TWizardStep(id: "check", label: "확인") { <#T##Summary()##EmptyView#> },
      ],
      current: <#$current#>,
      onFinish: { await <#submit()#> }
    )
  }
}

// site/src/pages/navigation/Wizard.page.tsx:154
struct DocSnippet_Navigation_Wizard_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TWizard(steps: <#steps#>, current: <#$current#>, actions: .bottom, onFinish: { await <#submit()#> })
  }
}
