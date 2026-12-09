// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/marketing/SiteHeader.page.tsx:69
struct DocSnippet_Marketing_SiteHeader_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 앱에는 없다 (사이트 전용) — 같은 메뉴가 필요하면 툴바 + Menu 로 같은 순서 · 같은 문구
    EmptyView()
    .toolbar { ToolbarItem(placement: .primaryAction) { Menu("메뉴") { ForEach(<#T##nav##[DocItem]#>) { Link($0.label, destination: $0.url) } } } }
  }
}

// site/src/pages/marketing/SiteHeader.page.tsx:130
struct DocSnippet_Marketing_SiteHeader_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 앱에는 없다 (사이트 전용) — 같은 묶음이 필요하면 Menu 안 Section 으로 같은 순서 · 같은 문구
    Menu("기능") {
      Section("배우기") { Link("AI 회화", destination: <#chatURL#>); Link("오늘 배운 말", destination: <#wordsURL#>) }
      Section("함께") { Link("학교 · 기관", destination: <#schoolURL#>) }
    }
  }
}
