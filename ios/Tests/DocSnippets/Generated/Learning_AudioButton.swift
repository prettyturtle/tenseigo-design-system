// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/AudioButton.page.tsx:67
struct DocSnippet_Learning_AudioButton_1: View {
  @Environment(\.tenseigo) private var ts
  @State private var playing: TAudioButtonPlaying = .stopped
  var body: some View {

    TAudioButton(src: Bundle.main.url(forResource: "otsukaresama", withExtension: "mp3"), playing: <#$playing#>)
  }
}

// site/src/pages/learning/AudioButton.page.tsx:82
struct DocSnippet_Learning_AudioButton_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TAudioButton(playing: Binding(get: { <#playing#> }, set: { (<#player.play($0)#>, $0).0 }), size: .md)
  }
}

// site/src/pages/learning/AudioButton.page.tsx:98
struct DocSnippet_Learning_AudioButton_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // src 를 주면 부품이 직접 판단 — 받는 중이면 스피너, 실패하면 다시 듣기
    TAudioButton(src: <#line.audioURL#>, onError: { <#report(line.id)#> })

    // 부모가 재생하면 loading 을 넘긴다
    TAudioButton(playing: Binding(get: { <#player.playing#> }, set: { (<#player.play($0)#>, $0).0 }), loading: <#player.buffering#>)
  }
}

// site/src/pages/learning/AudioButton.page.tsx:122
struct DocSnippet_Learning_AudioButton_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 글자는 화면 언어의 사전(ts.messages.learn.audioSlow) — 한국어 「천천히」 · 일본어 「ゆっくり」
    TAudioButton(src: <#src#>, playing: <#$playing#>)
  }
}
