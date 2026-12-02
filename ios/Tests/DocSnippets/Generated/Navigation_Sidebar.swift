// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/navigation/Sidebar.page.tsx:112
struct DocSnippet_Navigation_Sidebar_1: View {
  @Environment(\.tenseigo) private var ts
  @State private var value = "scenes"
  @State private var collapsed = false
  var body: some View {

    TSidebar(
      sections: [
        TSidebarSection(id: "main", items: [TSidebarItem(id: "home", label: "홈", icon: TIcon.home)]),
        TSidebarSection(id: "content", label: "콘텐츠", items: [
          TSidebarItem(id: "scenes", label: "장면", icon: TIcon.clapperboard, count: 128),
          TSidebarItem(id: "audio", label: "음성", icon: TIcon.fileAudio, count: 12),
        ]),
      ],
      value: <#$value#>,
      collapsed: collapsed,
      header: { TBrand(size: .sm, suffix: "백오피스") }
    )
  }
}
