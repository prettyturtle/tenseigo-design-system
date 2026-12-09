// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/Carousel.page.tsx:46
struct DocSnippet_Data_Display_Carousel_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCarousel("이번 주 장면", index: <#$i#>) { ForEach(<#T##scenes##[DocItem]#>) { s in TCard(variant: .filled, title: s.title, description: s.description) } }
  }
}

// site/src/pages/data-display/Carousel.page.tsx:57
struct DocSnippet_Data_Display_Carousel_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCarousel("소식", autoplay: .seconds(5), peek: false) { <#T##…##EmptyView#> }
  }
}
