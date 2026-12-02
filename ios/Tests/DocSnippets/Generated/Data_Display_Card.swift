// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/Card.page.tsx:376
struct DocSnippet_Data_Display_Card_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCard(
      variant: .elevated,
      media: { <#T##SceneArt()##EmptyView#> },
      leading: { TAvatar(name: "大", size: .sm, decorative: true) },
      title: "先輩に挨拶",
      description: "선배에게 인사하기 · 3과",
      trailing: { TTag("오늘", tone: .accent, size: .sm) },
      footer: { Text("듣기 8문항 · 약 6분") }
    ) { <#openScene()#> }
  }
}

// site/src/pages/data-display/Card.page.tsx:420
struct DocSnippet_Data_Display_Card_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCard(title: "꾸준히", description: "하루 15분", selected: <#goal#> == "15") { _ = "15" }
  }
}

// site/src/pages/data-display/Card.page.tsx:479
struct DocSnippet_Data_Display_Card_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCard(
      leading: { TAvatar(name: <#author.name#>, size: .sm, src: <#author.face#>, decorative: true) },
      title: <#author.name#>,
      description: <#author.bio#>,
      trailing: { TMenu(label: "글 더 보기", items: <#more#>, onSelect: { (<#onMore($0)#>, $0).0 },
        trigger: { toggle in TIconButton("글 더 보기", icon: TIcon.ellipsis, size: .sm) { toggle() } }) },
      footer: {
        HStack {
          TRelativeTime(date: <#post.createdAt#>)
          Spacer()
          TIconButton("좋아요", icon: TIcon.heart, size: .sm, pressed: <#$liked#>, fillWhenPressed: true, pop: true)
            .accessibilityValue(<#T##likes.formatted(.number.notation(.compactName))##String#>)
          Text(<#T##likes.formatted(.number.notation(.compactName))##String#>).accessibilityHidden(true)
          TButton("댓글 \(<#T##post.comments##String#>)", variant: .ghost, size: .sm, leadingIcon: TIcon.messageCircle) { <#openComments()#> }
        }
      }
    ) {
      TTruncate(<#post.body#>, lines: 3)
      TImage(src: <#post.photo#>, alt: <#post.photoAlt#>, ratio: 16.0 / 9.0)
    }
  }
}

// site/src/pages/data-display/Card.page.tsx:536
struct DocSnippet_Data_Display_Card_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCard(
      media: { TImage(src: <#post.cover#>, alt: "", ratio: 16.0 / 9.0, radius: .none) },
      title: <#post.title#>,
      description: <#post.summary#>,
      footer: { HStack { Text(<#T##post.author.name##String#>); Text("·").accessibilityHidden(true); TRelativeTime(date: <#post.createdAt#>) } }
    ) { <#open(post)#> }
  }
}

// site/src/pages/data-display/Card.page.tsx:669
struct DocSnippet_Data_Display_Card_7: View {
  @Environment(\.tenseigo) private var ts
  @Environment(\.openURL) private var openURL
  var body: some View {
    TCard(padding: .sm,
      media: { TImage(src: <#link.image#>, alt: "", ratio: 40.0 / 21.0, radius: .none) },
      title: <#link.title#>,
      description: <#link.description#>,
      footer: { Label(<#T##link.domain##String#>, systemImage: "link") }
    ) { openURL(<#link.url#>) }
  }
}

// site/src/pages/data-display/Card.page.tsx:696
struct DocSnippet_Data_Display_Card_8: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCard(leading: { TIcon.mapPin.foregroundStyle(ts.colors.accentStrong) }, title: <#place.name#>, description: <#place.address#>) {
      HStack(spacing: 12) {
        TCopyButton(text: <#place.address#>, label: "주소 복사", appearance: .button)
        TLink("길 찾기", href: <#T##place.mapURL##String#>, variant: .standalone, external: true)   // 지도 앱이 있으면 앱으로 열린다
      }
    }
  }
}

// site/src/pages/data-display/Card.page.tsx:730
struct DocSnippet_Data_Display_Card_9: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {

    TCard(padding: .sm,
      leading: {
        VStack(spacing: 0) {
          Text(<#event.date#>, format: .dateTime.month(.defaultDigits)).tenseigoText(ts.type.caption)
          Text(<#event.date#>, format: .dateTime.day()).tenseigoText(ts.type.headline).monospacedDigit()
        }
        .frame(width: 48, height: 48)
        .background(ts.colors.accentSoft, in: RoundedRectangle(cornerRadius: TenseigoRadius.md))
        .foregroundStyle(ts.colors.accentStrong)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Text(<#event.date#>, format: .dateTime.month().day()))
      },
      title: <#event.title#>,
      description: <#event.where#>
    ) { <#open(event)#> }
  }
}

// site/src/pages/data-display/Card.page.tsx:778
struct DocSnippet_Data_Display_Card_10: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    ZStack(alignment: .topTrailing) {
      TCard(padding: .sm, media: { TImage(src: <#p.image#>, alt: "", ratio: 1) }, title: <#p.name#>) { <#open(p)#> } content: {
        TPrice(amount: <#p.price#>, original: <#p.original#>, size: .sm)
      }
      TIconButton("\(<#T##p.name##String#>) 찜하기", icon: .heart, variant: .tonal, size: .sm, pressed: <#$wished#>, fillWhenPressed: true, pop: true)
        .padding(TenseigoSpace.s2)
    }
  }
}

// site/src/pages/data-display/Card.page.tsx:809
struct DocSnippet_Data_Display_Card_11: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    LazyVGrid(columns: [GridItem(.adaptive(minimum: 180), spacing: TenseigoSpace.s4)], spacing: TenseigoSpace.s4) {
      ForEach(<#T##items##[DocItem]#>) { p in
        TCard(padding: .sm, media: { TImage(src: p.image, alt: "", ratio: 1) }, title: p.name) { <#open(p)#> }
      }
    }
  }
}
