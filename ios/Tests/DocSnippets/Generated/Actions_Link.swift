// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/actions/Link.page.tsx:23
struct DocSnippet_Actions_Link_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    Text("처음이라면 \(TLink("학습 안내", href: "#guide"))를 먼저 읽어 보세요.") // 링크 색은 .tenseigo() 아래면 저절로 accentStrong
    TLink("단어장 전체 보기", href: "#all", variant: .standalone)
    TLink("NHK 뉴스 웹 이지", href: "https://www.nhk.or.jp/", variant: .standalone, external: true)
  }
}

// site/src/pages/actions/Link.page.tsx:55
struct DocSnippet_Actions_Link_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    HStack(spacing: TenseigoSpace.s3) {
      TLink("이용약관", href: "/terms", variant: .subtle).tenseigoText(ts.type.caption)
      TLink("개인정보 처리방침", href: "/privacy", variant: .subtle).tenseigoText(ts.type.caption)
    }
  }
}

// site/src/pages/actions/Link.page.tsx:110
struct DocSnippet_Actions_Link_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    if let url = TLink.safeURL(<#post.url#>) { TLink(<#T##post.url##String#>, href: url, external: true) } else { Text(<#T##post.url##String#>) }
  }
}
