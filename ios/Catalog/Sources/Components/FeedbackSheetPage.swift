import SwiftUI
import TenseigoUI

/// FeedbackSheet — 정답 · 부분 정답 · 오답 시트
struct FeedbackSheetPage: View {
  @State private var result: TFeedbackResult = .correct
  @State private var open = false
  @State private var speech = CatalogSpeech()

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "결과 시트", note: "시트가 올라오면 도장이 찍히고 진동합니다. 올라오는 동안에는 버튼을 받지 않아, 두 번 눌러 결과를 못 보고 넘어가지 않습니다.") {
        ForEach(TFeedbackResult.allCases, id: \.self) { r in
          TButton(name(r), variant: .secondary) {
            result = r
            open = true
          }
        }
      }
    }
    .tFeedbackSheet(
      isPresented: $open,
      result: result,
      subtitle: "선배에게 딱 맞는 인사예요",
      answer: "お{疲|つか}れ{様|さま}です！",
      myAnswer: result == .partial ? "おつかれさまでした" : nil,
      explanation: result == .wrong ? "「ご苦労様です」는 윗사람이 아랫사람을 격려할 때 쓰는 말이라, 선배에게는 「お疲れ様です」가 맞아요." : nil,
      onContinue: {
        speech.stop()
        open = false
      },
      onReplay: { speech.play("お{疲|つか}れ{様|さま}です！") }
    )
    .onDisappear { speech.stop() }
  }

  private func name(_ r: TFeedbackResult) -> String {
    switch r {
    case .correct: "정답"
    case .partial: "부분 정답"
    case .wrong: "오답"
    }
  }
}
