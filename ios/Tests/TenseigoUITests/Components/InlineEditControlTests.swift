import Testing
@testable import TenseigoUI

/// InlineEdit 제어(isEditing · onEditingChange) — 앱이 연 편집 따라가기와 저장이 끝난 뒤 할 일(웹 inlineEdit.test.ts 의 제어 규칙)
@Suite struct InlineEditControl {
  typealias M = TInlineEdit.Machine

  @Test func followsTheAppOnlyWhenControlled() {
    // isEditing 을 주지 않으면 아무것도 따라가지 않는다 — 예전과 같다
    for mode in [M.Mode.read, .edit, .pending] {
      #expect(M.follow(app: nil, enabled: true, mode: mode) == nil)
    }
    // 앱이 열면 읽기에서만 시작한다 — 꺼져 있으면 열지 않는다
    #expect(M.follow(app: true, enabled: true, mode: .read) == .start)
    #expect(M.follow(app: true, enabled: false, mode: .read) == nil)
    #expect(M.follow(app: true, enabled: true, mode: .edit) == nil)
    // 앱이 닫으면 저장하지 않고 닫는다 — 저장 중이면 끝날 때까지 기다린다
    #expect(M.follow(app: false, enabled: true, mode: .edit) == .close)
    #expect(M.follow(app: false, enabled: true, mode: .pending) == nil)
    #expect(M.follow(app: false, enabled: true, mode: .read) == nil)
  }

  @Test func savedEndsInReadAndNotifiesUnlessTheAppClosed() {
    #expect(M.ending(saved: true, app: nil) == .init(action: .resolve, writesFalse: false, notifies: true))
    // 부품이 끝남을 알릴 때 isEditing 에 false 를 쓴다
    #expect(M.ending(saved: true, app: true) == .init(action: .resolve, writesFalse: true, notifies: true))
    // 저장 중에 앱이 닫았으면 알리지 않는다
    #expect(M.ending(saved: true, app: false) == .init(action: .resolve, writesFalse: false, notifies: false))
  }

  @Test func failureKeepsTheAppsEditingOpenWithoutNotice() {
    // 비제어는 예전대로 읽기 + 실패 표시, 같은 reason 으로 알린다
    #expect(M.ending(saved: false, app: nil) == .init(action: .reject, writesFalse: false, notifies: true))
    // 앱이 쥔 편집은 닫지 않고 알리지 않는다 — 알리면 앱이 줄을 거둬 실패 문구가 사라진다
    #expect(M.ending(saved: false, app: true) == .init(action: .rejectKeepingEdit, writesFalse: false, notifies: false))
    // 저장 중에 앱이 닫았으면 읽기 + 실패 표시, 알림 없음
    #expect(M.ending(saved: false, app: false) == .init(action: .reject, writesFalse: false, notifies: false))
  }

  @Test func keptEditingShowsTheFailureUntilSavedOrCancelled() {
    let failed = M().reduce(.start("제목")).reduce(.type("")).reduce(.save).reduce(.rejectKeepingEdit)
    // 고친 글자를 둔 채 편집으로 돌아가 실패를 표시한다
    #expect(failed == M(mode: .edit, draft: "", failed: true))
    // 다시 저장하거나 취소하면 지운다
    #expect(failed.reduce(.save) == M(mode: .pending, draft: "", failed: false))
    #expect(failed.reduce(.cancel) == M(mode: .read, draft: "", failed: false))
    // 저장 중이 아닐 때는 받지 않는다
    #expect(M().reduce(.rejectKeepingEdit) == M())
  }
}
