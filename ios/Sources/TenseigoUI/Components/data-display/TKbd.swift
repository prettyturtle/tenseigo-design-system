import SwiftUI

/// 키보드 단축키 표시(⌘ K). 하드웨어 키보드가 있는 화면(iPad)에서만 둔다 — 단축키 등록은 `.keyboardShortcut` 이고,
/// 시스템이 ⌘ 길게 누르기 목록으로 보여 주므로 화면에 그리지 않는 게 기본이다. 같은 일을 하는 버튼이 늘 있어야 한다.
public struct TKbd: View {
  /// 높이 20 · 24(최소값 — 글자 따라 커진다)
  public enum Size: Sendable, CaseIterable {
    case sm, md
  }

  private let keys: [String]
  private let label: String?
  private let size: Size
  @Environment(\.tenseigo) private var ts
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize

  /// `label` 은 기호만 있을 때 읽어 주는 이름(예: Command K)
  public init(keys: [String], label: String? = nil, size: Size = .md) {
    self.keys = keys
    self.label = label
    self.size = size
  }

  /// 키 하나
  public init(_ key: String, label: String? = nil, size: Size = .md) {
    self.init(keys: [key], label: label, size: size)
  }

  /// 키 상자의 최소 변 · 좌우 여백
  nonisolated static func metrics(_ size: Size) -> (side: CGFloat, paddingX: CGFloat) {
    switch size {
    case .sm: (TenseigoSpace.s5, TenseigoSpace.s1)
    case .md: (TenseigoSpace.s6, TenseigoSpace.s2)
    }
  }

  /// 키 줄을 줄 바꿈하는가 — AX 크기에서만
  nonisolated static func wraps(_ size: DynamicTypeSize) -> Bool {
    size.isAccessibilitySize
  }

  public var body: some View {
    let m = Self.metrics(size)
    let shape = RoundedRectangle(cornerRadius: TenseigoRadius.sm)
    let wraps = Self.wraps(dynamicTypeSize)
    // 큰 글자(AX 크기)에서는 키를 다음 줄로 넘기고 키 하나도 폭 안에서 줄인다 — 화면 밖으로 넘치지 않게
    let layout = wraps ? AnyLayout(TFlowLayout(spacing: TenseigoSpace.s1)) : AnyLayout(HStackLayout(spacing: TenseigoSpace.s1))
    layout {
      ForEach(Array(keys.enumerated()), id: \.offset) { _, key in
        Text(key)
          .tenseigoText(ts.type.caption, family: .mono)
          .foregroundStyle(ts.colors.textMuted)
          .lineLimit(1)
          .fixedSize(horizontal: !wraps, vertical: true)
          .padding(.horizontal, m.paddingX)
          .frame(minWidth: m.side, minHeight: m.side)
          .background(ts.colors.surface, in: shape)
          // 테두리 + 아래쪽만 한 겹 더 — 눌리는 키처럼 보이게(웹 inset 그림자 두 겹)
          .overlay(shape.strokeBorder(ts.colors.borderStrong, lineWidth: 1))
          .overlay(alignment: .bottom) { Rectangle().fill(ts.colors.borderStrong).frame(height: 1).padding(.horizontal, TenseigoSpace.s1).padding(.bottom, 1) }
      }
    }
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(label ?? keys.joined(separator: " "))
  }
}
