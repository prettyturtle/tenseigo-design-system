// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/navigation/Pagination.page.tsx:48
struct DocSnippet_Navigation_Pagination_1: View {
  @Environment(\.tenseigo) private var ts
  @State private var page = 1
  var body: some View {

    TPagination(page: <#$page#>, pageCount: 5, label: "단어 목록 쪽")
  }
}

// site/src/pages/navigation/Pagination.page.tsx:63
struct DocSnippet_Navigation_Pagination_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TPagination(page: <#$page#>, pageCount: 20)  // siblings = 1 → 칸 7개
  }
}
