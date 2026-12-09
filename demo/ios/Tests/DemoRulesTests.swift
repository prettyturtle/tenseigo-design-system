import Foundation
import Testing
@testable import TenseigoDemo

/// 화면 밖으로 빼 둔 규칙 — 가격 · 검색 · 입력 검사 · 약관 · 로그인
@MainActor
@Suite struct DemoRules {
  @Test func planPriceRoundsToHundredWon() {
    #expect(DemoStore.planPrice(19_000, .month1) == 19_000)
    #expect(DemoStore.planPrice(19_000, .month3) == 47_500)
    #expect(DemoStore.planPrice(19_000, .lifetime) == 76_000)
    // 12,345 × 2.5 = 30,862.5 → 백 원 단위 반올림
    #expect(DemoStore.planPrice(12_345, .month3) == 30_900)
  }

  private func ids(_ query: String, levels: Set<String> = [], tags: Set<String> = []) -> [String] {
    DemoStore.search(DemoStore.sampleClasses, query: query, levels: levels, tags: tags).map(\.id)
  }

  @Test func searchMatchesTitleTeacherAndTags() {
    #expect(ids("편의점") == ["konbini"])
    #expect(ids("다이치") == ["senpai", "baito"])
    #expect(ids("듣기") == ["konbini", "densha"])
  }

  @Test func searchWithoutQueryOrFiltersReturnsAll() {
    #expect(ids("") == DemoStore.sampleClasses.map(\.id))
    #expect(ids("   ") == DemoStore.sampleClasses.map(\.id))
  }

  @Test func searchNeedsEveryConditionToMatch() {
    #expect(ids("", levels: ["입문"]) == ["senpai", "konbini", "densha"])
    #expect(ids("", tags: ["듣기"]) == ["konbini", "densha"])
    #expect(ids("존댓말", levels: ["입문"]) == ["senpai"])
    #expect(ids("", levels: ["중급"], tags: ["반말"]).isEmpty)
  }

  @Test func email() {
    #expect(DemoValidation.email("") == "이메일을 입력해 주세요.")
    #expect(DemoValidation.email("h") == "이메일 형식이 맞지 않아요. 예: haru@example.com")
    #expect(DemoValidation.email("haru@example") != nil)
    #expect(DemoValidation.email("haru@example.com") == nil)
    #expect(DemoValidation.email(" haru@example.com ") == nil)
  }

  @Test(arguments: ["abcdefgh", "12345678", "abcdefg!", "1234!!!!", "한글한글1234"])
  func passwordNeedsLettersAndDigits(_ password: String) {
    #expect(DemoValidation.password(password) == "영문과 숫자를 섞어 주세요.")
  }

  @Test func password() {
    #expect(DemoValidation.password("abc1234") == "비밀번호는 8자 이상이어야 해요.")
    #expect(DemoValidation.password("abcd1234") == nil)
    #expect(DemoValidation.password("tenseigo1!") == nil)
  }

  @Test func nickname() {
    #expect(DemoValidation.nickname("   ") == "닉네임을 입력해 주세요.")
    #expect(DemoValidation.nickname(String(repeating: "가", count: 13)) == "닉네임은 12자까지예요.")
    #expect(DemoValidation.nickname(String(repeating: "가", count: 12)) == nil)
    #expect(DemoValidation.nickname(" 하루 ") == nil)
  }

  @Test func allRequired() {
    #expect(!DemoValidation.allRequired(["pay", "refund"], agreed: []))
    #expect(!DemoValidation.allRequired(["pay", "refund"], agreed: ["pay"]))
    #expect(DemoValidation.allRequired(["pay", "refund"], agreed: ["refund", "marketing", "pay"]))
    #expect(DemoValidation.allRequired([], agreed: []))
  }

  @Test func signInNeedsValidEmailAndPassword() {
    #expect(DemoValidation.canSignIn(email: "haru@example.com", password: "tenseigo1"))
    #expect(!DemoValidation.canSignIn(email: "haru@example.com", password: "tenseigo"))
    #expect(!DemoValidation.canSignIn(email: "haru", password: "tenseigo1"))
  }
}

/// 장바구니 · 로그아웃 · 알림 시각
@MainActor
@Suite struct DemoCart {
  @Test func addingTheSameClassAndPlanTwiceKeepsOneLine() {
    let store = DemoStore()
    #expect(store.add("senpai", plan: .month1))
    #expect(!store.add("senpai", plan: .month1))
    #expect(store.cart.count == 1)
    #expect(store.cart[0].quantity == 1)
    #expect(store.cartCount == 1)
    // 기간이 다르면 다른 줄
    #expect(store.add("senpai", plan: .month3))
    #expect(store.cart.map(\.id) == ["senpai-month1", "senpai-month3"])
  }

  @Test func quantityStaysInsideTheStepperRange() {
    let store = DemoStore()
    store.add("senpai", plan: .month1)
    store.setQuantity("senpai-month1", 9)
    #expect(store.quantity(of: "senpai-month1") == DemoCartLine.quantityRange.upperBound)
    store.setQuantity("senpai-month1", 0)
    #expect(store.quantity(of: "senpai-month1") == DemoCartLine.quantityRange.lowerBound)
    store.setQuantity("senpai-month1", 3)
    #expect(store.cartCount == 3)
    #expect(store.cartTotal == 57_000)
    #expect(DemoCartLine(classID: "senpai", plan: .month1, quantity: 7).quantity == 5)
  }

  @Test func removeAndTotal() {
    let store = DemoStore()
    store.add("senpai", plan: .month1)
    store.add("konbini", plan: .month3)
    #expect(store.cartTotal == 19_000 + 30_000)
    let buyNow = [DemoCartLine(classID: "hanami", plan: .lifetime)]
    #expect(store.total(buyNow) == 60_000)
    store.remove("senpai-month1")
    #expect(store.cart.map(\.id) == ["konbini-month3"])
  }

  @Test func signOutForgetsTheNicknameAndCart() {
    let store = DemoStore(signedIn: true)
    store.userName = "유키"
    store.add("senpai", plan: .month1)
    store.signOut()
    #expect(!store.signedIn)
    #expect(store.userName == DemoStore.defaultName)
    #expect(store.cart.isEmpty)
  }

  @Test func noticeTimesCountBackFromNow() {
    let now = Date(timeIntervalSince1970: 1_800_000_000)
    let store = DemoStore(now: now)
    #expect(store.notices.first?.date == now.addingTimeInterval(-60 * 20))
    #expect(store.notices.allSatisfy { $0.date < now })
    #expect(store.unread == 2)
  }
}

/// 피드 — 실패를 보이는 차례와 쪽 넘김
@MainActor
@Suite struct DemoFeed {
  @Test func failureSchedule() {
    #expect(!DemoStore.simulatedFailure(.first, attempt: 1))
    #expect(DemoStore.simulatedFailure(.refresh, attempt: 1))
    #expect(!DemoStore.simulatedFailure(.refresh, attempt: 2))
    #expect(!DemoStore.simulatedFailure(.more, attempt: 1))
    #expect(DemoStore.simulatedFailure(.more, attempt: 2))
    #expect(!DemoStore.simulatedFailure(.more, attempt: 3))
  }

  @Test func secondLoadMoreFailsOnceThenRetrySucceeds() async {
    let store = DemoStore()
    #expect(await store.loadFeed(.first))
    #expect(store.feed.count == DemoStore.pageSize)
    #expect(await store.loadFeed(.more))
    #expect(store.feed.count == DemoStore.pageSize * 2)
    // 실패해도 이미 보인 카드는 그대로
    #expect(!(await store.loadFeed(.more)))
    #expect(store.feed.count == DemoStore.pageSize * 2)
    #expect(await store.loadFeed(.more))
    #expect(store.feed.map(\.id) == store.catalog.map(\.id))
    #expect(store.feedEnded)
  }

  @Test func firstRefreshFailsAndEmptiesTheFeed() async {
    let store = DemoStore()
    #expect(await store.loadFeed(.first))
    #expect(!(await store.loadFeed(.refresh)))
    #expect(store.feed.isEmpty)
    #expect(await store.loadFeed(.first))
    #expect(store.feed.count == DemoStore.pageSize)
  }

  /// 새로고침이 시작되면 그 전에 떠난 더 불러오기의 결과는 버린다 — 카드가 겹치거나 순서가 섞이지 않게
  @Test func refreshDropsAnOlderLoadMore() async {
    let store = DemoStore()
    #expect(await store.loadFeed(.first))
    // 더 불러오기가 먼저 떠나게(메인 액터에 한 번 양보) 한 뒤 새로고침
    let more = Task { await store.loadFeed(.more) }
    await Task.yield()
    #expect(await store.loadFeed(.first))
    _ = await more.value
    #expect(store.feed.map(\.id) == Array(store.catalog.prefix(DemoStore.pageSize)).map(\.id))
  }
}
