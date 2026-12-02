// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/Image.page.tsx:90
struct DocSnippet_Data_Display_Image_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TImage(src: "/characters/sakura.png", alt: "사쿠라 — 분홍 머리의 소꿉친구", ratio: 3.0 / 4.0)
  }
}

// site/src/pages/data-display/Image.page.tsx:103
struct DocSnippet_Data_Display_Image_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TImage(src: <#src#>, alt: "교실 배경", ratio: 16.0 / 9.0)
    TImage(src: <#src#>, alt: "교실 배경", ratio: 16.0 / 9.0) { Text("배경 없음") }
  }
}

// site/src/pages/data-display/Image.page.tsx:126
struct DocSnippet_Data_Display_Image_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TImage(src: <#upload.url#>, alt: <#upload.alt#>, ratio: .natural).frame(maxHeight: 240)
    TImage(src: "/characters/sakura.png", alt: "사쿠라", ratio: 1, alignment: .top)
  }
}

// site/src/pages/data-display/Image.page.tsx:189
struct DocSnippet_Data_Display_Image_4: View {
  @Environment(\.tenseigo) private var ts
  let shown = 3
  var more: Int { <#photos.count#> - shown }
  var body: some View {

    LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 6), count: shown), spacing: 6) {
      ForEach(0..<min(shown, <#photos.count#>), id: \.self) { i in
        let last = i == shown - 1 && more > 0
        TImage(src: <#photos[i].src#>, alt: <#photos[i].alt#>, ratio: 1, alignment: .top,
               pressLabel: last ? "사진 \(more)장 더 보기" : nil,
               overlay: { if last { ZStack { ts.colors.scrim; TBadge("+\(more)", tone: .accent, size: .md) } } }
        ) { _ = i; _ = true }
      }
    }
    .tLightbox(isPresented: <#$open#>, images: <#photos#>, index: <#$index#>)
  }
}

// site/src/pages/data-display/Image.page.tsx:233
struct DocSnippet_Data_Display_Image_5: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    LazyVGrid(columns: [GridItem(.adaptive(minimum: 180), spacing: TenseigoSpace.s4)], spacing: TenseigoSpace.s4) {
      ForEach(<#T##photos##[DocItem]#>) { p in TImage(src: p.src, alt: p.alt, ratio: 1) }
    }
  }
}
