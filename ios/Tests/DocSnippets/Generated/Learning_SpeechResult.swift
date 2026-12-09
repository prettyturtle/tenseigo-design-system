// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/SpeechResult.page.tsx:134
struct DocSnippet_Learning_SpeechResult_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSpeechResult(
      words: [.init("お{疲|つか}れ", judge: .correct), .init("{様|さま}", judge: .close), .init("です", judge: .wrong)],
      score: 72, recordingSrc: <#myRecordingURL#>, modelSrc: <#lineURL#>
    )
  }
}

// site/src/pages/learning/SpeechResult.page.tsx:156
struct DocSnippet_Learning_SpeechResult_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSpeechResult(
      words: [.init("お{疲|つか}れ", judge: .correct), .init("{様|さま}", judge: .missing), .init("です", judge: .correct)]
    )
  }
}

// site/src/pages/learning/SpeechResult.page.tsx:174
struct DocSnippet_Learning_SpeechResult_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSpeechResult(words: <#row.words#>, variant: .compact, label: "인식 결과")
  }
}

// site/src/pages/learning/SpeechResult.page.tsx:199
struct DocSnippet_Learning_SpeechResult_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSpeechResult(
      words: [.init("How", judge: .correct), .init("are", judge: .close), .init("you", judge: .wrong), .init("today?", judge: .missing)],
      score: 64, wordLang: "en"
    )

    // 표 칸 안에
    TSpeechResult(words: <#row.words#>, variant: .compact, label: "인식 결과", wordLang: "en")
  }
}
