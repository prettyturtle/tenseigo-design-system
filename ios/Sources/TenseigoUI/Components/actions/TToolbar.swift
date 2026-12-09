import SwiftUI

/// 도구 막대에서 자리가 모자라면 「더 보기」 메뉴로 옮겨 가는 칸 — 막대에서는 아이콘 버튼으로, 메뉴에서는 이름 · 아이콘으로 보인다
public struct TToolbarItem: Identifiable {
  public let value: String
  public let label: String
  public let icon: TIcon?
  public let danger: Bool
  public let disabled: Bool
  let action: () -> Void

  public var id: String { value }

  /// `action` 은 막대의 칸을 누르거나 메뉴에서 골랐을 때 — 같은 일
  public init(value: String, label: String, icon: TIcon? = nil, danger: Bool = false, disabled: Bool = false, action: @escaping () -> Void) {
    self.value = value
    self.label = label
    self.icon = icon
    self.danger = danger
    self.disabled = disabled
    self.action = action
  }
}

/// 도구 막대 — 겉모양은 따로 없고 버튼 · 묶음 · 구분선(TDivider(orientation: .vertical))을 그대로 늘어놓는다.
/// 가로 막대는 한 줄에 안 들어가면 다음 줄로 넘어간다. `overflow` 를 주면 한 줄을 지키고 뒤에서부터 「더 보기」 메뉴로 옮긴다.
/// 읽기 프로그램은 막대 이름 아래에서 칸을 하나씩 읽는다.
/// 가로 막대는 폭에 맞는 모양을 고르느라 `content` 를 여러 벌 그려 두고, 폭이 바뀌면(회전 · 창 크기) 다른 벌로 바뀐다 —
/// `content` 안 부품이 스스로 든 상태(@State · 비제어 TIconButton 토글)는 그때 처음으로 돌아가므로, 켜짐 · 고름은 앱의 바인딩으로 넘긴다.
// hako-debt: ViewThatFits 로 벌을 고른다. 칸 상태가 남아야 하는 막대가 생기면 넘침 칸 수를 Layout 이 정하고 「더 보기」 목록은 잰 값으로 만드는 한 벌 배치로
public struct TToolbar<Content: View>: View {
  /// 칸 사이 — xs: space.1(아이콘 버튼끼리) · sm: space.2(글자 버튼끼리)
  public enum Gap: Sendable, CaseIterable {
    case xs, sm
  }

  private let label: String
  private let orientation: Axis
  private let gap: Gap
  private let overflow: [TToolbarItem]
  private let content: Content
  @Environment(\.tenseigo) private var ts

  /// `label` 은 읽어 주는 막대 이름(예: 글자 서식) — 도구 막대는 이름이 꼭 있어야 한다
  public init(label: String, orientation: Axis = .horizontal, gap: Gap = .xs, overflow: [TToolbarItem] = [], @ViewBuilder content: () -> Content) {
    self.label = label
    self.orientation = orientation
    self.gap = gap
    self.overflow = overflow
    self.content = content()
  }

  public var body: some View {
    let spacing = gap == .xs ? TenseigoSpace.s1 : TenseigoSpace.s2
    Group {
      if orientation == .vertical {
        VStack(alignment: .leading, spacing: spacing) {
          content
          ForEach(overflow) { cell($0) }
        }
        .fixedSize(horizontal: true, vertical: false)
      } else if overflow.isEmpty {
        // 한 줄에 들어가면 줄 높이로(세로 구분선이 늘어나게), 아니면 다음 줄로
        ViewThatFits(in: .horizontal) {
          HStack(spacing: spacing) { content }.fixedSize()
          TFlowLayout(spacing: spacing) { content }
        }
      } else {
        // 들어가는 만큼 막대에 두고 나머지는 「더 보기」 — 많이 남기는 것부터 맞춰 본다
        ViewThatFits(in: .horizontal) {
          ForEach(Self.keptCounts(overflow.count), id: \.self) { kept in
            HStack(spacing: spacing) {
              content
              ForEach(overflow.prefix(kept)) { cell($0) }
              if kept < overflow.count { more(Array(overflow.dropFirst(kept))) }
            }
            .fixedSize()
          }
        }
      }
    }
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label)
  }

  /// 아이콘이 있으면 아이콘 버튼, 없으면 글자 버튼 — 아이콘 자리에 빈 동그라미를 그리지 않는다
  @ViewBuilder private func cell(_ item: TToolbarItem) -> some View {
    if let icon = item.icon {
      TIconButton(item.label, icon: icon, variant: .ghost, action: item.action)
        .disabled(item.disabled)
    } else {
      TButton(item.label, variant: .ghost, size: .sm, action: item.action)
        .disabled(item.disabled)
    }
  }

  private func more(_ moved: [TToolbarItem]) -> some View {
    let t = ts.messages.ui
    return TMenu(
      label: t.more,
      items: moved.map { .item(value: $0.value, label: $0.label, icon: $0.icon, danger: $0.danger, disabled: $0.disabled) },
      onSelect: { v in moved.first { $0.value == v }?.action() }
    ) { toggle in
      TIconButton(t.more, icon: TIcon(.ellipsis), variant: .ghost, action: toggle)
    }
  }

  /// 막대에 남길 넘침 칸 수의 후보 — 모두(더 보기 없음)부터 하나도 없음까지
  nonisolated static func keptCounts(_ n: Int) -> [Int] {
    Array((0...n).reversed())
  }
}
