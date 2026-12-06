import Foundation
import Observation
import TenseigoUI

/// 가상의 클래스 하나 — 장면 묶음으로 일본어 회화를 배우는 강의
struct DemoClass: Identifiable, Hashable {
  let id: String
  let title: String
  let level: String
  let teacher: String
  let summary: String
  let detail: String
  let price: Double
  let original: Double?
  let rating: Double
  let reviews: Int
  let tags: [String]
  /// 그림 대신 쓰는 도장 — 네트워크 그림 없이도 화면이 늘 같게
  let art: [TStampDefinition]
}

/// 수강 기간 — 상세의 옵션 시트에서 고른다
enum DemoPlan: String, CaseIterable, Identifiable {
  case month1, month3, lifetime
  var id: String { rawValue }

  var label: String {
    switch self {
    case .month1: "1개월"
    case .month3: "3개월"
    case .lifetime: "평생 소장"
    }
  }

  /// 기본 가격에 곱하는 배수
  var factor: Double {
    switch self {
    case .month1: 1
    case .month3: 2.5
    case .lifetime: 4
    }
  }
}

/// 장바구니 한 줄 — 같은 클래스 · 기간은 한 줄(id 가 같다)
struct DemoCartLine: Identifiable, Hashable {
  let id: String
  let classID: String
  let plan: DemoPlan
  var quantity: Int

  /// 한 줄에 담을 수 있는 수 — 장바구니 수량 칸의 범위와 같다
  static let quantityRange = 1...5

  init(classID: String, plan: DemoPlan, quantity: Int = 1) {
    id = "\(classID)-\(plan.rawValue)"
    self.classID = classID
    self.plan = plan
    self.quantity = Self.clamp(quantity)
  }

  static func clamp(_ quantity: Int) -> Int {
    min(max(quantity, quantityRange.lowerBound), quantityRange.upperBound)
  }
}

/// 알림 한 건
struct DemoNotice: Identifiable, Hashable {
  let id: String
  let title: String
  let body: String
  let date: Date
  var read: Bool
}

/// 화면 설정 — 앱 맨 위의 `.tenseigo(...)` 로 바로 반영된다. nil 은 기기를 따른다
struct DemoSettings: Equatable {
  var theme: TenseigoTheme?
  var season: TenseigoSeason?
  var language: TenseigoLanguage?
  var pushOn = true
  var reviewReminder = true
}

/// 화면 이동 — 탭마다 NavigationStack 이 이 값으로 다음 화면을 연다
enum DemoRoute: Hashable {
  case detail(String)
  case cart
  /// 결제할 줄 — nil 이면 장바구니 전체, 바로 구매면 그 한 줄(장바구니는 그대로)
  case checkout([DemoCartLine]?)
  /// 결제 금액 · 산 클래스(「첫 장면 시작하기」가 그 상세로 간다)
  case done(paid: Double, classID: String?)
  case settings
}

/// 데모 화면들이 함께 보는 가상 자료 — 서버 없이 앱 안에서만 바뀐다
@Observable
@MainActor
final class DemoStore {
  var signedIn: Bool
  var userName = DemoStore.defaultName
  var settings: DemoSettings
  var notices: [DemoNotice]
  var cart: [DemoCartLine] = []
  var recentSearches = ["존댓말", "편의점", "다이치"]
  /// 홈 피드에 보인 클래스 — 「더 불러오기」로 늘어난다
  var feed: [DemoClass] = []
  var feedEnded = false

  let catalog: [DemoClass] = DemoStore.sampleClasses

  /// 피드를 부르는 까닭 — 처음 열 때 · 당겨서 새로고침 · 끝에 닿아 더 불러오기
  enum FeedRequest { case first, refresh, more }
  private var refreshCalls = 0
  private var moreCalls = 0
  /// 첫 쪽을 새로 부를 때마다 바뀐다 — 그 전에 떠난 요청의 결과는 버린다(새로고침과 더 불러오기가 섞여 카드가 겹치지 않게)
  private var feedGeneration = 0

  /// `now` 는 알림 시각의 기준 — 렌더 밖(가게를 만들 때) 한 번만 읽어 「20분 전」 같은 상대 시각이 늘 살아 있게
  init(now: Date = .now, signedIn: Bool = false, settings: DemoSettings = DemoSettings()) {
    self.signedIn = signedIn
    self.settings = settings
    notices = DemoStore.sampleNotices(now: now)
  }

  var unread: Int { notices.filter { !$0.read }.count }
  var cartCount: Int { cart.reduce(0) { $0 + $1.quantity } }

  func lookup(_ id: String) -> DemoClass? { catalog.first { $0.id == id } }

  func price(of line: DemoCartLine) -> Double {
    guard let c = lookup(line.classID) else { return 0 }
    return DemoStore.planPrice(c.price, line.plan) * Double(line.quantity)
  }

  func total(_ lines: [DemoCartLine]) -> Double { lines.reduce(0) { $0 + price(of: $1) } }

  var cartTotal: Double { total(cart) }

  /// 장바구니에 담기 — 같은 클래스 · 기간이 이미 있으면 다시 담지 않고 false
  @discardableResult
  func add(_ classID: String, plan: DemoPlan) -> Bool {
    let line = DemoCartLine(classID: classID, plan: plan)
    guard !cart.contains(where: { $0.id == line.id }) else { return false }
    cart.append(line)
    return true
  }

  func quantity(of id: String) -> Int { cart.first { $0.id == id }?.quantity ?? DemoCartLine.quantityRange.lowerBound }

  /// 수량 바꾸기 — 범위 밖 값은 끝 값으로
  func setQuantity(_ id: String, _ quantity: Int) {
    guard let i = cart.firstIndex(where: { $0.id == id }) else { return }
    cart[i].quantity = DemoCartLine.clamp(quantity)
  }

  func remove(_ id: String) { cart.removeAll { $0.id == id } }

  func remember(search: String) {
    let q = search.trimmingCharacters(in: .whitespaces)
    guard !q.isEmpty else { return }
    recentSearches.removeAll { $0 == q }
    recentSearches.insert(q, at: 0)
    recentSearches = Array(recentSearches.prefix(6))
  }

  /// 피드 한 쪽 — 처음엔 셋, 「더 불러오기」마다 셋씩. 다 보이면 끝. 실패하면 false — 첫 쪽이 실패하면 피드를 비워 실패 화면을 보인다
  func loadFeed(_ request: FeedRequest) async -> Bool {
    let attempt: Int
    switch request {
    case .first: attempt = 1
    case .refresh: refreshCalls += 1; attempt = refreshCalls
    case .more: moreCalls += 1; attempt = moreCalls
    }
    if request != .more { feedGeneration += 1 }
    let generation = feedGeneration
    // 서버를 부르는 척 — 불러오는 중 화면(뼈대 · 더 불러오기)을 보이게
    try? await Task.sleep(for: .seconds(TenseigoDuration.deliberate))
    guard generation == feedGeneration else { return true }
    if Self.simulatedFailure(request, attempt: attempt) {
      if request != .more {
        feed = []
        feedEnded = false
      }
      return false
    }
    if request != .more { feed = [] }
    feed += catalog.dropFirst(feed.count).prefix(Self.pageSize)
    feedEnded = feed.count >= catalog.count
    return true
  }

  func signOut() {
    signedIn = false
    userName = DemoStore.defaultName
    cart = []
  }

  // MARK: 규칙(테스트하기 쉽게 따로)

  nonisolated static let defaultName = "하루"
  nonisolated static let pageSize = 3

  /// 실패 화면을 보이는 차례 — 처음 당겨서 새로고침한 때와 두 번째 더 불러오기가 한 번씩 실패한다. 「다시 시도」는 다음 차례라 된다
  nonisolated static func simulatedFailure(_ request: FeedRequest, attempt: Int) -> Bool {
    switch request {
    case .first: false
    case .refresh: attempt == 1
    case .more: attempt == 2
    }
  }

  /// 수강 기간 가격 — 원 단위로 반올림
  nonisolated static func planPrice(_ base: Double, _ plan: DemoPlan) -> Double {
    (base * plan.factor / 100).rounded() * 100
  }

  /// 클래스 거르기 — 글자(제목 · 소개 · 선생님 · 꼬리표)와 고른 수준 · 꼬리표가 모두 맞아야 한다
  nonisolated static func search(_ classes: [DemoClass], query: String, levels: Set<String>, tags: Set<String>) -> [DemoClass] {
    classes.filter { c in
      let q = query.trimmingCharacters(in: .whitespaces)
      let textHit = q.isEmpty || ([c.title, c.summary, c.teacher] + c.tags).contains { $0.localizedStandardContains(q) }
      return textHit && (levels.isEmpty || levels.contains(c.level)) && (tags.isEmpty || !tags.isDisjoint(with: c.tags))
    }
  }

  // MARK: 가상 자료

  static let sampleClasses: [DemoClass] = [
    DemoClass(id: "senpai", title: "동아리 선배와 첫 인사", level: "입문", teacher: "다이치", summary: "처음 만난 선배에게 존댓말로 인사하고 자기소개를 해요.", detail: "입학 첫 주, 동아리방에서 선배를 처음 만나는 장면이에요. 「はじめまして」 부터 자기소개, 동아리를 고른 이유까지 열두 장면으로 나눠 따라 말하며 익혀요. 장면마다 선배의 반응이 달라져서, 같은 말도 상황에 맞게 바꿔 쓰는 연습을 할 수 있어요.", price: 19_000, original: 25_000, rating: 4.8, reviews: 1_204, tags: ["회화", "존댓말"], art: [.sakura, .hanamaru, .maru]),
    DemoClass(id: "konbini", title: "편의점에서 쓰는 한마디", level: "입문", teacher: "사쿠라", summary: "봉투 · 데우기 · 포인트 카드 질문을 알아듣고 대답해요.", detail: "편의점 계산대에서 점원이 빠르게 묻는 말을 알아듣는 데 집중해요. 봉투가 필요한지, 도시락을 데울지, 포인트 카드가 있는지 — 자주 나오는 질문 스무 가지를 실제 속도로 들어요.", price: 12_000, original: nil, rating: 4.6, reviews: 842, tags: ["생활", "듣기"], art: [.maru, .check]),
    DemoClass(id: "hanami", title: "하나미 약속 잡기", level: "초급", teacher: "켄", summary: "친구와 꽃구경 날짜 · 장소를 정하고 준비물을 나눠요.", detail: "친구들과 단체 대화방에서 꽃구경 계획을 세우는 장면이에요. 날짜를 제안하고, 다른 의견에 맞추고, 준비물을 나누는 반말 표현을 익혀요.", price: 15_000, original: 18_000, rating: 4.7, reviews: 516, tags: ["회화", "반말"], art: [.sakura, .hanabi]),
    DemoClass(id: "byouin", title: "병원 접수와 증상 말하기", level: "중급", teacher: "미키", summary: "증상을 설명하고 보험증 · 문진표를 다루는 표현을 익혀요.", detail: "처음 가는 병원에서 접수하고 진료를 받기까지의 장면이에요. 증상이 언제부터 어떻게 아픈지 말하고, 문진표의 낯선 낱말을 읽어요.", price: 22_000, original: nil, rating: 4.9, reviews: 301, tags: ["생활", "존댓말"], art: [.yuki, .maru]),
    DemoClass(id: "baito", title: "아르바이트 면접", level: "중급", teacher: "다이치", summary: "지원 동기와 가능한 시간을 말하고 질문에 답해요.", detail: "카페 아르바이트 면접을 처음부터 끝까지 연습해요. 지원 동기, 일할 수 있는 요일과 시간, 경험을 묻는 질문에 겸손하게 답하는 법을 익혀요.", price: 24_000, original: 30_000, rating: 4.5, reviews: 228, tags: ["회화", "존댓말"], art: [.momiji, .goukaku]),
    DemoClass(id: "omiyage", title: "기념품 가게에서 고르기", level: "초급", teacher: "사쿠라", summary: "추천을 부탁하고 선물 포장을 요청해요.", detail: "여행지 기념품 가게에서 점원에게 추천을 받고, 맛을 묻고, 선물 포장을 부탁하는 장면이에요.", price: 13_000, original: nil, rating: 4.4, reviews: 190, tags: ["생활", "회화"], art: [.fuji, .torii]),
    DemoClass(id: "densha", title: "전철 갈아타기", level: "입문", teacher: "켄", summary: "안내 방송을 듣고 갈아탈 곳을 물어요.", detail: "역 안내 방송에서 행선지와 번선을 알아듣고, 역무원에게 갈아탈 곳을 묻는 표현을 익혀요.", price: 11_000, original: 14_000, rating: 4.6, reviews: 412, tags: ["생활", "듣기"], art: [.yajirushi, .maru]),
  ]

  /// 알림 — 시각은 `now` 에서 거꾸로(20분 · 5시간 · 30시간 · 72시간 전)
  nonisolated static func sampleNotices(now: Date) -> [DemoNotice] {
    [
      DemoNotice(id: "n1", title: "오늘의 복습 시간이에요", body: "어제 배운 「お疲れさまです」를 다시 들어 볼까요?", date: now.addingTimeInterval(-60 * 20), read: false),
      DemoNotice(id: "n2", title: "새 클래스가 열렸어요", body: "「아르바이트 면접」 클래스를 20% 할인으로 만나 보세요.", date: now.addingTimeInterval(-60 * 60 * 5), read: false),
      DemoNotice(id: "n3", title: "7일 연속 학습!", body: "꾸준히 하고 있어요. 하나마루 도장을 받았어요.", date: now.addingTimeInterval(-60 * 60 * 30), read: true),
      DemoNotice(id: "n4", title: "결제가 끝났어요", body: "「편의점에서 쓰는 한마디」 1개월 수강을 시작했어요.", date: now.addingTimeInterval(-60 * 60 * 72), read: true),
    ]
  }
}

/// 숫자 글자 — 언어 설정과 상관없이 같은 모양(4.8 · 1,204 · 19,000원)
enum DemoFormat {
  static func oneDecimal(_ v: Double) -> String {
    v.formatted(.number.precision(.fractionLength(1)).locale(Locale(identifier: "en_US_POSIX")))
  }

  static func count(_ n: Int) -> String {
    n.formatted(.number.locale(Locale(identifier: "ko-KR")))
  }

  static func won(_ v: Double) -> String {
    "\(Int(v).formatted(.number.locale(Locale(identifier: "ko-KR"))))원"
  }
}
