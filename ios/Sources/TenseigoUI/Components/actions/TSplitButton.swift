import SwiftUI

/// 주요 버튼 + 붙은 화살표 버튼(「저장 ▾」). 화살표를 누르면 다른 동작 메뉴(TMenu)가 열린다. 두 버튼은 맞닿은 모서리를 편다.
/// 채운 버튼(primary · danger)은 1pt 틈으로 둘을 나누고, 테두리 버튼(secondary)은 테두리를 한 줄로 겹친다. 끄려면 `.disabled(true)`.
public struct TSplitButton: View {
  private let title: String
  private let variant: TButton.Variant
  private let size: TButton.Size
  private let loading: Bool
  private let menuLabel: String?
  private let menuDisabled: Bool
  private let items: [TMenuEntry]
  private let onSelect: (String) -> Void
  private let action: () -> Void
  @State private var groupSize: CGSize = .zero
  @Environment(\.tenseigo) private var ts
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize

  /// `menuLabel` 은 화살표 버튼과 메뉴의 읽어 주는 이름(기본 「더 보기」 — 「저장 방법」처럼 주기를 권한다). `menuDisabled` 는 화살표만 막는다
  public init(_ title: String, variant: TButton.Variant = .primary, size: TButton.Size = .md, loading: Bool = false, menuLabel: String? = nil, menuDisabled: Bool = false, items: [TMenuEntry], onSelect: @escaping (String) -> Void, action: @escaping () -> Void) {
    self.title = title
    self.variant = variant
    self.size = size
    self.loading = loading
    self.menuLabel = menuLabel
    self.menuDisabled = menuDisabled
    self.items = items
    self.onSelect = onSelect
    self.action = action
  }

  public var body: some View {
    let label = menuLabel ?? ts.messages.ui.more
    HStack(spacing: Self.spacing(variant)) {
      TButton(title, variant: variant, size: size, loading: loading, action: action)
      Group {
        if loading {
          // 로딩 중에는 메뉴 대신 동작 없는 같은 모양 — 흐리지 않고(한쪽만 흐리면 두 덩어리로 보인다), VoiceOver 로도 메뉴가 열리지 않게
          Button {} label: { arrow }
            .buttonStyle(arrowStyle)
            .accessibilityLabel(label)
            .accessibilityValue(ts.messages.ui.loading)
        } else {
          TMenu(label: label, items: items, onSelect: onSelect) { toggle in
            Button(action: toggle) { arrow }
              .buttonStyle(arrowStyle)
              .accessibilityLabel(label)
          }
        }
      }
      .disabled(menuDisabled)
    }
    // 두 버튼이 묶음 안 제 자리를 재어 맞닿은 모서리를 편다(TButtonGroup 붙인 묶음과 같은 방법)
    .environment(\.tButtonGroupSlot, TButtonGroupSlot(fill: false, attached: .horizontal, groupSize: groupSize))
    .coordinateSpace(.named(TButtonGroupSlot.space))
    .onGeometryChange(for: CGSize.self) { $0.size } action: { groupSize = $0 }
    // 큰 글자(AX 크기)에서는 폭을 묶지 않아 화면 밖으로 넘치지 않고 제목 끝을 줄인다(길게 눌러 크게 보기)
    .fixedSize(horizontal: Self.fixesWidth(dynamicTypeSize), vertical: true)
    .accessibilityElement(children: .contain)
  }

  /// 화살표 — 버튼 크기의 아이콘(sm 은 작게)
  private var arrow: some View { TIcon(.chevronDown, size: TButton.iconSize(size)) }

  /// 화살표 칸 — 좌우 여백 space.2(웹 px-2)로 좁게
  private var arrowStyle: TButtonStyle {
    var style = TButtonStyle(variant, size: size)
    style.paddingX = TenseigoSpace.s2
    return style
  }

  /// 제 폭으로 묶는가 — 기본 글자 크기에서는 늘 제 폭, AX 크기에서는 받은 폭 안에서
  nonisolated static func fixesWidth(_ size: DynamicTypeSize) -> Bool {
    !size.isAccessibilitySize
  }

  /// 채운 버튼은 1pt 틈, 테두리 버튼은 테두리 1pt 를 겹친다
  nonisolated static func spacing(_ variant: TButton.Variant) -> CGFloat {
    variant == .secondary ? -1 : 1
  }
}
