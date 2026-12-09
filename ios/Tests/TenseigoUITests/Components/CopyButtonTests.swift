import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct CopyButtonTests {
  @Test func copiedLastsTwoDeliberates() {
    #expect(TCopyButton.resetDelay == TenseigoDuration.deliberate * 2)
    #expect(abs(TCopyButton.resetDelay - 1.4) < 0.0001)
  }

  @Test func checkIsGreenOnlyOnClearBackgrounds() {
    #expect(TCopyButton.tintsCheck(.ghost) && TCopyButton.tintsCheck(.outline))
    // 채운 바탕 위에서는 초록 대비가 모자라 글자색 그대로
    #expect(!TCopyButton.tintsCheck(.filled) && !TCopyButton.tintsCheck(.tonal))
  }
}

@Suite struct CopyButtonSensitive {
  /// 민감한 글은 이 기기에만 · 2분 뒤 만료로 넣는다. 아니면 시스템 기본
  @Test func sensitiveCopiesAreLocalAndExpire() throws {
    let now = Date(timeIntervalSince1970: 1_800_000_000)
    #expect(TCopyButton.pasteboardOptions(sensitive: false, now: now) == nil)
    let o = try #require(TCopyButton.pasteboardOptions(sensitive: true, now: now))
    #expect(o[.localOnly] as? Bool == true)
    #expect(o[.expirationDate] as? Date == now.addingTimeInterval(120))
  }
}
