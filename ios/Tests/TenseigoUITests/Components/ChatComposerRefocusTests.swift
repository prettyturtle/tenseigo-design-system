import SwiftUI
import Testing
@testable import TenseigoUI

// 0.6.0 #15 — refocusOnSend. 기대값은 웹 ChatComposer 의 sendOrigin · resolveRefocus 와 같은 규칙이다
private typealias C = TChatComposer<EmptyView>

@Suite struct ChatComposerRefocus {
  /// always · never 는 기기와 상관없고, auto 는 키보드로 쓰는 화면(Mac · 하드웨어 키보드)에서만 칸에 둔다
  @Test func autoKeepsTheFieldOnlyWithAKeyboard() {
    #expect(C.keepsField(.always, keyboardFirst: false))
    #expect(!C.keepsField(.never, keyboardFirst: true))
    #expect(C.keepsField(.auto, keyboardFirst: true))
    #expect(!C.keepsField(.auto, keyboardFirst: false))
  }

  /// 칸에 있던 커서만 값을 따르고, 키보드로 누른 주 버튼 · 칩은 늘 칸으로, 그 밖(앱이 옮긴 포커스 · 아무 데도 없음)은 그대로
  @Test func focusFollowsWhereTheSendCameFrom() {
    #expect(C.focusMove(from: .field, keepsField: true) == .stay)
    #expect(C.focusMove(from: .field, keepsField: false) == .release)
    for keeps in [true, false] {
      #expect(C.focusMove(from: .action, keepsField: keeps) == .field)
      #expect(C.focusMove(from: .chip, keepsField: keeps) == .field)
      #expect(C.focusMove(from: .elsewhere, keepsField: keeps) == .stay)
    }
  }

  /// 칸이 먼저 — 손가락으로 누른 버튼 · 칩은 칸의 포커스를 가져가지 않는다
  @Test func originPrefersTheField() {
    #expect(C.origin(field: true, action: true, chip: true) == .field)
    #expect(C.origin(field: false, action: true, chip: true) == .action)
    #expect(C.origin(field: false, action: false, chip: true) == .chip)
    #expect(C.origin(field: false, action: false, chip: false) == .elsewhere)
  }
}
