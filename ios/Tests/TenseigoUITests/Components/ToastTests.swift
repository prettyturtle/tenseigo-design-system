import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct ToastTests {
  private func toast(_ id: String, _ version: Int) -> TToast {
    TToast(id: id, message: id, tone: .neutral, icon: nil, duration: TenseigoComponent.Toast.duration, action: nil, version: version)
  }

  @Test func newToastsGoToTheBottomAndOldestLeaveFirst() {
    var items: [TToast] = []
    for (i, id) in ["a", "b", "c", "d"].enumerated() { items = TToastCenter.inserting(toast(id, i), into: items, limit: 3) }
    #expect(items.map(\.id) == ["b", "c", "d"])
  }

  @Test func sameIdReplacesInPlace() {
    let items = [toast("a", 1), toast("update", 2), toast("c", 3)]
    let next = TToastCenter.inserting(toast("update", 9), into: items, limit: 3)
    #expect(next.map(\.id) == ["a", "update", "c"])
    // 바뀌면 남은 시간을 처음부터 센다
    #expect(next[1].version == 9)
  }

  @Test func dotColorsAndGlyphs() {
    let c = TenseigoColors.resolve(.dark, .summer, .app)
    #expect(ToastBody.dot(.neutral, in: c).color == c.toastIcon && ToastBody.dot(.neutral, in: c).glyph == .info)
    #expect(ToastBody.dot(.success, in: c).color == c.success && ToastBody.dot(.success, in: c).glyph == .check)
    #expect(ToastBody.dot(.danger, in: c).color == c.danger && ToastBody.dot(.danger, in: c).glyph == .circleAlert)
    #expect(TenseigoComponent.Toast.duration == 4 && TToastMotion.enterScale == 0.96)
  }

  @MainActor @Test func showReturnsIdAndDismissRemoves() {
    let center = TToastCenter()
    let id = center.show("저장했어요")
    center.show("새 버전이 나왔어요", duration: .infinity, id: "update")
    #expect(center.items.map(\.id) == [id, "update"])
    center.dismiss(id)
    #expect(center.items.map(\.id) == ["update"])
    center.dismiss()
    #expect(center.items.isEmpty)
  }
}

@Suite struct ToastReading {
  /// VoiceOver 가 켜져 있고 행동 버튼이 있으면 저절로 닫지 않는다
  @Test func staysOpenForVoiceOverActions() {
    #expect(TToast.staysOpen(voiceOver: true, hasAction: true))
    #expect(!TToast.staysOpen(voiceOver: true, hasAction: false))
    #expect(!TToast.staysOpen(voiceOver: false, hasAction: true))
  }

  /// 위험만 하던 말을 끊고, 나머지는 차례대로
  @Test func dangerInterruptsOthersWait() {
    #expect(TToast.spoken("저장하지 못했어요", tone: .danger).accessibilitySpeechAnnouncementPriority == .high)
    #expect(TToast.spoken("저장했어요", tone: .success).accessibilitySpeechAnnouncementPriority == .low)
    #expect(TToast.spoken("복사했어요", tone: .neutral).accessibilitySpeechAnnouncementPriority == .low)
  }

  /// 최대 개수를 줄이면 오래된 것부터 닫는다
  @MainActor @Test func lowerLimitTrimsOldest() {
    let center = TToastCenter()
    center.limit = 3
    ["a", "b", "c"].forEach { center.show($0, id: $0) }
    center.limit = 1
    center.trim()
    #expect(center.items.map(\.id) == ["c"])
  }
}

@Suite struct ToastSwitchAndKeyboard {
  /// 스위치 제어도 VoiceOver 처럼 — 행동 있는 토스트는 저절로 닫지 않는다
  @Test func switchControlKeepsActionToastsOpen() {
    #expect(TToast.staysOpen(voiceOver: false, switchControl: true, hasAction: true))
    #expect(!TToast.staysOpen(voiceOver: false, switchControl: true, hasAction: false))
    #expect(!TToast.staysOpen(voiceOver: false, switchControl: false, hasAction: true))
  }

  /// 보조 기술 초점이나 하드웨어 키보드 포커스가 안에 있으면 남은 시간을 멈춘다
  @Test func focusPausesTheTimer() {
    #expect(TToast.paused(assistiveFocus: false, keyFocus: true))
    #expect(TToast.paused(assistiveFocus: true, keyFocus: false))
    #expect(!TToast.paused(assistiveFocus: false, keyFocus: false))
  }
}
