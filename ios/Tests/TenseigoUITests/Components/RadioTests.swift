import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct Radio {
  @Test func dotGrowsOrFadesWhenMotionIsReduced() {
    #expect(RadioCircle.dot(checked: true, reduceMotion: false) == .init(scale: 1, opacity: 1))
    #expect(RadioCircle.dot(checked: false, reduceMotion: false) == .init(scale: 0, opacity: 0))
    // 동작 줄이기: 크기는 그대로 두고 투명도만
    #expect(RadioCircle.dot(checked: false, reduceMotion: true) == .init(scale: 1, opacity: 0))
  }

  @Test func circleSizeFromTokens() {
    #expect(TenseigoComponent.Radio.size == 22)
  }
}

@Suite struct RadioTaps {
  /// 이미 고른 보기를 다시 누르면 값이 그대로라 진동하지 않는다
  @Test func tappingTheCheckedOptionAgainDoesNotBuzz() {
    #expect(!TRadioGroup.changesOnTap(current: "monthly", option: "monthly"))
    #expect(TRadioGroup.changesOnTap(current: "monthly", option: "yearly"))
    #expect(TRadioGroup.changesOnTap(current: "", option: "monthly"))
  }

  /// 화살표는 다음 · 앞 활성 보기로, 꺼진 보기는 건너뛰고 끝에서 처음으로 돈다
  @Test func arrowKeysPickTheNextEnabledOption() {
    let options = [TRadioOption(value: "a", label: "A"), TRadioOption(value: "b", label: "B", disabled: true), TRadioOption(value: "c", label: "C")]
    #expect(TRadioGroup.keyTarget(.downArrow, current: "a", options: options) == "c")
    #expect(TRadioGroup.keyTarget(.rightArrow, current: "c", options: options) == "a")
    #expect(TRadioGroup.keyTarget(.upArrow, current: "a", options: options) == "c")
    #expect(TRadioGroup.keyTarget(.leftArrow, current: "c", options: options) == "a")
    // 아직 안 골랐으면 첫(끝) 활성 보기
    #expect(TRadioGroup.keyTarget(.downArrow, current: "", options: options) == "a")
    #expect(TRadioGroup.keyTarget(.upArrow, current: "", options: options) == "c")
    #expect(TRadioGroup.keyTarget(.space, current: "a", options: options) == nil)
    #expect(TRadioGroup.keyTarget(.downArrow, current: "a", options: [TRadioOption(value: "a", label: "A", disabled: true)]) == nil)
  }
}
