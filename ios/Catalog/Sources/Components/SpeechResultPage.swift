import SwiftUI
import TenseigoUI

/// SpeechResult — 낱말 판정 · 받아 적는 중 · 점수 · 다시 듣기
struct SpeechResultPage: View {
  var body: some View {
    CatalogScroll {
      CatalogSection(title: "결과", note: "맞은 낱말은 정답 색, 다른 낱말은 오답 색, 비슷한 낱말은 정답 색 점선입니다. 판정은 글로도 읽어 줍니다.") {
        TSpeechResult(words: [.init("お{疲|つか}れ", judge: .correct), .init("{様|さま}", judge: .close), .init("です", judge: .wrong)], score: 72)
      }
      CatalogSection(title: "받아 적는 중", note: "확정된 낱말 뒤에 받아 적는 중인 글을 옅게 잇습니다.") {
        TSpeechResult(words: [.init("お{疲|つか}れ")], interim: "さまで")
      }
    }
  }
}
