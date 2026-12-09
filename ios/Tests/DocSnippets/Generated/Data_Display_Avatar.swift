// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/Avatar.page.tsx:132
struct DocSnippet_Data_Display_Avatar_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TAvatar(name: "다이치 선배", image: { <#T##CharacterFace()##EmptyView#> })
    TAvatar(name: "大地")
    TAvatar(name: "사쿠라")
    TAvatar(name: "Mina Kim", tone: .neutral)
    TAvatar(name: "깨진 그림", src: "data:,")
  }
}

// site/src/pages/data-display/Avatar.page.tsx:156
struct DocSnippet_Data_Display_Avatar_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    HStack {
      TAvatar(name: "다이치", size: .sm, decorative: true)
      Text("다이치 선배 · 배구부 2학년")
    }
  }
}

// site/src/pages/data-display/Avatar.page.tsx:202
struct DocSnippet_Data_Display_Avatar_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    HStack(spacing: 8) {
      TAvatar(name: <#author.name#>, size: .sm, src: <#author.face#>, decorative: true)
      TButton(<#author.name#>, variant: .ghost, size: .sm) { <#openProfile(author)#> }
      Text("·").accessibilityHidden(true)
      TRelativeTime(date: <#post.createdAt#>)
    }
    .tenseigoText(ts.type.caption)
  }
}

// site/src/pages/data-display/Avatar.page.tsx:239
struct DocSnippet_Data_Display_Avatar_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    VStack(alignment: .leading, spacing: 16) {
      HStack(spacing: 16) {
        TAvatar(name: <#user.name#>, size: .xl, src: <#user.face#>, decorative: true)
        VStack(alignment: .leading, spacing: 4) {
          Text(<#T##user.name##String#>).tenseigoText(ts.type.title).accessibilityAddTraits(.isHeader)
          Text(<#T##user.bio##String#>).tenseigoText(ts.type.body).foregroundStyle(ts.colors.textMuted)
          Text("글 **24** · 팔로워 **\(<#T##user.followers.formatted(.number.notation(.compactName))##String#>)** · 팔로잉 **180**")
            .tenseigoText(ts.type.label).foregroundStyle(ts.colors.textMuted)
        }
      }
      HStack(spacing: 8) {
        TButton(<#following#> ? "팔로잉" : "팔로우", variant: <#following#> ? .secondary : .primary, loading: <#loading#>,
          leadingIcon: <#following#> ? TIcon.check : TIcon.userPlus, block: true) { <#toggleFollow()#> }
        TMenu(label: "프로필 더 보기", items: <#more#>, onSelect: { (<#onMore($0)#>, $0).0 },
          trigger: { toggle in TIconButton("프로필 더 보기", icon: TIcon.ellipsis, variant: .outline) { toggle() } })
      }
    }
  }
}

// site/src/pages/data-display/Avatar.page.tsx:293
struct DocSnippet_Data_Display_Avatar_5: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    VStack(alignment: .leading, spacing: 12) {
      TTag(<#T##post.category##String#>, tone: .accent, size: .sm)
      Text(<#T##post.title##String#>).tenseigoText(ts.type.title).accessibilityAddTraits(.isHeader)
      Text(<#T##post.summary##String#>).tenseigoText(ts.type.body).foregroundStyle(ts.colors.textMuted)
      HStack(spacing: 8) {
        <#T##AuthorLine(author: post.author, createdAt: post.createdAt)##EmptyView#>
        Text("·").accessibilityHidden(true)
        Text("읽는 데 \(<#T##post.readMinutes##String#>)분")
      }
      .tenseigoText(ts.type.caption)
    }
  }
}
