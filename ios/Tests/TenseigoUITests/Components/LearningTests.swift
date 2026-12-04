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

  // 앞에 붙인 옛 말은 새 말이 아니다 — 「새 메시지 보기」 · 읽어 주기를 띄우지 않고 붙은 수만 센다(웹 listChange)
  @Test func olderMessagesAreNotNew() {
    typealias T = TChatThread<EmptyView>
    let prev = TChatTail(count: 2, first: "c", last: "d")
    let prepended = T.listChange(previous: prev, ids: ["a", "b", "c", "d"])
    #expect(prepended.prepended == 2 && !prepended.appended && !prepended.replaced)
    let appended = T.listChange(previous: prev, ids: ["c", "d", "e"])
    #expect(appended.prepended == 0 && appended.appended)
    // 지운 말 때문에 마지막이 바뀐 것도 새 말이 아니다
    #expect(!T.listChange(previous: prev, ids: ["c"]).appended)
    // 목록을 통째로 바꾸면 앞에 붙인 것이 아니다 — 앞쪽 수를 처음부터
    let replaced = T.listChange(previous: prev, ids: ["x", "y", "z"])
    #expect(replaced.prepended == 0 && replaced.replaced)
  }

  // 이어 말하면 간격 space.2, 구분선이 끼면 그대로 space.4, 맨 앞은 0
  @Test func rowGaps() {
    typealias T = TChatThread<EmptyView>
    #expect(T.rowGap(index: 0, continued: false, divider: true) == 0)
    #expect(T.rowGap(index: 3, continued: true, divider: false) == TenseigoSpace.s2)
    #expect(T.rowGap(index: 3, continued: true, divider: true) == TenseigoSpace.s4)
    #expect(T.rowGap(index: 3, continued: false, divider: false) == TenseigoSpace.s4)
  }

  // 굴림 자리 변화 — 맨 아래면 내용이 자라거나 칸이 줄 때 따라가고, 위 끝 근처면 기다리는 앞쪽 묶음을 부른다(실패 · 끝 · 없음이면 안 부름)
  @Test func scrollSteps() {
    typealias T = TChatThread<EmptyView>
    let base = TChatScrollSpot(near: true, top: false, height: 1000, room: 500)
    #expect(T.scrollStep(old: base, new: TChatScrollSpot(near: false, top: false, height: 1100, room: 500), atBottom: true, olderStatus: .idle).follow)
    // 입력 줄이 자라 보이는 칸이 줄었다
    #expect(T.scrollStep(old: base, new: TChatScrollSpot(near: false, top: false, height: 1000, room: 460), atBottom: true, olderStatus: nil).follow)
    // 위에서 읽는 중이면 내용이 자라도 따라가지 않는다
    #expect(!T.scrollStep(old: base, new: TChatScrollSpot(near: false, top: false, height: 1100, room: 500), atBottom: false, olderStatus: .idle).follow)
    let top = TChatScrollSpot(near: false, top: true, height: 1000, room: 500)
    // 위 끝 근처에 머무는 동안에도 차례마다 묻는다(한 차례 한 번은 canAskOlder 가 막음)
    #expect(T.scrollStep(old: top, new: top, atBottom: false, olderStatus: .idle).ask)
    #expect(!T.scrollStep(old: top, new: top, atBottom: false, olderStatus: .error).ask)
    #expect(!T.scrollStep(old: top, new: top, atBottom: false, olderStatus: .end).ask)
    #expect(!T.scrollStep(old: top, new: top, atBottom: false, olderStatus: nil).ask)
  }

  /// 보던 말 지키기 — 위끝에 걸친 줄이 밀린 만큼 굴리고, 막 붙은 줄 · 보이는 영역 안에서 자란 말풍선은 기준이 아니다
  @Test func anchorShiftKeepsTheTopRow() {
    typealias T = TChatThread<EmptyView>
    // 앞에 붙음: 보이는 줄이 모두 300 밀렸고 새 줄 n1 은 처음 그려졌다 — 맨 위 끝(0)이라 걸친 줄이 없으면 가장 위의 옛 줄
    #expect(T.anchorShift(rows: ["n1": 16, "a": 400, "b": 550], shifts: ["a": 300, "b": 300], fresh: ["n1"], viewTop: 0) == 300)
    // 위끝(200)에 걸친 줄 a(180)는 그대로, 그 아래 줄만 밀림(보이는 말풍선이 자람) — 굴리지 않는다
    #expect(T.anchorShift(rows: ["a": 180, "b": 380], shifts: ["b": 40], fresh: [], viewTop: 200) == 0)
    // 맨 위 줄 높이가 줄었다 — 걸친 줄도 같이 올라간 만큼
    #expect(T.anchorShift(rows: ["a": 136, "b": 336], shifts: ["a": -44, "b": -44], fresh: [], viewTop: 200) == -44)
    #expect(T.anchorShift(rows: [:], shifts: [:], fresh: [], viewTop: 0) == 0)
  }

  @Test func olderAskRules() {
    typealias T = TChatThread<EmptyView>
    #expect(T.isNearTop(offset: 300, visible: 400) && !T.isNearTop(offset: 401, visible: 400))
    // 이번 차례에 한 번만 — 실패 뒤 「다시 시도」는 다시 먹는다
    #expect(T.canAskOlder(asked: false, status: .idle))
    #expect(!T.canAskOlder(asked: true, status: .idle))
    #expect(T.canAskOlder(asked: true, status: .error))
  }

  @Test func continuedIgnoresFirstMessage() {
    let a = TChatMessage(id: "a", side: .other, line: "x", continued: true)
    let b = TChatMessage(id: "b", side: .other, line: "y", continued: true)
    #expect(!TChatThread<EmptyView>.isContinued(a, first: "a"))
    #expect(TChatThread<EmptyView>.isContinued(b, first: "a"))
  }

  // 글 문단(otherStyle .text)은 늘 보이므로 대사를 가리지 않고 읽는다
  @Test func textStyleAnnouncesLine() {
    let m = TChatMessage(id: "a", side: .other, name: "사쿠라", line: "{明日|あした}ね")
    let hidden = TChatThread<EmptyView>.announcement(m, plain: false, bubbleOf: "{name}의 대사")
    let shown = TChatThread<EmptyView>.announcement(m, plain: false, text: true, bubbleOf: "{name}의 대사")
    #expect(hidden.map { String($0.characters) } == "사쿠라의 대사")
    #expect(shown.map { String($0.characters) } == "明日ね")
  }

  // 천천히 글자는 화면 언어, 글자의 언어는 그 글자가 든 내장 사전의 언어(웹 slowLang)
  @Test func slowButtonFollowsScreenLanguage() {
    let ko = TenseigoMessages.builtin(.ko).learn.audioSlow, ja = TenseigoMessages.builtin(.ja).learn.audioSlow
    #expect(ko == "천천히" && ja == "ゆっくり")
    #expect(TAudioButton.slowLanguage(ko, screen: .ja) == .ko)
    #expect(TAudioButton.slowLanguage(ja, screen: .ko) == .ja)
    #expect(TAudioButton.slowLanguage("slow", screen: .ja) == .ja)
    #expect(TAudioButton.slowText(ja, language: .ja).languageIdentifier == "ja")
  }

  @Test func composerAutoFocusLeavesOtherFocus() {
    #expect(TChatComposer<EmptyView>.shouldAutoFocus(disabled: false, otherFocused: false))
    #expect(!TChatComposer<EmptyView>.shouldAutoFocus(disabled: false, otherFocused: true))
    #expect(!TChatComposer<EmptyView>.shouldAutoFocus(disabled: true, otherFocused: false))
    // 하드웨어 키보드로 화면 · 창이 first responder 인 것은 다른 칸이 아니다
    #expect(!FirstResponder.otherInput(isTextInput: false, isField: false))
    #expect(!FirstResponder.otherInput(isTextInput: true, isField: true))
    #expect(FirstResponder.otherInput(isTextInput: true, isField: false))
  }

  @Test func swipeHintOnlyWhenSwipeable() {
    #expect(TFlashcardRules.showsSwipeHint(true, answers: true, reduceMotion: false))
    #expect(!TFlashcardRules.showsSwipeHint(true, answers: false, reduceMotion: false))
    #expect(!TFlashcardRules.showsSwipeHint(true, answers: true, reduceMotion: true))
    #expect(!TFlashcardRules.showsSwipeHint(false, answers: true, reduceMotion: false))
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

