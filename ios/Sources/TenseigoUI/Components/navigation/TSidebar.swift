import SwiftUI

/// 옆 메뉴의 항목 하나 — 아이콘 · 이름 · 개수(숫자나 글자 「실패 2」)
public struct TSidebarItem: Identifiable, Sendable {
  /// 개수 색 — danger 는 주의가 필요한 개수(굵게, 위험 색)
  public enum CountTone: Sendable, CaseIterable {
    case `default`, danger
  }

  public let id: String
  public let label: String
  public let icon: TIcon?
  public let count: String?
  public let countTone: CountTone
  /// 아직 쓸 수 없는 메뉴 — 자리만 보이고 누를 수 없다. `hint` 로 이유를 읽어 준다
  public let disabled: Bool
  public let hint: String?

  public init(id: String, label: String, icon: TIcon? = nil, count: String? = nil, countTone: CountTone = .default, disabled: Bool = false, hint: String? = nil) {
    self.id = id
    self.label = label
    self.icon = icon
    self.count = count
    self.countTone = countTone
    self.disabled = disabled
    self.hint = hint
  }

  /// 개수를 숫자로 — 자릿수 쉼표 없이 그대로(「1,240」처럼 꾸미려면 글자로 넘긴다)
  public init(id: String, label: String, icon: TIcon? = nil, count: Int, countTone: CountTone = .default, disabled: Bool = false, hint: String? = nil) {
    self.init(id: id, label: label, icon: icon, count: String(count), countTone: countTone, disabled: disabled, hint: hint)
  }
}

/// 옆 메뉴의 묶음 — 제목(없어도 됨)과 제목 오른쪽 작은 표지
public struct TSidebarSection: Identifiable, Sendable {
  public let id: String
  public let label: String?
  public let badge: String?
  public let items: [TSidebarItem]

  public init(id: String, label: String? = nil, badge: String? = nil, items: [TSidebarItem]) {
    self.id = id
    self.label = label
    self.badge = badge
    self.items = items
  }
}

/// 사이트 · 백오피스(iPad)의 옆 메뉴. 고른 항목은 옅은 강조 바탕 + 강조 글자 — 굵기를 바꾸지 않아 글자 폭이 그대로다.
/// `collapsed` 면 아이콘만 보이는 64 폭 막대가 되고, 이름은 읽기용으로만 남는다.
/// 접고 펼치는 움직임은 막대 안에만 걸린다 — 옆 본문 · 바깥 테두리도 같이 움직이려면 `withAnimation(TenseigoEase.emphasized(TenseigoDuration.slow))` 안에서 `collapsed` 를 바꾼다.
public struct TSidebar: View {
  private let sections: [TSidebarSection]
  private let value: Binding<String?>?
  private let collapsed: Bool
  private let label: String?
  private let onChange: ((String) -> Void)?
  private let header: AnyView?
  private let footer: AnyView?
  @State private var inner: String?
  /// 고른 차례 — 바뀔 때 선택 진동
  @State private var picks = 0
  @Environment(\.tenseigo) private var ts

  /// 제어 — 지금 항목은 부모의 `value`
  public init<H: View, F: View>(
    sections: [TSidebarSection],
    value: Binding<String>,
    collapsed: Bool = false,
    label: String? = nil,
    onChange: ((String) -> Void)? = nil,
    @ViewBuilder header: () -> H = { EmptyView() },
    @ViewBuilder footer: () -> F = { EmptyView() }
  ) {
    let optional = Binding<String?>(get: { value.wrappedValue }, set: { if let v = $0 { value.wrappedValue = v } })
    self.init(sections: sections, value: optional, defaultValue: nil, collapsed: collapsed, label: label, onChange: onChange, header: Self.slot(header()), footer: Self.slot(footer()))
  }

  /// 비제어 — `defaultValue` 로 시작해 누르면 스스로 고른다
  public init<H: View, F: View>(
    sections: [TSidebarSection],
    defaultValue: String? = nil,
    collapsed: Bool = false,
    label: String? = nil,
    onChange: ((String) -> Void)? = nil,
    @ViewBuilder header: () -> H = { EmptyView() },
    @ViewBuilder footer: () -> F = { EmptyView() }
  ) {
    self.init(sections: sections, value: nil, defaultValue: defaultValue, collapsed: collapsed, label: label, onChange: onChange, header: Self.slot(header()), footer: Self.slot(footer()))
  }

  private init(sections: [TSidebarSection], value: Binding<String?>?, defaultValue: String?, collapsed: Bool, label: String?, onChange: ((String) -> Void)?, header: AnyView?, footer: AnyView?) {
    self.sections = sections
    self.value = value
    self.collapsed = collapsed
    self.label = label
    self.onChange = onChange
    self.header = header
    self.footer = footer
    _inner = State(initialValue: defaultValue)
  }

  /// 빈 칸(EmptyView)이면 그리지 않는다
  private static func slot<V: View>(_ view: V) -> AnyView? {
    V.self == EmptyView.self ? nil : AnyView(view)
  }

  /// 폭 — 펼침 240 · 접힘 64
  nonisolated static func width(collapsed: Bool) -> CGFloat {
    collapsed ? TenseigoComponent.Sidebar.collapsedWidth : TenseigoComponent.Sidebar.width
  }

  private var current: String? { value?.wrappedValue ?? inner }

  /// 포인터를 올렸을 때 띄울 이름 — 접혔을 때만(펼치면 이름이 보이므로 빈 글)
  nonisolated static func pointerHelp(_ item: TSidebarItem, collapsed: Bool) -> String {
    collapsed ? item.label : ""
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: TenseigoSpace.s4) {
      if let header {
        header
          .frame(maxWidth: .infinity, alignment: collapsed ? .center : .leading)
          .padding(collapsed ? [] : [.horizontal, .top], TenseigoSpace.s2)
      }
      ScrollView(.vertical) {
        VStack(alignment: .leading, spacing: TenseigoSpace.s4) {
          ForEach(sections) { section in
            VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
              if let title = section.label {
                if collapsed {
                  // 접혀도 묶음 제목은 읽기용 머리글로 남긴다 — 눈에는 보이지 않는다
                  Color.clear.frame(height: 0)
                    .accessibilityElement()
                    .accessibilityLabel(title)
                    .accessibilityAddTraits(.isHeader)
                } else {
                  sectionTitle(title, badge: section.badge)
                }
              }
              ForEach(section.items) { item in row(item) }
            }
          }
        }
      }
      .scrollIndicators(.hidden)
      if let footer {
        footer
          .frame(maxWidth: .infinity, alignment: collapsed ? .center : .leading)
          .padding(.top, TenseigoSpace.s2)
          .overlay(alignment: .top) { Rectangle().fill(ts.colors.border).frame(height: 1) }
      }
    }
    .padding(TenseigoSpace.s2)
    .frame(width: Self.width(collapsed: collapsed))
    .frame(maxHeight: .infinity, alignment: .top)
    // NavigationSplitView 의 sidebar 칸에 두면 칸 폭도 막대 폭에 맞춘다(시스템 기본 폭이면 막대 옆이 빈다)
    .navigationSplitViewColumnWidth(Self.width(collapsed: collapsed))
    .background(ts.colors.surface)
    .clipped()
    .animation(ts.reduceMotion ? nil : TenseigoEase.emphasized(TenseigoDuration.slow), value: collapsed)
    .tenseigoHaptic(.selection, trigger: picks)
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label ?? ts.messages.ui.menu)
  }

  private func sectionTitle(_ title: String, badge: String?) -> some View {
    HStack(spacing: TenseigoSpace.s2) {
      Text(title).tenseigoText(ts.type.caption, weight: .semibold).lineLimit(1)
      if let badge {
        Spacer(minLength: 0)
        Text(badge)
          .tenseigoText(ts.type.caption, weight: .semibold)
          .padding(.horizontal, TenseigoSpace.s2)
          .overlay(Capsule().strokeBorder(ts.colors.borderStrong, lineWidth: 1))
      }
    }
    .foregroundStyle(ts.colors.textSubtle)
    .padding(.horizontal, TenseigoSpace.s3)
    .padding(.bottom, TenseigoSpace.s1)
    .accessibilityAddTraits(.isHeader)
  }

  private func row(_ item: TSidebarItem) -> some View {
    let selected = item.id == current
    let shape = RoundedRectangle(cornerRadius: TenseigoRadius.md)
    return Button {
      guard item.id != current else { return }
      if value == nil { inner = item.id } else { value?.wrappedValue = item.id }
      picks += 1
      onChange?(item.id)
    } label: {
      HStack(spacing: 0) {
        // 아이콘 칸은 접힌 막대의 안쪽 폭(48)과 같아서, 접고 펼쳐도 아이콘이 제자리에 있다
        (item.icon?.size(.md)).frame(width: TenseigoSpace.s12)
        if !collapsed {
          Text(item.label).tenseigoText(ts.type.label).lineLimit(1).truncationMode(.tail)
            .frame(maxWidth: .infinity, alignment: .leading)
          if let count = item.count {
            Text(count)
              .monospacedDigit()
              .tenseigoText(ts.type.caption, weight: item.countTone == .danger ? .bold : nil)
              .foregroundStyle(item.countTone == .danger ? ts.colors.danger : ts.colors.textSubtle)
          }
        }
      }
      .padding(.trailing, collapsed ? 0 : TenseigoSpace.s3)
      .frame(minHeight: TenseigoComponent.Sidebar.itemHeight)
      .frame(maxWidth: .infinity, alignment: .leading)
      .background { if selected { shape.fill(ts.colors.accentSoft) } }
      .contentShape(shape)
    }
    .buttonStyle(TPressStyle(shape: shape))
    .foregroundStyle(item.disabled ? ts.colors.textSubtle : selected ? ts.colors.accentStrong : ts.colors.textMuted)
    .animation(TenseigoEase.standard(TenseigoDuration.fast), value: selected)
    .disabled(item.disabled)
    .opacity(item.disabled ? TenseigoState.disabled : 1)
    .tenseigoFocusRing(cornerRadius: TenseigoRadius.md)
    // 접힌 막대는 아이콘만 보여 포인터를 올리면 이름을 띄운다
    .help(Self.pointerHelp(item, collapsed: collapsed))
    // 접혀도 이름 · 개수를 읽는다
    .accessibilityLabel([item.label, item.count].compactMap(\.self).joined(separator: ", "))
    .accessibilityHint(item.hint ?? "")
    .accessibilityAddTraits(selected ? .isSelected : [])
  }
}
