import SwiftUI

/// 알림 하나 — 제목 · 본문 · 온 때 · 읽음 · 왼쪽 동그라미 아이콘(기본 종)
public struct TNotificationItem: Identifiable, Sendable, Equatable {
  public let id: String
  public let title: String
  public let body: String?
  /// 알림이 온 때
  public let date: Date
  public let read: Bool
  public let icon: TIcon?

  public init(id: String, title: String, body: String? = nil, date: Date, read: Bool = false, icon: TIcon? = nil) {
    self.id = id
    self.title = title
    self.body = body
    self.date = date
    self.read = read
    self.icon = icon
  }
}

/// 종 버튼 + 읽지 않은 수 배지. 누르면 아래 시트에 알림 목록 — 아이콘 · 제목 · 본문 · 온 때 · 읽지 않음 점.
/// 아이패드처럼 넓은 화면(가로 regular)에서는 종 아래 팝오버로 뜬다(웹과 같은 패널, 목록이 길면 창 높이의 60% 에서 구른다) — 열린 채 화면 폭이 바뀌어도 닫힐 때까지 연 모양을 지킨다.
/// 하나씩 · 모두 읽음 표시, 빈 목록 안내, 목록 아래 더 불러오기 자리가 있다. 읽음 상태는 부르는 쪽이 items 로 내려 준다.
public struct TNotificationCenter: View {
  private let items: [TNotificationItem]
  private let onSelect: ((TNotificationItem) -> Void)?
  private let onMarkRead: ((String) -> Void)?
  private let onMarkAllRead: (() -> Void)?
  private let timeZone: TimeZone
  private let emptyTitle: String?
  private let emptyDescription: String?
  private let external: Binding<Bool>?
  private let loadMore: AnyView?
  @State private var own = false
  /// 열 때 고른 모양(팝오버인지) — 닫힐 때까지 지킨다
  @State private var frozen: Bool?
  @Environment(\.tenseigo) private var ts
  @Environment(\.horizontalSizeClass) private var sizeClass

  /// `onSelect` 는 알림을 눌렀을 때 — 시트를 먼저 닫은 뒤 부르고(그 알림의 화면으로 옮겨 가도 시트가 위에 남지 않게), 읽지 않은 알림이면 `onMarkRead` 도 같이 부른다. `onMarkRead` · `onMarkAllRead` 가 없으면 그 버튼이 없다.
  /// `isPresented` 를 주면 열림을 앱이 가진다
  public init(items: [TNotificationItem], onSelect: ((TNotificationItem) -> Void)? = nil, onMarkRead: ((String) -> Void)? = nil, onMarkAllRead: (() -> Void)? = nil, timeZone: TimeZone = TRelativeTime.seoul, emptyTitle: String? = nil, emptyDescription: String? = nil, isPresented: Binding<Bool>? = nil) {
    self.init(items: items, onSelect: onSelect, onMarkRead: onMarkRead, onMarkAllRead: onMarkAllRead, timeZone: timeZone, emptyTitle: emptyTitle, emptyDescription: emptyDescription, isPresented: isPresented, loadMore: nil)
  }

  /// `loadMore` 는 목록 아래 자리 — 「더 보기」 버튼이나 불러오는 중 표시
  public init(items: [TNotificationItem], onSelect: ((TNotificationItem) -> Void)? = nil, onMarkRead: ((String) -> Void)? = nil, onMarkAllRead: (() -> Void)? = nil, timeZone: TimeZone = TRelativeTime.seoul, emptyTitle: String? = nil, emptyDescription: String? = nil, isPresented: Binding<Bool>? = nil, @ViewBuilder loadMore: () -> some View) {
    self.init(items: items, onSelect: onSelect, onMarkRead: onMarkRead, onMarkAllRead: onMarkAllRead, timeZone: timeZone, emptyTitle: emptyTitle, emptyDescription: emptyDescription, isPresented: isPresented, loadMore: AnyView(loadMore()))
  }

  private init(items: [TNotificationItem], onSelect: ((TNotificationItem) -> Void)?, onMarkRead: ((String) -> Void)?, onMarkAllRead: (() -> Void)?, timeZone: TimeZone, emptyTitle: String?, emptyDescription: String?, isPresented: Binding<Bool>?, loadMore: AnyView?) {
    self.items = items
    self.onSelect = onSelect
    self.onMarkRead = onMarkRead
    self.onMarkAllRead = onMarkAllRead
    self.timeZone = timeZone
    self.emptyTitle = emptyTitle
    self.emptyDescription = emptyDescription
    external = isPresented
    self.loadMore = loadMore
  }

  private var open: Binding<Bool> { external ?? $own }

  public var body: some View {
    let t = ts.messages.ui
    let unread = Self.unreadCount(items)
    let popover = ActionSheetModifier.usesPopover(adapts: true, contained: false, regular: sizeClass == .regular, frozen: frozen)
    TIconButton(Self.buttonLabel(unread: unread, text: t), icon: .bell, variant: .ghost) { open.wrappedValue = true }
      .tIndicator(count: unread, label: TenseigoMessages.fill(t.notificationsUnreadCount, ["n": unread]))
      .tSheet(isPresented: ActionSheetModifier.gate(open, open: !popover), title: t.notifications) { panel(unread: unread) }
      .background {
        PanelPopover(isPresented: ActionSheetModifier.gate(open, open: popover), placement: .bottom, align: .end) { maxWidth, windowHeight in
          AnyView(popoverPanel(unread: unread, width: maxWidth, windowHeight: windowHeight))
        }
        .accessibilityHidden(true)
      }
      .onChange(of: open.wrappedValue, initial: true) { _, now in
        frozen = now ? ActionSheetModifier.usesPopover(adapts: true, contained: false, regular: sizeClass == .regular, frozen: frozen) : nil
      }
  }

  /// 넓은 화면의 팝오버 — 웹 패널처럼 폭은 popover.maxWidth, 머리 「알림」, 목록이 길면 그 칸만 구른다
  private func popoverPanel(unread: Int, width: CGFloat, windowHeight: CGFloat) -> some View {
    VStack(alignment: .leading, spacing: 0) {
      Text(ts.messages.ui.notifications).tenseigoText(ts.type.label).foregroundStyle(ts.colors.text)
        .accessibilityAddTraits(.isHeader)
        .padding(.horizontal, TenseigoSpace.s4)
        .padding(.top, TenseigoSpace.s3)
      ScrollView {
        panel(unread: unread).padding(TenseigoSpace.s4)
      }
      .scrollBounceBehavior(.basedOnSize)
      .frame(maxHeight: Self.listMaxHeight(window: windowHeight))
      .fixedSize(horizontal: false, vertical: true)
    }
    .frame(width: width)
    .accessibilityElement(children: .contain)
    .accessibilityLabel(ts.messages.ui.notifications)
  }

  /// 팝오버 목록의 높이 상한 — 웹 max-h-[60dvh]
  // hako-debt: 패널 최대 높이 토큰이 없어 웹처럼 창 높이의 60% 로 둔다, 토큰이 생기면 바꾼다
  nonisolated static func listMaxHeight(window: CGFloat) -> CGFloat {
    window.isFinite ? window * 0.6 : .infinity // tokens-only: 웹 NotificationCenter 의 max-h-[60dvh]
  }

  @ViewBuilder
  private func panel(unread: Int) -> some View {
    let t = ts.messages.ui
    VStack(alignment: .leading, spacing: 0) {
      if let onMarkAllRead {
        HStack {
          Spacer(minLength: 0)
          TButton(t.notificationMarkAllRead, variant: .ghost, size: .sm, action: onMarkAllRead)
            .disabled(unread == 0)
        }
        .padding(.bottom, TenseigoSpace.s2)
      }
      if items.isEmpty {
        TEmptyState(icon: TIcon(.bell), title: emptyTitle ?? t.notificationsEmpty, description: emptyDescription ?? t.notificationsEmptyDescription, size: .sm)
      } else {
        TList(variant: .plain) {
          ForEach(items) { item in row(item) }
        }
      }
      if let loadMore {
        loadMore
          .frame(maxWidth: .infinity)
          .padding(.top, TenseigoSpace.s2)
      }
    }
  }

  private func row(_ item: TNotificationItem) -> some View {
    let t = ts.messages.ui
    return TListItem(item.title) {
      VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
        if let body = item.body { Text(body).lineLimit(2) }
        TRelativeTime(date: item.date, timeZone: timeZone)
          .tenseigoText(ts.type.caption)
          .foregroundStyle(ts.colors.textSubtle)
      }
    } leading: {
      (item.icon ?? TIcon(.bell)).size(.sm)
        .frame(width: TenseigoSpace.s8, height: TenseigoSpace.s8)
        .background(ts.colors.surface2, in: Circle())
        .accessibilityHidden(true)
    } trailingAction: {
      // 폭을 늘 잡아 둔다 — 읽음으로 바뀌어 점 · 버튼이 빠져도 글이 다시 흐르지 않는다
      VStack(spacing: TenseigoSpace.s2) {
        if !item.read {
          TBadge.dot(label: t.notificationUnread)
          if let onMarkRead {
            TIconButton(TenseigoMessages.fill(t.notificationMarkRead, ["title": item.title]), icon: .check, size: .sm) { onMarkRead(item.id) }
          }
        }
      }
      .frame(width: TenseigoComponent.IconButton.sizeSm)
    } action: {
      select(item)
    }
  }

  private func select(_ item: TNotificationItem) {
    for step in Self.selectSteps(item) {
      switch step {
      case .close: open.wrappedValue = false
      case .markRead(let id): onMarkRead?(id)
      case .select: onSelect?(item)
      }
    }
  }

  /// 알림을 눌렀을 때 차례 — 시트 닫기 → (읽지 않았으면) 읽음 표시 → 부르는 쪽에 알림
  enum SelectStep: Equatable {
    case close, markRead(String), select
  }

  nonisolated static func selectSteps(_ item: TNotificationItem) -> [SelectStep] {
    item.read ? [.close, .select] : [.close, .markRead(item.id), .select]
  }

  /// 읽지 않은 알림 수 — 웹 `unreadCount`
  nonisolated static func unreadCount(_ items: [TNotificationItem]) -> Int {
    items.reduce(0) { $0 + ($1.read ? 0 : 1) }
  }

  /// 종 버튼 이름 — 「알림, 읽지 않은 알림 n개」, 0 이면 「알림」
  nonisolated static func buttonLabel(unread: Int, text: TenseigoMessages.UI) -> String {
    unread > 0 ? TenseigoMessages.fill(text.notificationsButton, ["n": unread]) : text.notifications
  }
}
