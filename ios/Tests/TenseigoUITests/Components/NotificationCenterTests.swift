import Foundation
import Testing
@testable import TenseigoUI

@Suite struct NotificationCenter {
  let items = [
    TNotificationItem(id: "a", title: "새 레슨", date: Date(timeIntervalSince1970: 0)),
    TNotificationItem(id: "b", title: "복습", date: Date(timeIntervalSince1970: 0), read: true),
    TNotificationItem(id: "c", title: "도장", date: Date(timeIntervalSince1970: 0)),
  ]

  @Test func unreadCountLikeTheWeb() {
    #expect(TNotificationCenter.unreadCount(items) == 2)
    #expect(TNotificationCenter.unreadCount([]) == 0)
  }

  @Test(arguments: [TenseigoLanguage.ko, .ja])
  func bellLabelIncludesTheCount(_ language: TenseigoLanguage) {
    let t = TenseigoMessages.builtin(language).ui
    #expect(TNotificationCenter.buttonLabel(unread: 0, text: t) == t.notifications)
    #expect(TNotificationCenter.buttonLabel(unread: 3, text: t) == TenseigoMessages.fill(t.notificationsButton, ["n": 3]))
    #expect(TNotificationCenter.buttonLabel(unread: 3, text: t).contains("3"))
  }
}

@Suite struct AiLabel {
  @Test(arguments: [TenseigoLanguage.ko, .ja])
  func defaultTextsComeFromTheDictionary(_ language: TenseigoLanguage) {
    let t = TenseigoMessages.builtin(language).ui
    #expect(!t.aiLabel.isEmpty && !t.aiLabelHelp.isEmpty)
  }

  @Test func koreanLabel() {
    #expect(TenseigoMessages.builtin(.ko).ui.aiLabel == "AI 생성")
  }
}

@Suite struct NotificationCenterSelect {
  /// 알림을 누르면 시트를 먼저 닫고 → 읽지 않았으면 읽음 → 부르는 쪽에 알린다
  @Test func selectClosesTheSheetFirst() {
    let now = Date(timeIntervalSince1970: 1_800_000_000)
    let unread = TNotificationItem(id: "n1", title: "새 레슨", date: now)
    let read = TNotificationItem(id: "n2", title: "복습", date: now, read: true)
    #expect(TNotificationCenter.selectSteps(unread) == [.close, .markRead("n1"), .select])
    #expect(TNotificationCenter.selectSteps(read) == [.close, .select])
  }
}

@Suite struct NotificationCenterPopover {
  /// 넓은 화면 팝오버의 목록 높이 상한 — 창 높이의 60%(웹 max-h-[60dvh])
  @Test func listIsCappedAtSixtyPercent() {
    #expect(TNotificationCenter.listMaxHeight(window: 1000) == 600)
    #expect(TNotificationCenter.listMaxHeight(window: .infinity) == .infinity)
  }
}
