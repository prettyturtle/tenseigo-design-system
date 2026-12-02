import Foundation
import SwiftUI
import Testing
@testable import TenseigoUI

// 기대값은 웹 lib/ruby · RubyText · TypewriterText · PitchAccent · SpeechResult · ChatComposer 도우미가 같은 입력에서 내는 값이다(Node 에서 돌려 얻음)
@Suite struct RubyText {
  @Test func parseLikeTheWeb() {
    #expect(Ruby.parse("{今日|きょう}もお{疲|つか}れ。{x}|{a|b") == [.init(text: "今日", reading: "きょう"), .init(text: "もお"), .init(text: "疲", reading: "つか"), .init(text: "れ。{x}|{a|b")])
    #expect(Ruby.plain("お{疲|つか}れ{様|さま}です！") == "お疲れ様です！")
  }

  @Test func karaokeCountLikeTheWeb() {
    let timings = [0, 0.3, 0.75, 0.95, 1.4, 1.6, 1.85]
    #expect(Ruby.spokenCount(total: 7, progress: 0.5, timings: nil, currentTime: nil) == 3)
    #expect(Ruby.spokenCount(total: 7, progress: nil, timings: nil, currentTime: nil) == nil)
    #expect(Ruby.spokenCount(total: 7, progress: nil, timings: timings, currentTime: 0.8) == 3)
    #expect(Ruby.spokenCount(total: 7, progress: nil, timings: [0, 1], currentTime: nil) == 0)
    #expect(Ruby.spokenCount(total: 7, progress: 1.4, timings: nil, currentTime: nil) == 7)
    #expect(Ruby.spokenCount(total: 7, progress: .nan, timings: nil, currentTime: nil) == 0)
  }
}

@Suite struct TypewriterText {
  @Test func unitsKeepRubyWordsWhole() {
    #expect(Ruby.units(Ruby.parse("{今日|きょう}から{高校生|こうこうせい}だね。")) == 7)
    #expect(Ruby.units([.init(text: "다음 날 아침")]) == 7)
  }

  @Test func shownFollowsElapsedTime() {
    let start = Date(timeIntervalSince1970: 100)
    #expect(TTypewriterText.shown(since: start, now: start, speed: 12.5) == 0)
    #expect(TTypewriterText.shown(since: start, now: start.addingTimeInterval(0.5), speed: 12.5) == 6)
    #expect(TTypewriterText.shown(since: start, now: start.addingTimeInterval(-1), speed: 12.5) == 0)
    #expect(TTypewriterText.defaultSpeed == 1 / TenseigoDuration.instant)
  }
}

@Suite struct ChatParts {
  @Test func sendNeedsText() {
    #expect(["  ", " a ", "\n"].map { TChatComposer<EmptyView>.canSend($0) } == [false, true, false])
  }

  @Test func nearBottomWithinSpace12() {
    #expect(TChatThread<EmptyView>.isNearBottom(contentHeight: 1000, offset: 560, visible: 400))
    #expect(!TChatThread<EmptyView>.isNearBottom(contentHeight: 1000, offset: 500, visible: 400))
    // 말풍선은 가운데 열(sheet.maxWidth) 안 줄 폭의 88% — 아이패드에서 880pt 로 늘지 않게
    #expect(TChatThread<EmptyView>.bubbleMaxWidth(container: 390) == (390 - TenseigoSpace.s4 * 2) * 0.88)
    #expect(TChatThread<EmptyView>.bubbleMaxWidth(container: 1024) == (TenseigoComponent.Sheet.maxWidth - TenseigoSpace.s4 * 2) * 0.88)
  }

  @Test func statusLooks() {
    let c = TenseigoColors.resolve(.light, .spring, .app), t = TenseigoMessages.builtin(.ko).ui
    #expect(TChatThread<EmptyView>.look(.read, c, t).icon == .checkCheck && TChatThread<EmptyView>.look(.failed, c, t).color == c.danger)
  }
}

@Suite struct PitchAccent {
  @Test func moraLikeTheWeb() {
    #expect(["きょう", "がっこう", "しゃしん", "キャッシュ", "ん"].map(TPitchAccent.splitMora) == [["きょ", "う"], ["が", "っ", "こ", "う"], ["しゃ", "し", "ん"], ["キャ", "ッ", "シュ"], ["ん"]])
  }

  @Test func levelsLikeTheWeb() {
    let got = [(2, 1), (2, 0), (4, 2), (4, 4), (3, 9)].map { TPitchAccent.levels(count: $0.0, accent: $0.1).map { $0 == .high ? "H" : "L" } }
    #expect(got == [["H", "L"], ["L", "H"], ["L", "H", "L", "L"], ["L", "H", "H", "H"], ["L", "H", "H"]])
  }

  @Test func dropMarks() {
    #expect(TPitchAccent.drop(levels: TPitchAccent.levels(count: 4, accent: 4), accent: 4, count: 4) == 3)
    #expect(TPitchAccent.drop(levels: TPitchAccent.levels(count: 2, accent: 0), accent: 0, count: 2) == -1)
    #expect(TPitchAccent.drop(levels: [.low, .high, .high, .low], accent: nil, count: 4) == 2)
  }
}

@Suite struct SpeechAndMic {
  @Test func scoreLikeTheWeb() {
    #expect([72.4, 100.6, -3, .nan].map(TSpeechResult.clamp) == [72, 100, 0, 0])
  }

  @Test func micHoldOrToggle() {
    // 켜진 채로 눌렀으면 떼면 끈다 · 짧게 눌러 켰으면 켠 채로 · 길게 눌렀으면 떼면 끈다
    #expect(TMicButton.stopsOnRelease(startedByPress: false, held: 0.1))
    #expect(!TMicButton.stopsOnRelease(startedByPress: true, held: 0.1))
    #expect(TMicButton.stopsOnRelease(startedByPress: true, held: TenseigoDuration.slow))
  }

  @Test func micRingFollowsLevel() {
    #expect(TMicButton.ring(listening: true, level: 1, reduceMotion: false) == .init(scale: TenseigoComponent.MicButton.ringScale, opacity: 1))
    #expect(TMicButton.ring(listening: true, level: 0, reduceMotion: false) == .init(scale: 1, opacity: 1))
    #expect(TMicButton.ring(listening: true, level: 2, reduceMotion: true).scale == 1)
    #expect(TMicButton.ring(listening: false, level: 1, reduceMotion: false).opacity == 0)
  }

  @Test func audioSizesFromTokens() {
    #expect(TAudioButton.Size.allCases.map(TAudioButton.side) == [32, 40, 56])
  }
}

