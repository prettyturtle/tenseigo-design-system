// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/actions/IconButton.page.tsx:168
struct DocSnippet_Actions_IconButton_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TIconButton("재생", icon: TIcon.play, variant: .filled) { }
    TIconButton("말하기", icon: TIcon.mic, variant: .tonal) { }
    TIconButton("다시 듣기", icon: TIcon.volume2, variant: .outline) { }
    TIconButton("더 보기", icon: TIcon.ellipsis) { }
  }
}

// site/src/pages/actions/IconButton.page.tsx:192
struct DocSnippet_Actions_IconButton_2: View {
  @Environment(\.tenseigo) private var ts
  @State private var liked = false
  var body: some View {

    TIconButton("좋아요", icon: TIcon.heart, variant: .tonal, size: .lg,
      pressed: <#$liked#>, fillWhenPressed: true, pop: true)   // 제어
    TIconButton("단어장에 저장", icon: TIcon.bookmark, defaultPressed: true, fillWhenPressed: true, pop: true)  // 비제어
  }
}

// site/src/pages/actions/IconButton.page.tsx:213
import TenseigoUI
struct DocSnippet_Actions_IconButton_3: View {
  @Environment(\.tenseigo) private var ts
  @State private var dark = false  // 앱이 저장한 밝기 설정으로 시작한다
  var body: some View {


    TThemeToggle(isDark: $dark, size: .lg)
  }
}

// site/src/pages/actions/IconButton.page.tsx:245
struct DocSnippet_Actions_IconButton_4: View {
  @AppStorage("themeMode") private var themeMode = "system"
  @Environment(\.tenseigo) private var ts // 지금 보이는 밝기(ts.theme) — 앱 루트의 .tenseigo 아래 화면(설정 화면)에서 읽는다. 루트 자신이 읽으면 늘 밝게다
  var body: some View {

    // 설정 화면
    TSegmentedControl("화면 모드", options: [
      TSegmentOption(value: "system", label: "시스템 설정"),
      TSegmentOption(value: "light", label: "라이트"),
      TSegmentOption(value: "dark", label: "다크"),
    ], value: $themeMode)

    // 설정 화면의 테마 버튼 — 지금 보이는 밝기를 보여 주고, 누르면 그 반대로 고정한다
    TThemeToggle(isDark: Binding(get: { ts.theme == .dark }, set: { themeMode = $0 ? "dark" : "light" }))

    // 앱 루트 — nil 이면 기기 설정을 따라간다(SwiftUI 기본)
    <#T##ContentView()##EmptyView#>
      .tenseigo(theme: themeMode == "light" ? .light : themeMode == "dark" ? .dark : nil)
  }
}

// site/src/pages/actions/IconButton.page.tsx:292
import TenseigoUI
struct DocSnippet_Actions_IconButton_5: View {
  @Environment(\.tenseigo) private var ts
  @State private var dark = false
  var body: some View {
    // 앱은 서버가 먼저 그리지 않아 맞출 일이 없다 — 저장된 설정으로 바로 그린다


    TThemeToggle(isDark: $dark, size: .sm)
  }
}

// site/src/pages/actions/IconButton.page.tsx:340
struct DocSnippet_Actions_IconButton_6: View {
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

// site/src/pages/actions/IconButton.page.tsx:383
struct DocSnippet_Actions_IconButton_7: View {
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
