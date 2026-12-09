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

  /// 맨 아래 붙음 — 맨 아래면 붙고, 사람이 굴려 벗어났을 때만 떨어진다. 화면 배치가 굴림 자리를 옮긴 것(iOS 26 의 밀려 들어오는 화면)은 그대로 둔다
  @Test func leavesBottomOnlyWhenTheUserScrolls() {
    typealias T = TChatThread<EmptyView>
    #expect(T.keepsBottom(near: true, userScrolling: false) == true)
    #expect(T.keepsBottom(near: true, userScrolling: true) == true)
    #expect(T.keepsBottom(near: false, userScrolling: true) == false)
    #expect(T.keepsBottom(near: false, userScrolling: false) == nil)
  }

  /// 보던 말 지키기 — 위끝에 걸친 줄과 그 거리를 적어 두고, 그 줄이 어디로 밀리든 같은 거리로 되굴린다
  @Test func anchorKeepsTheTopRow() {
    typealias T = TChatThread<EmptyView>
    // 위끝(200)에 걸친 줄은 a(180) — 그 아래 b 가 아니라
    #expect(T.anchor(rows: ["a": 180, "b": 380, "c": 40], viewTop: 200) == TChatAnchor(id: "a", gap: -20))
    // 맨 위 끝(0)이라 걸친 줄이 없으면 가장 위 줄
    #expect(T.anchor(rows: ["a": 120, "b": 300], viewTop: 0) == TChatAnchor(id: "a", gap: 120))
    #expect(T.anchor(rows: [:], viewTop: 0) == nil)
    // 앞에 묶음이 붙어 a 가 3900 으로 밀렸다(여러 번 나눠 밀려도 마지막 자리만 본다) — 위끝은 a 위로 같은 거리
    #expect(T.keptY(rowY: 3900, gap: -20) == 3920)
    #expect(T.keptY(rowY: 3900, gap: 120) == 3780)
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

  @Test func missingReadsAsItsOwnJudge() {
    let ko = TenseigoMessages.builtin(.ko).learn
    #expect(TSpeechResult.Judge.allCases.map { TSpeechResult.judgeText($0, ko) } == ["정답", "부분 정답", "오답", "누락"])
    #expect(TSpeechResult.judgeText(.missing, TenseigoMessages.builtin(.ja).learn) == "言い漏れ")
  }

  @Test func outlineLikeTheWeb() {
    // 정답 · 오답 1.5 실선 · 비슷함 2 긴 점선 · 누락 2 짧은 점선(borderInput, 바탕 없음)
    #expect(TSpeechResult.outline(.correct) == .init(tone: .correct, width: ChoiceLook.graded, dash: []))
    #expect(TSpeechResult.outline(.wrong) == .init(tone: .wrong, width: ChoiceLook.graded, dash: []))
    #expect(TSpeechResult.outline(.close) == .init(tone: .correct, width: ChoiceGeometry.ring, dash: [TenseigoSpace.s1]))
    #expect(TSpeechResult.outline(.missing) == .init(tone: .borderInput, width: ChoiceGeometry.ring, dash: [ChoiceGeometry.ring]))
  }

  @Test func compactMarksLikeTheWeb() {
    // 웹 TEXT_LOOK — 정답 바탕만 · 비슷함 바탕 + 긴 점선 · 오답 바탕 + 실선 · 누락 옅은 글자 + 짧은 점선
    #expect(TSpeechResult.mark(.correct) == .init(fill: .correct))
    #expect(TSpeechResult.mark(.close) == .init(fill: .correct, line: .dash, lineTone: .correct))
    #expect(TSpeechResult.mark(.wrong) == .init(fill: .wrong, line: .solid, lineTone: .wrong))
    #expect(TSpeechResult.mark(.missing) == .init(line: .dot, lineTone: .textMuted, muted: true))
  }

  @Test func compactTextIsOneAttributedString() {
    let c = TenseigoColors.resolve(.light, .spring, .app)
    let words: [TSpeechResult.Word] = [.init("お{疲|つか}れ", judge: .correct), .init("{様|さま}", judge: .missing), .init("です"), .init("{今日|きょう}", judge: .close), .init("は", judge: .wrong)]
    let shown = TSpeechResult.compactText(words: words, interim: "ね", colors: c)
    #expect(String(shown.characters) == "お疲れ 様 です 今日 は ね")
    let runs = shown.runs.map { (text: String(shown[$0.range].characters), fill: $0.backgroundColor, ink: $0.foregroundColor, line: $0.underlineStyle) }
    func run(_ t: String) -> (text: String, fill: Color?, ink: Color?, line: Text.LineStyle?)? { runs.first { $0.text == t } }
    #expect(run("お疲れ")?.fill == c.correctSoft && run("お疲れ")?.line == nil)
    #expect(run("様")?.fill == nil && run("様")?.ink == c.textMuted && run("様")?.line == Text.LineStyle(pattern: .dot, color: c.textMuted))
    #expect(run("です")?.fill == nil && run("です")?.ink == nil && run("です")?.line == nil)
    #expect(run("今日")?.fill == c.correctSoft && run("今日")?.line == Text.LineStyle(pattern: .dash, color: c.correct))
    #expect(run("は")?.fill == c.wrongSoft && run("は")?.line == Text.LineStyle(pattern: .solid, color: c.wrong))
    #expect(run("ね")?.ink == c.textSubtle)
    let spoken = TSpeechResult.compactSpoken(words: words, interim: nil, TenseigoMessages.builtin(.ko).learn)
    #expect(String(spoken.characters) == "お疲れ, 정답 様, 누락 です 今日, 부분 정답 は, 오답")
  }

  @Test func wordLangTagsOnlyTheWords() {
    let c = TenseigoColors.resolve(.light, .spring, .app)
    let l = TenseigoMessages.builtin(.ko).learn
    // 기본(ja) · ja-JP · 빈 값은 일본어 모양 그대로 — 표기를 풀고 "ja"
    for lang in ["ja", "ja-JP", ""] {
      let shown = TSpeechResult.compactText(words: [.init("{様|さま}", judge: .correct)], interim: nil, lang: lang, colors: c)
      #expect(String(shown.characters) == "様")
      #expect(shown.runs.allSatisfy { $0.languageIdentifier == "ja" })
    }
    // 영어는 표기를 풀지 않고 글자 그대로, 낱말 · 받아 적는 중인 글에만 "en"
    let words: [TSpeechResult.Word] = [.init("How", judge: .correct), .init("{a|b}", judge: .missing)]
    let shown = TSpeechResult.compactText(words: words, interim: "today", lang: "en", colors: c)
    #expect(String(shown.characters) == "How {a|b} today")
    for t in ["How", "{a|b}", "today"] {
      #expect(shown.runs.first { String(shown[$0.range].characters) == t }?.languageIdentifier == "en")
    }
    // 읽기 — 판정 글자는 언어를 달지 않아 화면 언어로 읽힌다
    let spoken = TSpeechResult.compactSpoken(words: words, interim: "today", lang: "en", l)
    #expect(String(spoken.characters) == "How, 정답 {a|b}, 누락 today")
    let tags = spoken.runs.map { (String(spoken[$0.range].characters), $0.languageIdentifier) }
    #expect(tags.contains { $0.0 == "How" && $0.1 == "en" })
    #expect(tags.contains { $0.0 == "today" && $0.1 == "en" })
    #expect(tags.contains { $0.0.contains("정답") && $0.1 == nil })
    // 기본 모양 낱말 상자의 읽는 이름도 같다 — 일본어는 전과 같은 「様, 정답」
    let en = TSpeechResult.wordLabel(.init("How", judge: .wrong), lang: "en", l)
    #expect(String(en.characters) == "How, 오답")
    #expect(en.runs.map(\.languageIdentifier) == ["en", nil])
    let ja = TSpeechResult.wordLabel(.init("{様|さま}", judge: .correct), lang: "ja", l)
    #expect(String(ja.characters) == "様, 정답")
    #expect(ja.runs.map(\.languageIdentifier) == ["ja", nil])
    #expect(TSpeechResult.wordText("お{疲|つか}れ", lang: "en") == "お{疲|つか}れ")
    #expect(TSpeechResult.spoken("Hi", lang: "ja-JP").languageIdentifier == "ja")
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

