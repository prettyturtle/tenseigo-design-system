// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/navigation/ScreenStack.page.tsx:82
struct DocSnippet_Navigation_ScreenStack_1: View {
  @Environment(\.tenseigo) private var ts
  @State private var path: [String] = []
  var body: some View {

    NavigationStack(path: <#$path#>) {
      <#T##Timetable { id in path.append(id) }##EmptyView#>
        .navigationDestination(for: String.self) { id in <#T##SceneStart(id: id)##EmptyView#> }
    }
  }
}
