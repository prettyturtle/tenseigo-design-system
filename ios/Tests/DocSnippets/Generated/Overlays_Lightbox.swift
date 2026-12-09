// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/overlays/Lightbox.page.tsx:70
struct DocSnippet_Overlays_Lightbox_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    ForEach(<#T##photos.indices##Range<Int>#>, id: \.self) { i in
      TImage(src: <#photos[i].src#>, alt: <#photos[i].alt#>, ratio: 3.0 / 4.0) { _ = i; _ = true }
    }
    .tLightbox(isPresented: <#$open#>, images: <#photos#>, index: <#$index#>)
  }
}

// site/src/pages/overlays/Lightbox.page.tsx:89
struct DocSnippet_Overlays_Lightbox_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TImage(src: <#src#>, alt: <#alt#>, ratio: 3.0 / 4.0, radius: .lg) { _ = true }
      .tLightbox(isPresented: <#$open#>, images: [.init(src: <#src#>, alt: <#alt#>)])
  }
}
