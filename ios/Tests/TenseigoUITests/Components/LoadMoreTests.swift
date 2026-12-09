import Testing
@testable import TenseigoUI

@Suite struct LoadMoreTests {
  @Test func loadsOnlyWhenAutoIdleVisibleAndNotYetAsked() {
    #expect(TLoadMore.shouldLoad(mode: .auto, status: .idle, visible: true, requested: false))
    #expect(!TLoadMore.shouldLoad(mode: .manual, status: .idle, visible: true, requested: false))
    #expect(!TLoadMore.shouldLoad(mode: .auto, status: .loading, visible: true, requested: false))
    // 실패한 뒤에는 저절로 다시 부르지 않는다
    #expect(!TLoadMore.shouldLoad(mode: .auto, status: .error, visible: true, requested: false))
    #expect(!TLoadMore.shouldLoad(mode: .auto, status: .end, visible: true, requested: false))
    #expect(!TLoadMore.shouldLoad(mode: .auto, status: .idle, visible: false, requested: false))
    // 부모가 loading 으로 바꾸기 전에 다시 보여도 두 번 부르지 않는다
    #expect(!TLoadMore.shouldLoad(mode: .auto, status: .idle, visible: true, requested: true))
  }

  @Test func addedCountIgnoresFirstAndShrink() {
    #expect(TLoadMore.addedCount(previous: nil, next: 20) == 0)
    #expect(TLoadMore.addedCount(previous: 20, next: 40) == 20)
    #expect(TLoadMore.addedCount(previous: 40, next: 20) == 0)
  }

  @Test func announcementsMatchTheStatusText() {
    let ui = TenseigoMessages.builtin(.ko).ui
    #expect(TLoadMore.announcement(status: .loading, added: 0, messages: ui, errorLabel: nil, endLabel: nil) == "불러오는 중")
    #expect(TLoadMore.announcement(status: .error, added: 0, messages: ui, errorLabel: nil, endLabel: nil) == "목록을 더 불러오지 못했어요. 다시 시도해 주세요.")
    #expect(TLoadMore.announcement(status: .end, added: 0, messages: ui, errorLabel: nil, endLabel: "끝") == "끝")
    #expect(TLoadMore.announcement(status: .idle, added: 12, messages: ui, errorLabel: nil, endLabel: nil) == "12개를 더 불러왔어요")
    #expect(TLoadMore.announcement(status: .idle, added: 0, messages: ui, errorLabel: nil, endLabel: nil) == nil)
  }

  /// 개수가 바뀔 때는 기다림에서만 개수를 읽는다 — 끝 문구를 두 번, 불러오는 중을 다시 읽지 않게
  @Test func countChangesAnnounceOnlyWhileIdle() {
    let ui = TenseigoMessages.builtin(.ko).ui
    #expect(TLoadMore.countAnnouncement(status: .idle, added: 12, messages: ui) == "12개를 더 불러왔어요")
    #expect(TLoadMore.countAnnouncement(status: .end, added: 12, messages: ui) == nil)
    #expect(TLoadMore.countAnnouncement(status: .loading, added: 12, messages: ui) == nil)
    #expect(TLoadMore.countAnnouncement(status: .error, added: 12, messages: ui) == nil)
  }
}
