import SwiftUI

/// 글의 제목 목록(목차). 읽고 있는 절은 옅은 강조 바탕 + 강조 글자(굵기는 그대로 — 글자 폭이 안 바뀐다).
/// 누르면 `onSelect(id)` — 앱은 `ScrollViewReader` 로 그 제목까지 옮기고, 지금 절(`current`)은 `onScrollGeometryChange` 등으로 정해 넘긴다.
/// 앱에서는 문법 메모 · 도움말처럼 긴 글에만 쓴다.
public struct TTableOfContents: View {
  /// sidebar: 글 옆에 붙어 따라옴 · inline: 글 맨 앞 상자(surface2)
  public enum Variant: Sendable, CaseIterable {
    case sidebar, inline
  }

  /// 목차 한 줄 — 제목의 id(스크롤 대상 .id 와 같은 값)와 글, 단계(2 = 절, 3 = 한 칸 들여 쓴 작은 절)
  public struct Item: Identifiable, Sendable {
    public let id: String
    public let label: String
    public let level: Int

    public init(id: String, label: String, level: Int = 2) {
      self.id = id
      self.label = label
      self.level = level
    }
  }

  private let items: [Item]
  private let current: String?
  private let variant: Variant
  private let label: String?
  private let onSelect: (String) -> Void
  @Environment(\.tenseigo) private var ts

  public init(items: [Item], current: String? = nil, variant: Variant = .sidebar, label: String? = nil, onSelect: @escaping (String) -> Void) {
    self.items = items
    self.current = current
    self.variant = variant
    self.label = label
    self.onSelect = onSelect
  }

  /// 왼쪽 들여쓰기 — 절은 space.3, 작은 절(3 단계 이하)은 space.6
  nonisolated static func indent(level: Int) -> CGFloat {
    level > 2 ? TenseigoSpace.s6 : TenseigoSpace.s3
  }

  public var body: some View {
    let name = label ?? ts.messages.ui.tocLabel
    VStack(alignment: .leading, spacing: 0) {
      Text(name)
        .tenseigoText(ts.type.caption, weight: .semibold)
        .foregroundStyle(ts.colors.textMuted)
        .padding(.bottom, TenseigoSpace.s2)
        .accessibilityHidden(true)
      ForEach(items) { item in row(item) }
    }
    .padding(variant == .inline ? TenseigoSpace.s4 : 0)
    .background { if variant == .inline { RoundedRectangle(cornerRadius: TenseigoRadius.lg).fill(ts.colors.surface2) } }
    .accessibilityElement(children: .contain)
    .accessibilityLabel(name)
  }

  private func row(_ item: Item) -> some View {
    let selected = item.id == current
    let shape = RoundedRectangle(cornerRadius: TenseigoRadius.md)
    return Button { onSelect(item.id) } label: {
      Text(item.label)
        .tenseigoText(ts.type.caption)
        .multilineTextAlignment(.leading)
        .padding(.leading, Self.indent(level: item.level))
        .padding(.trailing, TenseigoSpace.s2)
        .frame(maxWidth: .infinity, minHeight: TenseigoSize.touch, alignment: .leading)
        .background { if selected { shape.fill(ts.colors.accentSoft) } }
        .contentShape(shape)
    }
    .buttonStyle(TocRowStyle())
    .foregroundStyle(selected ? ts.colors.accentStrong : ts.colors.textMuted)
    .animation(TenseigoEase.standard(TenseigoDuration.fast), value: selected)
    .tenseigoFocusRing(cornerRadius: TenseigoRadius.md)
    .accessibilityRemoveTraits(.isButton)
    .accessibilityAddTraits(.isLink)
    .accessibilityAddTraits(selected ? .isSelected : [])
  }
}

/// 목차 줄은 링크라 누름 모양 없이 — 색만 바뀐다
private struct TocRowStyle: ButtonStyle {
  func makeBody(configuration: Configuration) -> some View { configuration.label }
}
