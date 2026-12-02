import Testing
@testable import TenseigoUI

@Suite struct Switch {
  @Test func knobSitsInsideTheTrackAndStretchesWhilePressed() {
    // 길 51×31 · 손잡이 27(누르면 32) · 안쪽 여백 2
    #expect(SwitchTrack.knob(checked: false, pressed: false) == .init(width: 27, x: 2))
    #expect(SwitchTrack.knob(checked: true, pressed: false) == .init(width: 27, x: 22))
    // 누르면 늘어난다 — 꺼짐은 오른쪽으로, 켜짐은 오른쪽 끝에 붙은 채 왼쪽으로
    #expect(SwitchTrack.knob(checked: false, pressed: true) == .init(width: 32, x: 2))
    #expect(SwitchTrack.knob(checked: true, pressed: true) == .init(width: 32, x: 17))
  }
}
