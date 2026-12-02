// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/actions/IconButton.page.tsx:154
struct DocSnippet_Actions_IconButton_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TIconButton("재생", icon: TIcon.play, variant: .filled) { }
    TIconButton("말하기", icon: TIcon.mic, variant: .tonal) { }
    TIconButton("다시 듣기", icon: TIcon.volume2, variant: .outline) { }
    TIconButton("더 보기", icon: TIcon.ellipsis) { }
  }
}

// site/src/pages/actions/IconButton.page.tsx:178
struct DocSnippet_Actions_IconButton_2: View {
  @Environment(\.tenseigo) private var ts
  @State private var liked = false
  var body: some View {

    TIconButton("좋아요", icon: TIcon.heart, variant: .tonal, size: .lg,
      pressed: <#$liked#>, fillWhenPressed: true, pop: true)   // 제어
    TIconButton("단어장에 저장", icon: TIcon.bookmark, defaultPressed: true, fillWhenPressed: true, pop: true)  // 비제어
  }
}

// site/src/pages/actions/IconButton.page.tsx:199
import TenseigoUI
struct DocSnippet_Actions_IconButton_3: View {
  @Environment(\.tenseigo) private var ts
  @State private var dark = false  // 앱이 저장한 밝기 설정으로 시작한다
  var body: some View {


    TThemeToggle(isDark: $dark, size: .lg)
  }
}

// site/src/pages/actions/IconButton.page.tsx:226
import TenseigoUI
struct DocSnippet_Actions_IconButton_4: View {
  @Environment(\.tenseigo) private var ts
  @State private var dark = false
  var body: some View {
    // 앱은 서버가 먼저 그리지 않아 맞출 일이 없다 — 저장된 설정으로 바로 그린다


    TThemeToggle(isDark: $dark, size: .sm)
  }
}

// site/src/pages/actions/IconButton.page.tsx:274
struct DocSnippet_Actions_IconButton_5: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    ZStack(alignment: .bottomTrailing) {
      <#T##WordList().safeAreaPadding(.bottom, 96)##EmptyView#>
      TMenu(label: "단어 추가", items: [
          .item(value: "type", label: "직접 입력", icon: TIcon.penLine),
          .item(value: "photo", label: "사진에서 가져오기", icon: TIcon.camera),
          .item(value: "scene", label: "장면에서 가져오기", icon: TIcon.clapperboard),
        ], onSelect: { (<#go($0)#>, $0).0 },
        trigger: { toggle in
          TIconButton("단어 추가", icon: <#open#> ? TIcon.x : TIcon.plus, variant: .filled, size: .lg) { toggle() }
            .shadow(color: .black.opacity(ts.elevation[2].opacity), radius: ts.elevation[2].blur / 2, y: ts.elevation[2].y)
        })
      .padding(16)
    }
  }
}

// site/src/pages/actions/IconButton.page.tsx:317
struct DocSnippet_Actions_IconButton_6: View {
  @Environment(\.tenseigo) private var ts
  @State private var liked = false
  var likes: Int { <#base#> + (liked ? 1 : 0) }
  var body: some View {

    HStack(spacing: 0) {
      TIconButton("좋아요", icon: TIcon.heart, pressed: <#$liked#>, fillWhenPressed: true, pop: true)
        .accessibilityValue(likes.formatted(.number.notation(.compactName).locale(Locale(identifier: "ko_KR"))))
      Text(likes.formatted(.number.notation(.compactName).locale(Locale(identifier: "ko_KR"))))
        .monospacedDigit().accessibilityHidden(true)
    }
  }
}
