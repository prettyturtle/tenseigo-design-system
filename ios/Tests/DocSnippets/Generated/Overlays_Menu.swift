// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/overlays/Menu.page.tsx:143
struct DocSnippet_Overlays_Menu_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TMenu(
      label: "더 보기",
      items: [
        .item(value: "replay", label: "다시 듣기", icon: TIcon.volume2),
        .item(value: "save", label: "단어장에 넣기", icon: TIcon.bookmarkPlus),
        .separator,
        .item(value: "delete", label: "이 기록 지우기", icon: TIcon.trash2, danger: true),
      ],
      onSelect: { value in <#T##…##EmptyView#> },
      trigger: { toggle in TIconButton("더 보기", icon: .ellipsis) { toggle() } }
    )
  }
}

// site/src/pages/overlays/Menu.page.tsx:176
struct DocSnippet_Overlays_Menu_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TMenu(label: "정렬", items: <#sorts#>, selectedValue: <#sort#>, onSelect: { _ = $0 },
      trigger: { toggle in TButton(<#label#>, variant: .secondary, leadingIcon: TIcon.arrowDownUp) { toggle() } })
  }
}

// site/src/pages/overlays/Menu.page.tsx:200
struct DocSnippet_Overlays_Menu_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TMenu(label: "보기", items: [
        .toggle(value: "reading", label: "읽는 법", isOn: <#$reading#>),   // Toggle — 메뉴가 닫히지 않는다
        .toggle(value: "meaning", label: "뜻", isOn: <#$meaning#>),
        .separator,
        .toggle(value: "jaOnly", label: "日本語だけ", lang: "ja", isOn: <#$jaOnly#>),
      ], trigger: { toggle in TButton("보기", variant: .secondary, leadingIcon: TIcon.eye) { toggle() } })
  }
}

// site/src/pages/overlays/Menu.page.tsx:231
struct DocSnippet_Overlays_Menu_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TMenu(label: "공유", presentation: .auto, items: [
        .item(value: "link", label: "링크 복사", icon: TIcon.link2, description: "받은 사람은 앱에서 이 장면을 열어요"),
        .item(value: "image", label: "그림으로 저장", icon: TIcon.imageDown, description: "대사와 인물을 한 장에 담아요"),
      ], onSelect: { value in <#T##…##EmptyView#> },
      trigger: { toggle in TButton("공유", variant: .secondary, leadingIcon: TIcon.share2) { toggle() } })
  }
}
