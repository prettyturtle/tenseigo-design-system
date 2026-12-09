import SwiftUI
import Testing
@testable import TenseigoUI

// 기대값은 웹 lib/random · FeedbackSheet 도우미를 같은 입력으로 Node 에서 돌려 얻은 값이다
@Suite struct ChoiceCardRules {
  @Test func labelOrderLikeTheWeb() {
    let l = TenseigoMessages.builtin(.ko).learn
    let a = TChoiceCard<EmptyView>.label(index: 2, text: "お{疲|つか}れ", meaning: "수고", state: .wrong, l)
    #expect(a == "\(TenseigoMessages.fill(l.choiceIndex, ["n": 2])), お疲れ, 수고, \(l.wrong)")
    #expect(TChoiceCard<EmptyView>.label(index: nil, text: nil, meaning: "잘 먹겠습니다", state: .idle, l) == "잘 먹겠습니다")
  }

  @Test func gradedStatesStopPressing() {
    #expect(TChoiceCardState.allCases.filter(\.graded) == [.correct, .wrong, .dim])
    #expect(ChoiceShell<EmptyView>.became(.correct)(.selected, .correct))
    #expect(!ChoiceShell<EmptyView>.became(.correct)(.correct, .correct))
    #expect(!ChoiceShell<EmptyView>.became(.correct, if: false)(.selected, .correct))
  }

  @Test func wordTileNames() {
    let l = TenseigoMessages.builtin(.ko).learn
    #expect(TWordTile.name("私は", state: .idle, l) == "私は")
    #expect(TWordTile.name("私は", state: .correct, l) == "私は, \(l.correct)")
  }
}

@Suite struct AnswerLineRules {
  let tiles = [TAnswerTile(id: "a", text: "{私|わたし}は"), TAnswerTile(id: "b", text: "{学生|がくせい}"), TAnswerTile(id: "c", text: "です", label: "데스")]

  @Test func movesAppendAndReturnHome() {
    #expect(TAnswerLine.moved([], id: "b", toLine: true) == ["b"])
    #expect(TAnswerLine.moved(["b"], id: "b", toLine: true) == ["b"])
    #expect(TAnswerLine.moved(["b", "a", "c"], id: "a", toLine: false) == ["b", "c"])
  }

  @Test func sentenceAndSpoken() {
    let l = TenseigoMessages.builtin(.ko).learn
    #expect(TAnswerLine.sentence(tiles: tiles, value: ["c", "x", "a"]) == "데스 私は")
    #expect(TAnswerLine.spoken(result: nil, sentence: "", l) == "")
    #expect(TAnswerLine.spoken(result: .partial, sentence: "私は", l) == "\(l.partial). 私は")
    #expect(TAnswerLine.becamePass(nil, .partial) && TAnswerLine.becameWrong(.correct, .wrong) && !TAnswerLine.becameWrong(.wrong, .wrong))
  }
}

@Suite struct MatchPairsRules {
  @Test func shuffleLikeTheWeb() {
    let got = [1, 2, 7, 42, -3, 4_294_967_297].map { TMatchPairs.shuffle(Array("abcdef"), seed: $0).map(String.init).joined() }
    #expect(got == ["ebfcad", "acdfbe", "ebcdfa", "baefcd", "efbacd", "ebfcad"])
  }
}

@Suite struct FeedbackSheetRules {
  @Test func diffLikeTheWeb() {
    let d1 = TFeedbackSheetRules.diff("おつかれさまです！", "お疲れ様です！")
    #expect(d1.mine == [1..<3, 4..<6] && d1.correct == [1..<2, 3..<4])
    let d2 = TFeedbackSheetRules.diff("おつかれさまでした", "おつかれさまです！")
    #expect(d2.mine == [7..<9] && d2.correct == [7..<9])
    #expect(TFeedbackSheetRules.diff("", "あい").correct == [0..<2])
    #expect(TFeedbackSheetRules.diff("いぬ", "いぬ").mine.isEmpty)
  }

  @Test func closestAnswerLikeTheWeb() {
    #expect(TFeedbackSheetRules.closestAnswer("おつかれさまです！", "お{疲|つか}れ{様|さま}です！") == "おつかれさまです！")
    #expect(TFeedbackSheetRules.closestAnswer("お疲れさまです", "お{疲|つか}れ{様|さま}です！") == "お疲れ様です！")
  }

  @Test func copyStampAndArm() {
    let l = TenseigoMessages.builtin(.ko).learn, ui = TenseigoMessages.builtin(.ko).ui
    #expect(TFeedbackSheetRules.copy(.wrong, l, ui) == (l.feedbackWrong, l.retry))
    #expect(TFeedbackSheetRules.copy(.partial, l, ui).cta == ui.continue)
    #expect(TFeedbackSheetRules.stamp(.partial) == .sankaku)
    #expect(TFeedbackSheetRules.armDelay(reduced: true, slow: TenseigoDuration.slow) == 0)
    #expect(TFeedbackSheetRules.armDelay(reduced: false, slow: TenseigoDuration.slow) == TenseigoDuration.slow)
  }
}
