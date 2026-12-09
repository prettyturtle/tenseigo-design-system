// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/foundations/Seasons.page.tsx:150
struct DocSnippet_Foundations_Seasons_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 루트에서 계절을 내려 주면 ts.colors.accent 가 그 계절 색이 된다
    <#T##ContentView()##EmptyView#>
      .tenseigo(theme: .light, season: .autumn, density: .app)
  }
}

// site/src/pages/foundations/Seasons.page.tsx:173
@main struct LearnApp: App {
  // 사용자가 고른 밝기만 저장 — nil 이면 기기의 다크 모드를 따른다
  @AppStorage("tenseigo.theme") private var theme: TenseigoTheme?

  var body: some Scene {
    WindowGroup {
      <#T##ContentView().tenseigo(theme: theme, density: .app)##EmptyView#>
    }
  }
}
struct DocSnippet_Foundations_Seasons_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {

    // 화면 안에서는 ts 하나로 — 이 영역만 가을로 보이려면 .tenseigo(season: .autumn)
    Text("오늘의 단어").tenseigoText(ts.type.title).foregroundStyle(ts.colors.text)
  }
}
