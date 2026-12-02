// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/RubyText.page.tsx:90
struct DocSnippet_Learning_RubyText_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TRubyText("お{疲|つか}れ{様|さま}です！", pron: "[오츠카레사마데스]")   // 글자 단계는 style: (기본 ts.type.jaLine)
  }
}

// site/src/pages/learning/RubyText.page.tsx:106
struct DocSnippet_Learning_RubyText_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TRubyText("{私|わたし}は{中学生|ちゅうがくせい}です。")
  }
}

// site/src/pages/learning/RubyText.page.tsx:123
struct DocSnippet_Learning_RubyText_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {

    TRubyText("{私|わたし}は{中学生|ちゅうがくせい}です。…", style: ts.type.jaLine)
      .frame(width: 240, alignment: .leading)
  }
}

// site/src/pages/learning/RubyText.page.tsx:137
struct DocSnippet_Learning_RubyText_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TRubyText("{今日|きょう}もお{疲|つか}れ。", showReading: false)
  }
}

// site/src/pages/learning/RubyText.page.tsx:153
struct DocSnippet_Learning_RubyText_5: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TRubyText("お{疲|つか}れ{様|さま}です！", timings: [0, 0.3, 0.75, 0.95, 1.4, 1.6, 1.85], currentTime: <#player.currentTime#>)
    TRubyText("{今日|きょう}もお{疲|つか}れ。", progress: 0.5)
  }
}
