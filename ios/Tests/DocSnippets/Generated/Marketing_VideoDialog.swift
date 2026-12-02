// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/marketing/VideoDialog.page.tsx:64
struct DocSnippet_Marketing_VideoDialog_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TVideoDialog(title: "사쿠라의 한마디", src: <#videoURL#>, poster: <#posterURL#>,
      captions: [.init(src: <#jaVTT#>, srcLang: "ja", label: "日本語", isDefault: true)])
  }
}

// site/src/pages/marketing/VideoDialog.page.tsx:87
struct DocSnippet_Marketing_VideoDialog_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TVideoDialog(title: "사쿠라의 한마디", src: <#videoURL#>, poster: <#posterURL#>, captions: <#captions#>, inline: true)
  }
}

// site/src/pages/marketing/VideoDialog.page.tsx:113
struct DocSnippet_Marketing_VideoDialog_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 앱은 누른 뒤에 WKWebView 를 만든다 — 그 전에는 미리보기 그림만
    if <#loaded#> { <#T##EmbedWebView(url: embedURL).aspectRatio(16/9, contentMode: .fit)##EmptyView#> }
    else { TImage(src: <#poster#>, alt: "", ratio: 16.0 / 9.0, radius: .lg, pressLabel: "사쿠라의 한마디 영상 불러오기") { _ = true } }
  }
}
