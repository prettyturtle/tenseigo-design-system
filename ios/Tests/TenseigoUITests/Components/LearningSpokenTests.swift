import SwiftUI
import Testing
@testable import TenseigoUI

/// 일본어 조각만 일본어 음성으로 읽히는지 — AttributedString 의 languageIdentifier 구간으로 본다
private func jaRuns(_ a: AttributedString) -> [String] {
  a.runs.filter { $0.languageIdentifier == "ja" }.map { String(a[$0.range].characters) }
}

@Suite struct SpokenJapanese {
  let l = TenseigoMessages.builtin(.ko).learn
  let ui = TenseigoMessages.builtin(.ko).ui

  @Test func spokenJoinsAndMarksOnlyJapanese() {
    let a = Ruby.spoken([("1번", false), ("", true), ("私", true), ("나", false)])
    #expect(String(a.characters) == "1번, 私, 나")
    #expect(jaRuns(a) == ["私"])
    let f = Ruby.fill("{word} — {meaning}", ja: "word", "今日", ["meaning": "오늘"])
    #expect(String(f.characters) == "今日 — 오늘" && jaRuns(f) == ["今日"])
    // 자리가 없으면 그냥 글
    #expect(jaRuns(Ruby.fill("없음", ja: "word", "今日")).isEmpty)
  }

  @Test func choiceCardLabelMarksTheAnswer() {
    let a = TChoiceCard<EmptyView>.spokenLabel(index: 2, text: "お{疲|つか}れ", meaning: "수고", state: .wrong, l)
    #expect(String(a.characters) == TChoiceCard<EmptyView>.label(index: 2, text: "お{疲|つか}れ", meaning: "수고", state: .wrong, l))
    #expect(jaRuns(a) == ["お疲れ"])
    // 한국어 뜻 고르기는 일본어 구간이 없다
    #expect(jaRuns(TChoiceCard<EmptyView>.spokenLabel(index: nil, text: nil, meaning: "잘 먹겠습니다", state: .idle, l)).isEmpty)
  }

  @Test func wordTileAndAnswerLine() {
    let tile = TWordTile.spokenName(nil, text: "{私|わたし}は", state: .correct, l)
    #expect(String(tile.characters) == "私は, \(l.correct)" && jaRuns(tile) == ["私は"])
    // 부르는 쪽이 준 이름은 언어를 정하지 않는다
    #expect(jaRuns(TWordTile.spokenName("빈칸", text: "x", state: .idle, l)).isEmpty)
    let now = TAnswerLine.spokenText(result: nil, sentence: "私は 学生", l)
    #expect(String(now.characters) == TAnswerLine.spoken(result: nil, sentence: "私は 学生", l) && jaRuns(now) == ["私は 学生"])
    let done = TAnswerLine.spokenText(result: .partial, sentence: "私は", l)
    #expect(String(done.characters) == "\(l.partial). 私は" && jaRuns(done) == ["私は"])
    #expect(TAnswerLine.spokenText(result: nil, sentence: "", l).characters.isEmpty)
  }

  @Test func matchedPairsAreNotSelected() {
    #expect(ChoiceShell<EmptyView>.selectedTrait(.correct, selectedOnly: false))
    #expect(!ChoiceShell<EmptyView>.selectedTrait(.correct, selectedOnly: true))
    #expect(ChoiceShell<EmptyView>.selectedTrait(.selected, selectedOnly: true))
  }
}

@Suite struct ChatRules {
  let learn = TenseigoMessages.builtin(.ko).learn

  @Test func fillChipFollowsTheField() {
    #expect(TChatComposer<EmptyView>.chipSelected(text: "はい", suggestion: "はい"))
    #expect(!TChatComposer<EmptyView>.chipSelected(text: "はい!", suggestion: "はい"))
    #expect(!TChatComposer<EmptyView>.chipSelected(text: "", suggestion: "はい"))
  }

  @Test func hiddenLinesAnnounceOnlyTheSpeaker() {
    typealias Thread = TChatThread<EmptyView>
    let hidden = TChatMessage(id: "1", side: .other, name: "사쿠라", line: "{今日|きょう}も")
    let a = Thread.announcement(hidden, plain: false, bubbleOf: learn.bubbleOf)
    #expect(a.map { String($0.characters) } == TenseigoMessages.fill(learn.bubbleOf, ["name": "사쿠라"]))
    #expect(a.map(jaRuns) == [])
    // 가리지 않은 대사는 후리가나를 빼고 일본어 음성으로
    let open = TChatMessage(id: "2", side: .other, name: "사쿠라", line: "{今日|きょう}も", revealable: false)
    let b = Thread.announcement(open, plain: false, bubbleOf: learn.bubbleOf)
    #expect(b.map { String($0.characters) } == "今日も" && b.map(jaRuns) == ["今日も"])
    // 일반 채팅은 글 그대로, 언어를 정하지 않는다
    let chat = TChatMessage(id: "3", side: .other, line: "{x|y} 3시 어때?")
    let c = Thread.announcement(chat, plain: true, bubbleOf: learn.bubbleOf)
    #expect(c.map { String($0.characters) } == "{x|y} 3시 어때?" && c.map(jaRuns) == [])
    #expect(Thread.announcement(TChatMessage(id: "4", side: .me, line: "はい"), plain: false, bubbleOf: learn.bubbleOf) == nil)
  }

  @Test func toneAndHidingDefaults() {
    typealias Thread = TChatThread<EmptyView>
    #expect(Thread.tone(TChatMessage(id: "1", side: .me, line: "")) == .neutral)
    #expect(Thread.tone(TChatMessage(id: "2", side: .other, line: "")) == .accent)
    #expect(Thread.tone(TChatMessage(id: "3", side: .me, line: "", tone: .accent)) == .accent)
    #expect(!Thread.hides(TChatMessage(id: "4", side: .me, line: "", revealable: true), plain: false))
    #expect(Thread.hides(TChatMessage(id: "5", side: .other, line: ""), plain: false))
    #expect(!Thread.hides(TChatMessage(id: "6", side: .other, line: ""), plain: true))
  }
}

@Suite struct B5Rules {
  @Test func micReducedMotionFillsInside() {
    let r = TMicButton.ring(listening: true, level: 1, reduceMotion: true)
    #expect(r.scale == 1 && r.opacity == 1 && abs(r.fill - 0.6) < 0.0001)
    #expect(abs(TMicButton.ring(listening: true, level: 0, reduceMotion: true).fill - 0.15) < 0.0001)
    #expect(TMicButton.ring(listening: false, level: 1, reduceMotion: true).fill == 0)
    #expect(TMicButton.ring(listening: true, level: 1, reduceMotion: false).fill == 0)
  }

  @Test func katakanaIncludesIterationMarks() {
    #expect(TKanaKeypad.katakana("ゝゞ") == "ヽヾ")
    // 거꾸로는 웹처럼 ァ–ヶ 만
    #expect(TKanaKeypad.hiragana("ヽヾ") == "ヽヾ")
  }

  @Test func typewriterSpeedIsReadableOffTheMainActor() {
    #expect(TTypewriterText.defaultSpeed == 1 / TenseigoDuration.instant)
  }
}

@Suite struct AudioSources {
  @Test func onlyHttpsAndFilesPlay() {
    #expect(TAudioButton.playable(URL(string: "https://cdn.example.com/a.mp3")!))
    #expect(TAudioButton.playable(URL(string: "HTTPS://cdn.example.com/a.mp3")!))
    #expect(TAudioButton.playable(URL(fileURLWithPath: "/tmp/a.m4a")))
    for bad in ["http://cdn.example.com/a.mp3", "data:audio/mp3;base64,AAAA", "ftp://x/a.mp3", "javascript:alert(1)", "/relative/a.mp3"] {
      #expect(!TAudioButton.playable(URL(string: bad)!), "\(bad)")
    }
  }
}

@MainActor @Suite struct AudioFailures {
  @Test func everyAttemptOnABadAddressCounts() {
    let e = AudioEngine()
    let bad = URL(string: "http://cdn.example.com/a.mp3")!
    e.play(bad, rate: 1)
    #expect(e.failed && e.failures == 1)
    // 같은 주소를 다시 눌러도 다시 센다 — onError 가 다시 불린다
    e.play(bad, rate: 1)
    #expect(e.failed && e.failures == 2)
    // 한 시도에서 두 번 알려도 한 번
    e.fail()
    #expect(e.failures == 2)
  }
}

@MainActor @Suite struct VideoRejection {
  @Test func badVideoAddressesAreCountedNotSilent() {
    let box = VideoBox()
    box.load(URL(string: "http://cdn.example.com/a.mp4")!)
    #expect(box.player == nil && box.rejections == 1)
    // 다시 열면 다시 알린다
    box.load(URL(string: "http://cdn.example.com/a.mp4")!)
    #expect(box.rejections == 2)
  }
}
