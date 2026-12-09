// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/Checklist.page.tsx:65
struct DocSnippet_Data_Display_Checklist_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TChecklist(title: "오늘의 할 일", showProgress: true, items: <#items#>) { id, done in
      <#toggle(id, done)#>
    }
  }
}

// site/src/pages/data-display/Checklist.page.tsx:87
struct DocSnippet_Data_Display_Checklist_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TChecklist(title: "배포 전 확인", ordered: true, showProgress: true, items: [
      .init(id: "checks", label: "검사 통과", done: true),
      .init(id: "voice", label: "모든 대사 음성 통과", description: "12개 중 11개 통과", href: <#audioURL#>, linkLabel: "음성 화면으로"),
      .init(id: "release", label: "공개일 확인"),
    ])
  }
}
