import SwiftUI
import Testing
@testable import TenseigoUI

private func japaneseRuns(_ a: AttributedString) -> [String] {
  a.runs.filter { $0.languageIdentifier == "ja" }.map { String(a[$0.range].characters) }
}

// 확정 전 말(ChatThread pending · SpeakerBubble faded) — 웹 SpeakerBubble fadedFace · fadedInk, ChatThread 숨은 글자와 같은 규칙
@Suite struct ChatPending {
  let c = TenseigoColors.resolve(.light, .spring, .app)
  let ui = TenseigoMessages.builtin(.ko).ui
  let learn = TenseigoMessages.builtin(.ko).learn

  // 바탕은 제 바탕색을 state.pending 비율로 바탕에 섞고(색만 — 묶음 투명도가 아님), 안 주거나 false 면 지금 그대로
  @Test func fadedMixesOnlyTheBubbleFill() {
    #expect(SpeakerFade.fill(side: .other, faded: nil, c) == c.surface)
    #expect(SpeakerFade.fill(side: .me, faded: nil, c) == c.accentSoft)
    #expect(SpeakerFade.fill(side: .other, faded: false, c) == c.surface)
    #expect(SpeakerFade.fill(side: .other, faded: true, c) == c.surface.opacity(TenseigoState.pending))
    #expect(SpeakerFade.fill(side: .me, faded: true, c) == c.accentSoft.opacity(TenseigoState.pending))
  }

  // 대사 글자만 color.text 를 같은 비율로 — 그 밖의 글자(후리가나 · 발음 · 뜻 · 이름)는 이 색을 쓰지 않는다
  @Test func fadedMixesTheLineInk() {
    #expect(SpeakerFade.ink(faded: nil, c) == c.text)
    #expect(SpeakerFade.ink(faded: false, c) == c.text)
    #expect(SpeakerFade.ink(faded: true, c) == c.text.opacity(TenseigoState.pending))
  }

  // 색 전환은 faded 를 줄 때만(false 포함 — 확정 때 돌아오는 색), 안 주면 지금처럼 움직임 없음
  @Test func colorShiftOnlyWhenFadedIsGiven() {
    #expect(SpeakerFade.shift(nil) == nil)
    #expect(SpeakerFade.shift(false) == TenseigoEase.standard(TenseigoDuration.base))
    #expect(SpeakerFade.shift(true) == TenseigoEase.standard(TenseigoDuration.base))
  }

  // 옅음만으로는 상태를 알 수 없으니 글로 — 확정되면 읽을 것이 없다(「보냈어요」를 따로 읽지 않음)
  @Test func pendingNotePerState() {
    typealias T = TChatThread<EmptyView>
    #expect(T.pendingNote(.sending, ui) == ui.chatSending)
    #expect(T.pendingNote(.listening, ui) == ui.chatListening)
    #expect(T.pendingNote(nil, ui) == nil)
    #expect(ui.chatSending != ui.chatListening && !ui.chatListening.isEmpty)
  }

  // 상대의 확정 전 새 말은 대사 뒤에 상태를 붙여 한 번 읽는다 — 가린 대사면 「누구의 대사」 뒤에
  @Test func newPendingMessageAnnouncesItsState() {
    typealias T = TChatThread<EmptyView>
    let open = TChatMessage(id: "1", side: .other, name: "하루", line: "いいね", revealable: false, pending: .listening)
    let a = T.announcement(open, plain: false, bubbleOf: learn.bubbleOf, note: T.pendingNote(open.pending, ui))
    #expect(a.map { String($0.characters) } == "いいね, \(ui.chatListening)")
    // 일본어 음성은 대사에만 — 상태 글은 언어를 정하지 않는다
    #expect(a.map(japaneseRuns) == ["いいね"])
    let hidden = TChatMessage(id: "2", side: .other, name: "하루", line: "{今日|きょう}", pending: .sending)
    let b = T.announcement(hidden, plain: false, bubbleOf: learn.bubbleOf, note: T.pendingNote(hidden.pending, ui))
    #expect(b.map { String($0.characters) } == "\(TenseigoMessages.fill(learn.bubbleOf, ["name": "하루"])), \(ui.chatSending)")
    // 상태가 없으면 예전 그대로
    #expect(T.announcement(TChatMessage(id: "3", side: .other, line: "3시"), plain: true, bubbleOf: learn.bubbleOf, note: nil).map { String($0.characters) } == "3시")
    #expect(T.announcement(TChatMessage(id: "4", side: .me, line: "はい", pending: .sending), plain: false, bubbleOf: learn.bubbleOf, note: ui.chatSending) == nil)
  }
}
