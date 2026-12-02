import SwiftUI

/// 쪽 넘기기 — 처음 · 끝은 늘 보이고 가운데를 「…」로 줄이되 칸 수가 언제나 같아, 쪽을 옮겨도 버튼들이 제자리에 있다.
/// 좁은 곳은 `variant: .compact` 의 「3 / 12」. 앱 목록은 보통 무한 스크롤이라 쪽 넘기기는 백오피스 · 긴 결과 화면에서.
public struct TPagination: View {
  public enum Variant: Sendable, CaseIterable {
    case pages, compact
  }

  /// 칸 하나 — 쪽 번호 또는 줄임(앞 · 뒤)
  enum Slot: Hashable {
    case page(Int)
    case start, end
  }

  private let page: Binding<Int>?
  private let pageCount: Int
  private let siblings: Int
  private let variant: Variant
  private let label: String?
  private let onChange: ((Int) -> Void)?
  @State private var inner: Int
  /// 번호 줄이 칸보다 넓어 굴러가는 중인가
  @State private var rowOverflows = false
  @Environment(\.tenseigo) private var ts

  /// 제어 — 지금 쪽(1부터)은 부모의 `page`. `siblings` 는 지금 쪽 양옆 번호 수(칸 수 = siblings × 2 + 5)
  public init(page: Binding<Int>, pageCount: Int, siblings: Int = 1, variant: Variant = .pages, label: String? = nil, onChange: ((Int) -> Void)? = nil) {
    self.page = page
    self.pageCount = pageCount
    self.siblings = Self.clampSiblings(siblings)
    self.variant = variant
    self.label = label
    self.onChange = onChange
    _inner = State(initialValue: 1)
  }

  /// 비제어 — `defaultPage` 로 시작해 스스로 옮긴다
  public init(defaultPage: Int = 1, pageCount: Int, siblings: Int = 1, variant: Variant = .pages, label: String? = nil, onChange: ((Int) -> Void)? = nil) {
    page = nil
    self.pageCount = pageCount
    self.siblings = Self.clampSiblings(siblings)
    self.variant = variant
    self.label = label
    self.onChange = onChange
    _inner = State(initialValue: defaultPage)
  }

  /// 양옆 번호 수 상한 — 칸 수가 화면을 넘지 않게
  nonisolated static let maxSiblings = 5 // tokens-only: 지금 쪽 양옆에 둘 번호 수 상한

  /// 0 ~ maxSiblings 로 — 음수면 범위가 거꾸로 되어, 아주 크면 칸 셈이 넘쳐 앱이 죽는다
  nonisolated static func clampSiblings(_ s: Int) -> Int {
    Swift.min(Swift.max(0, s), maxSiblings)
  }

  /// 보여 줄 칸 — 웹 paginationRange 와 같다. 쪽이 많으면 처음 · 끝은 늘 두고 가운데를 줄이되 칸 수는 siblings × 2 + 5 로 같다
  nonisolated static func range(page: Int, count: Int, siblings rawSiblings: Int = 1) -> [Slot] {
    let siblings = clampSiblings(rawSiblings)
    let slots = siblings * 2 + 5
    if count <= slots { return (1...max(1, count)).map(Slot.page) }
    let p = min(max(1, page), count)
    let edge = siblings * 2 + 3
    if p <= edge - siblings { return (1...edge).map(Slot.page) + [.end, .page(count)] }
    if p > count - edge + siblings + 1 { return [.page(1), .start] + ((count - edge + 1)...count).map(Slot.page) }
    return [.page(1), .start] + ((p - siblings)...(p + siblings)).map(Slot.page) + [.end, .page(count)]
  }

  private var count: Int { max(1, pageCount) }
  private var current: Int { min(max(1, page?.wrappedValue ?? inner), count) }

  private func go(_ n: Int) {
    let next = min(max(1, n), count)
    guard next != current else { return }
    if let page { page.wrappedValue = next } else { inner = next }
    onChange?(next)
  }

  public var body: some View {
    let ui = ts.messages.ui
    let p = current
    HStack(spacing: TenseigoSpace.s1) {
      TIconButton(ui.prevPage, icon: .chevronLeft) { go(p - 1) }.disabled(p <= 1)
      switch variant {
      case .compact:
        (Text(String(p)) + Text(" / \(count)").foregroundStyle(ts.colors.textSubtle))
          .monospacedDigit()
          .tenseigoText(ts.type.label)
          .foregroundStyle(ts.colors.text)
          .frame(minWidth: TenseigoSpace.s16)
          .padding(.horizontal, TenseigoSpace.s2)
          .accessibilityLabel(TenseigoMessages.fill(ui.pageN, ["n": p]))
          .accessibilityValue(Self.compactValue(page: p, count: count))
          .accessibilityAddTraits(.updatesFrequently)
      case .pages:
        pageRow(p)
      }
      TIconButton(ui.nextPage, icon: .chevronRight) { go(p + 1) }.disabled(p >= count)
    }
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label ?? ui.pageNav)
    // 압축형은 숫자 버튼이 없어 바뀐 쪽을 알린다
    .onChange(of: p) { _, now in
      if variant == .compact { AccessibilityNotification.Announcement(Self.compactValue(page: now, count: count)).post() }
    }
  }

  /// 번호 줄 — 칸이 모자라면 이 줄만 가로로 굴러가고 이전 · 다음은 늘 보인다(웹 overflow-x-auto). 지금 쪽이 늘 보이게 굴린다
  private func pageRow(_ p: Int) -> some View {
    let slots = Self.range(page: p, count: count, siblings: siblings)
    // 굴림 칸이 남는 폭을 다 차지하지 않게 내용 폭으로, 화살표가 먼저 자리를 갖게 우선순위는 낮게
    return ContentWidthLayout {
      ScrollViewReader { proxy in
        ScrollView(.horizontal, showsIndicators: false) {
          HStack(spacing: TenseigoSpace.s1) {
            // 칸 순서로 그린다 — 쪽을 옮겨도 칸은 제자리에 있고 숫자만 바뀐다
            ForEach(Array(slots.enumerated()), id: \.offset) { i, slot in
              Group {
                switch slot {
                case .page(let n): pageButton(n, current: n == p)
                case .start, .end:
                  Text(verbatim: "…")
                    .tenseigoText(ts.type.label)
                    .foregroundStyle(ts.colors.textSubtle)
                    .frame(minWidth: TenseigoComponent.Pagination.item, minHeight: TenseigoComponent.Pagination.item)
                    .accessibilityHidden(true)
                }
              }
              .id(i)
            }
          }
          // 굴림 칸 안에 위아래 space.1 을 두고 밖에서 되돌린다 — 자리는 그대로인데 넓힌 누르는 영역(44) · 포커스 고리가 칸 밖에서 잘리지 않는다
          .padding(.vertical, TenseigoSpace.s1)
        }
        .scrollBounceBehavior(.basedOnSize, axes: .horizontal)
        .scrollClipDisabled()
        .onScrollGeometryChange(for: Bool.self) { TTabsRules.overflows(content: $0.contentSize.width, container: $0.containerSize.width) } action: { _, now in rowOverflows = now }
        // 넘치면 가로는 자르고(양옆 화살표 밑으로 번호가 비치지 않게), 다 들어가면 첫 · 끝 칸 고리까지 보이게 넓힌다
        .mask { Rectangle().padding(.horizontal, rowOverflows ? 0 : -TenseigoSpace.s1) }
        .padding(.vertical, -TenseigoSpace.s1)
        .onAppear { if let i = Self.slotIndex(page: p, in: slots) { proxy.scrollTo(i, anchor: .center) } }
        .onChange(of: p) { _, now in
          guard let i = Self.slotIndex(page: now, in: Self.range(page: now, count: count, siblings: siblings)) else { return }
          withAnimation(TenseigoEase.standard(TenseigoDuration.base)) { proxy.scrollTo(i, anchor: .center) }
        }
      }
    }
    .layoutPriority(-1)
  }

  /// 지금 쪽이 놓인 칸 번호 — 번호 줄을 그 칸으로 굴린다
  nonisolated static func slotIndex(page: Int, in slots: [Slot]) -> Int? {
    slots.firstIndex(of: .page(page))
  }

  /// 압축형이 읽는 값 — 보이는 그대로 「3 / 12」
  nonisolated static func compactValue(page: Int, count: Int) -> String {
    "\(page) / \(count)"
  }

  private func pageButton(_ n: Int, current: Bool) -> some View {
    let shape = RoundedRectangle(cornerRadius: TenseigoRadius.md)
    return Button { go(n) } label: {
      Text(String(n))
        .monospacedDigit()
        .tenseigoText(ts.type.label)
        .padding(.horizontal, TenseigoSpace.s1)
        .frame(minWidth: TenseigoComponent.Pagination.item, minHeight: TenseigoComponent.Pagination.item)
        .background { if current { shape.fill(ts.colors.primary) } }
        .contentShape(shape)
    }
    .buttonStyle(TPressStyle(shape: shape))
    .foregroundStyle(current ? ts.colors.onPrimary : ts.colors.text)
    .animation(TenseigoEase.standard(TenseigoDuration.fast), value: current)
    .tenseigoFocusRing(cornerRadius: TenseigoRadius.md)
    .tenseigoHitArea()
    .accessibilityLabel(TenseigoMessages.fill(ts.messages.ui.pageN, ["n": n]))
    .accessibilityAddTraits(current ? .isSelected : [])
  }
}

/// 가로 굴림 칸이 남는 폭을 다 차지하지 않게 — 내용이 들어가면 내용 폭, 넘치면 주어진 폭까지만
struct ContentWidthLayout: Layout {
  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    guard let child = subviews.first else { return .zero }
    let width = Self.width(proposed: proposal.width, ideal: child.sizeThatFits(.unspecified).width)
    return child.sizeThatFits(ProposedViewSize(width: width, height: proposal.height))
  }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    subviews.first?.place(at: bounds.origin, proposal: ProposedViewSize(bounds.size))
  }

  nonisolated static func width(proposed: CGFloat?, ideal: CGFloat) -> CGFloat {
    proposed.map { Swift.min($0, ideal) } ?? ideal
  }
}
