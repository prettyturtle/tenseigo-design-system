import SwiftUI
import TenseigoUI

/// SpeechResult — 말하고 결과 보기 · 낱말 판정 · 받아 적는 중 · 누락 · 글자만 모양 · 점수 · 다시 듣기
struct SpeechResultPage: View {
  @State private var listening = false
  @State private var step = -1
  private let result: [TSpeechResult.Word] = [.init("お{疲|つか}れ", judge: .correct), .init("{様|さま}", judge: .close), .init("です", judge: .wrong)]
  // 본보기 「お疲れ様です」 중 「様」를 말하지 않음
  private let missed: [TSpeechResult.Word] = [.init("お{疲|つか}れ", judge: .correct), .init("{様|さま}", judge: .missing), .init("です", judge: .correct)]
  // 영어 학습 앱 — 본보기 「How are you today?」
  private let english: [TSpeechResult.Word] = [.init("How", judge: .correct), .init("are", judge: .close), .init("you", judge: .wrong), .init("today?", judge: .missing)]
  // 관리 화면 「학습자 녹음」 표의 줄 — 인식 결과가 없는 줄은 빈 상태로
  private let rows: [(who: String, words: [TSpeechResult.Word], score: Int?)] = [
    ("김민지", [.init("お{疲|つか}れ", judge: .correct), .init("{様|さま}", judge: .close), .init("です", judge: .wrong)], 72),
    ("이도윤", [.init("{今日|きょう}は", judge: .correct), .init("いい", judge: .correct), .init("{天気|てんき}", judge: .close), .init("です", judge: .missing), .init("ね", judge: .wrong)], 58),
    ("박서준", [], nil),
  ]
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
      CatalogSection(title: "빠뜨린 낱말 — 누락", note: "본보기 문장에 있는데 말하지 않은 낱말은 .missing 으로 넘깁니다. 바탕을 칠하지 않고 짧은 점선과 옅은 글자로 빈자리를 보이고, 「様, 누락」으로 읽습니다.") {
        TSpeechResult(words: missed)
      }
      CatalogSection(title: "표 칸 안에 — 글자만 모양", note: "variant: .compact 는 점수 · 듣기 버튼 · 낱말 상자 없이 판정 바탕과 밑줄만 칠한 글입니다. 비슷함은 긴 점선, 오답은 실선, 누락은 짧은 점선 밑줄이고, 글 크기와 색은 놓인 칸을 따릅니다. 인식된 말이 없으면 「인식된 말 없음」을 보입니다. 관리 화면 표에서는 label 을 「인식 결과」처럼 넘깁니다.") {
        TTable(caption: "학습자 녹음", hideCaption: true, density: .compact, columns: [TTableColumn("학습자"), TTableColumn("인식 결과"), TTableColumn("발음 점수", numeric: true)]) {
          ForEach(rows, id: \.who) { r in
            TTableRow(header: r.who) {
              TSpeechResult(words: r.words, variant: .compact, label: "인식 결과")
              Text(r.score.map(String.init) ?? "—")
            }
          }
        }
        TSpeechResult(words: result + [.init("ね", judge: .missing)], variant: .compact)
      }
      CatalogSection(title: "일본어가 아닌 문장", note: "일본어가 아닌 문장은 wordLang 에 언어를 넘깁니다(예: en). 낱말과 받아 적는 중인 글만 그 언어 발음으로 읽고, 「, 정답」 같은 판정 글자와 「인식된 말 없음」은 화면 언어 그대로 읽습니다. 후리가나 표기는 읽지 않고 글자 그대로 기본 글꼴로 그립니다.") {
        TSpeechResult(words: english, score: 64, wordLang: "en")
        TSpeechResult(words: english, variant: .compact, label: "인식 결과", wordLang: "en")
      }
    }
  }
}
