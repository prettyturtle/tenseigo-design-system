import SwiftUI
import Testing
@testable import TenseigoUI

// 말마다 plain · plain 글 안의 후리가나(plainRuby) — 웹 ChatThread plainHere · rubyHere, RubyText.rubyInPlain 과 같은 규칙
@Suite struct ChatPlainRuby {
  typealias T = TChatThread<EmptyView>
  typealias L = PlainRubyLayout
  let learn = TenseigoMessages.builtin(.ko).learn

  // 말의 plain 이 대화 값을 이기고, plainRuby 는 plain 인 말에서만 — 말의 값이 이긴다
  @Test func messageValuesWinOverTheThread() {
    let inherit = TChatMessage(id: "1", side: .other, line: "")
    let plainMsg = TChatMessage(id: "2", side: .other, line: "", plain: true)
    let rubyOff = TChatMessage(id: "3", side: .me, line: "", plain: true, plainRuby: false)
    let line = TChatMessage(id: "4", side: .other, line: "", plain: false, plainRuby: true)
    #expect(!T.plainHere(inherit, false) && T.plainHere(inherit, true))
    #expect(T.plainHere(plainMsg, false))
    #expect(!T.plainHere(line, true))
    #expect(T.rubyHere(plainMsg, plain: false, plainRuby: true))
    #expect(!T.rubyHere(plainMsg, plain: false, plainRuby: false))
    #expect(!T.rubyHere(rubyOff, plain: true, plainRuby: true))
    // plain 이 아니면 plainRuby 를 켜도 아무 일도 없다(후리가나 대사 그대로)
    #expect(!T.rubyHere(line, plain: true, plainRuby: true))
    // 가림 기본값도 그 말의 plain 을 따른다
    #expect(!T.hides(plainMsg, plain: T.plainHere(plainMsg, false)))
    #expect(T.hides(line, plain: T.plainHere(line, true)))
  }

  // 읽어 줄 글은 한 덩어리 — 후리가나 조각의 한자만 일본어 음성, 읽기 가나는 빼고 바깥 한국어는 언어를 정하지 않는다
  @Test func spokenTextKeepsTheSentenceWhole() {
    let a = Ruby.plainSpoken("「{名前|なまえ}」라고 해요\n{今日|きょう}도")
    #expect(String(a.characters) == "「名前」라고 해요\n今日도")
    let ja = a.runs.filter { $0.languageIdentifier == "ja" }.map { String(a[$0.range].characters) }
    #expect(ja == ["名前", "今日"])
    let m = TChatMessage(id: "1", side: .other, line: "「{名前|なまえ}」라고", plain: true)
    let said = T.announcement(m, plain: true, ruby: true, bubbleOf: learn.bubbleOf)
    #expect(said.map { String($0.characters) } == "「名前」라고")
    // plainRuby 가 아니면 { | } 를 글 그대로 읽는다
    #expect(T.announcement(m, plain: true, bubbleOf: learn.bubbleOf).map { String($0.characters) } == "「{名前|なまえ}」라고")
    #expect(Ruby.hasReading("a {b|c}") && !Ruby.hasReading("{b|} 그대로"))
  }

  // 줄은 띄어쓰기 뒤에서 바꾸고, 줄바꿈 칸에서 늘 바꾼다(빈 줄 포함, 글 끝 줄바꿈 뒤 빈 줄은 없음)
  @Test func rowsBreakAtSpacesAndNewlines() {
    let k: [L.Kind] = [.glyph, .glyph, .space, .ruby, .glyph, .space, .glyph]
    let w: [CGFloat] = [10, 10, 5, 20, 10, 5, 10]
    #expect(L.rows(widths: w, kinds: k, maxWidth: nil) == [[0, 1, 2, 3, 4, 5, 6]])
    // 뒤 낱말(후리가나 조각 + 글자)이 남은 폭에 안 들어가면 낱말째 다음 줄로 — 조각과 붙은 글자를 떼지 않는다
    #expect(L.rows(widths: w, kinds: k, maxWidth: 50) == [[0, 1, 2], [3, 4, 5, 6]])
    let n: [L.Kind] = [.glyph, .newline, .newline, .glyph, .newline]
    #expect(L.rows(widths: [10, 0, 0, 10, 0], kinds: n, maxWidth: 100) == [[0, 1], [2], [3, 4]])
  }

  // 한 줄보다 긴 낱말만 글자 사이에서 바꾼다
  @Test func longWordsBreakBetweenGlyphs() {
    let k = Array(repeating: L.Kind.glyph, count: 5)
    #expect(L.rows(widths: Array(repeating: 10, count: 5), kinds: k, maxWidth: 25) == [[0, 1], [2, 3], [4]])
  }

  // 후리가나가 든 줄만 위가 늘어난다 — 다른 줄의 높이는 그대로, 줄 폭은 끝 띄어쓰기를 뺀다
  @Test func onlyRubyRowsGrow() {
    let k: [L.Kind] = [.glyph, .space, .ruby, .newline, .glyph, .space]
    let s = [CGSize(width: 10, height: 20), CGSize(width: 5, height: 20), CGSize(width: 20, height: 20), CGSize(width: 5, height: 20), CGSize(width: 10, height: 20), CGSize(width: 5, height: 20)]
    let a = L.arrange(sizes: s, baselines: Array(repeating: 15, count: s.count), kinds: k, maxWidth: 100, rubyExtra: 8)
    #expect(a.size == CGSize(width: 35, height: 48))
    #expect(a.frames[0].minY == 8 && a.frames[2].minY == 8)
    #expect(a.frames[4].minY == 28)
    let none = L.arrange(sizes: [s[0], s[1], s[4]], baselines: [15, 15, 15], kinds: [.glyph, .space, .glyph], maxWidth: 100, rubyExtra: 8)
    #expect(none.size.height == 20)
  }

  // 한국어 칸과 후리가나 칸은 기준선을 맞춘다 — 키가 같아도 기준선이 깊은 칸(jp)이 줄 위에 붙고 줄은 그만큼 자란다
  @Test func cellsShareTheBaseline() {
    let a = L.arrange(sizes: [CGSize(width: 10, height: 26), CGSize(width: 20, height: 26)], baselines: [19, 20.5], kinds: [.glyph, .ruby], maxWidth: 100, rubyExtra: 8)
    #expect(a.frames[0].minY + 19 == a.frames[1].minY + 20.5)
    #expect(a.frames[1].minY == 8)
    // 타입을 먼저 정한다 — Xcode 26 은 #expect 안의 CGFloat 와 소수 리터럴 덧셈을 제때 풀지 못한다
    let height: CGFloat = 8 + 20.5 + 7
    #expect(a.size.height == height)
  }

  // 들여쓰기 뒤 낱말이 안 들어가면 낱말째 다음 줄로(웹 pre-wrap), 폭 0 이면 한 글자씩, 폭이 없으면 줄바꿈 칸에서만
  @Test func edgeWidths() {
    let k: [L.Kind] = [.space, .space, .glyph, .glyph, .glyph]
    let w: [CGFloat] = [10, 10, 10, 10, 10]
    #expect(L.rows(widths: w, kinds: k, maxWidth: 40) == [[0, 1], [2, 3, 4]])
    #expect(L.rows(widths: [10, 10], kinds: [.glyph, .glyph], maxWidth: 0) == [[0], [1]])
    let free = L.arrange(sizes: Array(repeating: CGSize(width: 10, height: 20), count: 3), baselines: [15, 15, 15], kinds: [.glyph, .space, .glyph], maxWidth: nil, rubyExtra: 8)
    #expect(free.size == CGSize(width: 30, height: 20))
  }
}
