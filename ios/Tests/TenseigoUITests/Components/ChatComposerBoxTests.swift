import SwiftUI
import Testing
@testable import TenseigoUI

// 개선 요청 #9 — box 변형과 주 버튼. 기대값은 웹 composerBox.test.ts 의 composerAction · nextStacked · isCrowded 와 같은 입력 · 같은 답이다
private typealias C = TChatComposer<EmptyView>

@Suite struct ChatComposerBox {
  /// 주 버튼이 지금 할 일 — (할 일, 켜짐)
  private func act(_ text: String = "", disabled: Bool = false, responding: Bool = false, canStop: Bool = false, canVoice: Bool = false) -> (ComposerAction, Bool) {
    let r = C.action(text: text, disabled: disabled, responding: responding, canStop: canStop, canVoice: canVoice)
    return (r.action, r.enabled)
  }

  @Test func emptyWithoutVoiceModeIsDisabledSend() {
    #expect(act() == (.send, false))
  }

  @Test func emptyWithVoiceModeStartsVoiceMode() {
    #expect(act(canVoice: true) == (.voice, true))
    // 공백만 있어도 빈 것으로 본다
    #expect(act(" \n", canVoice: true).0 == .voice)
  }

  @Test func textSends() {
    #expect(act("はい", canVoice: true) == (.send, true))
  }

  @Test func respondingStopsWhenItCan() {
    #expect(act(responding: true, canStop: true) == (.stop, true))
    #expect(act("はい", responding: true, canStop: true, canVoice: true) == (.stop, true))
    // 멈출 수 없으면 꺼진 보내기 — 답하는 중에는 보내지 않는다
    #expect(act("はい", responding: true, canVoice: true) == (.send, false))
  }

  @Test func disabledTurnsEveryActionOff() {
    #expect(act(disabled: true, canVoice: true) == (.voice, false))
    #expect(act("はい", disabled: true) == (.send, false))
    #expect(act(disabled: true, responding: true, canStop: true) == (.stop, false))
  }

  @Test func stackedWhenTextWraps() {
    #expect(C.nextStacked(false, empty: false, wraps: true, crowded: false))
    #expect(!C.nextStacked(false, empty: false, wraps: false, crowded: false))
  }

  /// 두 줄이 된 뒤에는 글을 다 지울 때까지 두 줄 — 폭이 넓어져 다시 한 줄에 들어가도 오가지 않는다
  @Test func stackedHoldsUntilEmptied() {
    #expect(C.nextStacked(true, empty: false, wraps: false, crowded: false))
    #expect(!C.nextStacked(true, empty: true, wraps: false, crowded: false))
  }

  @Test func crowdedToolsAlwaysStack() {
    #expect(C.nextStacked(false, empty: true, wraps: false, crowded: true))
    #expect(C.nextStacked(true, empty: true, wraps: false, crowded: true))
  }

  /// 도구가 상자 안쪽 폭의 2/3 를 넘으면 넘침 (칸이 1/3 보다 좁아짐). 아직 못 쟀으면(0) 아니다
  @Test func crowdedPastTwoThirds() {
    #expect(!C.isCrowded(inner: 360, tools: 200))
    #expect(!C.isCrowded(inner: 360, tools: 240))
    #expect(C.isCrowded(inner: 360, tools: 241))
    #expect(!C.isCrowded(inner: 0, tools: 100))
  }

  /// 도구 폭 — 앞 도구가 있으면 그 폭 + 간격, 뒤 묶음 폭 + 간격(웹 measure 의 tools)
  @Test func toolsWidthCountsGaps() {
    #expect(C.toolsWidth(leading: 40, tail: 88, gap: 4) == 136)
    #expect(C.toolsWidth(leading: 0, tail: 88, gap: 4) == 92)
  }

  /// 칸이 한 줄보다 반 줄 넘게 높으면 줄을 바꾼 것
  @Test func wrapsPastHalfALine() {
    #expect(!C.wraps(fieldHeight: 24, lineHeight: 24))
    #expect(!C.wraps(fieldHeight: 30, lineHeight: 24))
    #expect(C.wraps(fieldHeight: 48, lineHeight: 24))
    #expect(!C.wraps(fieldHeight: 0, lineHeight: 24))
  }

  /// 답하는 중이 시작 · 끝나 저절로 바뀔 때만 읽는다 — 글을 쳐서 바뀌는 음성 모드 ↔ 보내기는 읽지 않는다
  @Test func announcesOnlyStopTransitions() {
    #expect(C.announces(from: .send, to: .stop))
    #expect(C.announces(from: .stop, to: .voice))
    #expect(C.announces(from: .stop, to: .send))
    #expect(!C.announces(from: .voice, to: .send))
    #expect(!C.announces(from: .send, to: .send))
  }

  /// 한 줄은 높이의 반(양 끝 둥긂), 두 줄은 radius.xl
  @Test func boxCornerRadius() {
    #expect(C.boxRadius(stacked: false, height: 48) == 24)
    #expect(C.boxRadius(stacked: true, height: 120) == TenseigoRadius.xl)
  }
}
