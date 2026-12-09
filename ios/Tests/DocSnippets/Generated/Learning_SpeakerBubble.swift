// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/SpeakerBubble.page.tsx:69
struct DocSnippet_Learning_SpeakerBubble_1: View {
  @Environment(\.tenseigo) private var ts
  @State private var revealed = false
  var body: some View {

    TSpeakerBubble(
      name: "다나카 선생님", role: "담임", avatarText: "田", tone: .neutral,
      line: "では、{教科書|きょうかしょ}の{十|じゅっ}ページを{開|ひら}いてください。",
      pron: "[데와, 쿄-카쇼노 줏페-지오 히라이테 쿠다사이]",
      meaning: "그럼, 교과서 10쪽을 펴 주세요.",
      revealed: $revealed,
      footer: { TAudioButton(src: Bundle.main.url(forResource: "line", withExtension: "mp3"), size: .sm, slow: false) }
    )
  }
}

// site/src/pages/learning/SpeakerBubble.page.tsx:100
struct DocSnippet_Learning_SpeakerBubble_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSpeakerBubble(
      name: "나", avatarText: "나", tone: .neutral, side: .me,
      line: "{元気|げんき}です！", pron: "[겡키데스!]", meaning: "잘 지내요!", revealable: false
    )
  }
}

// site/src/pages/learning/SpeakerBubble.page.tsx:122
struct DocSnippet_Learning_SpeakerBubble_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSpeakerBubble(
      name: "사쿠라", avatarText: "桜", line: "{今日|きょう}もお{疲|つか}れ。",
      pron: "[쿄-모 오츠카레]", revealable: false, progress: <#playedRatio#>
    )
  }
}

// site/src/pages/learning/SpeakerBubble.page.tsx:144
struct DocSnippet_Learning_SpeakerBubble_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSpeakerBubble(
      name: "민지", avatarText: "민", line: "3시 어때?\n역 앞에서 봐요",
      revealable: false, plain: true,
      quote: { Text("「내일 몇 시에 만나?」에 답장").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted).padding(.bottom, TenseigoSpace.s2) }
    )
  }
}

// site/src/pages/learning/SpeakerBubble.page.tsx:174
struct DocSnippet_Learning_SpeakerBubble_5: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSpeakerBubble(
      name: "튜터", avatarText: "튜", line: "「{名前|なまえ}」는 이름이라는 뜻이에요.\n「お{名前|なまえ}は？」 하고 물어봐요.",
      revealable: false, plain: true, plainRuby: true
    )
  }
}

// site/src/pages/learning/SpeakerBubble.page.tsx:196
struct DocSnippet_Learning_SpeakerBubble_6: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSpeakerBubble(name: "사쿠라", avatarText: "桜", line: "{明日|あした}ね！", revealable: false)
    TSpeakerBubble(name: "사쿠라", line: "{遅|おく}れないでよ。", revealable: false, identity: .continued)
    TSpeakerBubble(name: "나", side: .me, line: "うん！", revealable: false, identity: .hidden)
  }
}

// site/src/pages/learning/SpeakerBubble.page.tsx:216
struct DocSnippet_Learning_SpeakerBubble_7: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSpeakerBubble(name: "나", side: .me, line: "{明日|あした}は{図書館|としょかん}で", meaning: "내일은 도서관에서", revealable: false, faded: <#sending#>)
  }
}
