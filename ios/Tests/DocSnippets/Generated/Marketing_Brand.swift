// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/marketing/Brand.page.tsx:27
struct DocSnippet_Marketing_Brand_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    Link(destination: <#home#>) { TBrand() }.accessibilityLabel("Tenseigo 홈")
  }
}

// site/src/pages/marketing/Brand.page.tsx:39
struct DocSnippet_Marketing_Brand_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TBrand(size: .sm, suffix: "백오피스")
  }
}

// site/src/pages/marketing/Brand.page.tsx:58
struct DocSnippet_Marketing_Brand_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    Link(destination: <#home#>) { TBrand(wordmark: .responsive) }.accessibilityLabel("Tenseigo 홈")
  }
}

// site/src/pages/marketing/Brand.page.tsx:81
struct DocSnippet_Marketing_Brand_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TBrand()
    TBrand(mark: "A", size: .sm, suffix: "사이트 A")
    TBrand(mark: "B", size: .sm, suffix: "사이트 B")
  }
}
