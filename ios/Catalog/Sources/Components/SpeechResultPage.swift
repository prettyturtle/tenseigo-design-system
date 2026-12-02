import SwiftUI
import TenseigoUI

/// SpeechResult — 말하고 결과 보기 · 낱말 판정 · 받아 적는 중 · 점수 · 다시 듣기
struct SpeechResultPage: View {
  @State private var listening = false
  @State private var step = -1
  private let result: [TSpeechResult.Word] = [.init("お{疲|つか}れ", judge: .correct), .init("{様|さま}", judge: .close), .init("です", judge: .wrong)]
  // 「받아 적는 중」 흉내 — 실제로는 음성 인식의 중간 결과가 들어온다
  private let steps: [(words: [TSpeechResult.Word], interim: String)] = [
    ([], "お"), ([], "おつか"), ([.init("お{疲|つか}れ")], "さま"), ([.init("お{疲|つか}れ"), .init("{様|さま}")], "で"),
  ]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "말하고 결과 보기", note: "마이크를 누르면 받아 적는 중인 글이 옅게 이어지고, 끝나면 낱말마다 판정 · 점수 · 다시 듣기가 나옵니다. 이 예시는 인식 결과를 흉내 내고, 다시 듣기는 견본 소리를 들려줍니다.") {
        if step >= 0 {
          if listening {
            TSpeechResult(words: steps[step].words, interim: steps[step].interim)
          } else {
            TSpeechResult(words: result, score: 72, recordingSrc: CatalogAudio.otsukaresama, modelSrc: CatalogAudio.otsukaresama)
          }
        }
        TMicButton(listening: $listening)
          .frame(maxWidth: .infinity)
      }
      // 듣는 동안 단계를 하나씩 넘기고, 마지막 단계가 지나면 스스로 멈춘다(웹 예제와 같은 흐름)
      .task(id: listening) {
        guard listening else { return }
        for n in steps.indices {
          step = n
          try? await Task.sleep(for: .seconds(0.6))
          if Task.isCancelled { return }
        }
        listening = false
      }
      CatalogSection(title: "결과", note: "맞은 낱말은 정답 색, 다른 낱말은 오답 색, 비슷한 낱말은 정답 색 점선입니다. 판정은 글로도 읽어 줍니다.") {
        TSpeechResult(words: result, score: 72)
      }
      CatalogSection(title: "받아 적는 중", note: "확정된 낱말 뒤에 받아 적는 중인 글을 옅게 잇습니다.") {
        TSpeechResult(words: [.init("お{疲|つか}れ")], interim: "さまで")
      }
    }
  }
}
