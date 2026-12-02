// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/navigation/Breadcrumb.page.tsx:57
struct DocSnippet_Navigation_Breadcrumb_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 앱 화면은 NavigationStack 뒤로가기를 쓴다 — iPad·Mac 백오피스 화면용
    <#T##TBreadcrumb( items: [ TBreadcrumbItem(label: "콘텐츠", href: "/content"), TBreadcrumbItem(label: "1학년"), TBreadcrumbItem(label: "1학기"), TBreadcrumbItem(label: "3과 · 先輩に挨拶"), TBreadcrumbItem(label: "장면 2"), ], onNavigate: { index in navigate(index) } )##EmptyView#>
  }
}

// site/src/pages/navigation/Breadcrumb.page.tsx:89
struct DocSnippet_Navigation_Breadcrumb_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    <#T##TBreadcrumb(items: path, maxItems: 3)##EmptyView#>
  }
}
