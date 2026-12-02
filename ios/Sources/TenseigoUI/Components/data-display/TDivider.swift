import SwiftUI

/// 머리카락 같은 구분선(color.border, 1pt). 가로 · 세로, 앞을 비우는 inset, 가운데 글자(또는).
/// 세로는 부모 높이만큼 늘어난다 — HStack 에 넣으면 그 묶음에 `.fixedSize(horizontal: false, vertical: true)` 를 건다.
public struct TDivider: View {
  private let orientation: Axis
  private let label: String?
  private let inset: Bool
  @Environment(\.tenseigo) private var ts

  /// `label` 과 `inset` 은 가로일 때만 쓴다
  public init(orientation: Axis = .horizontal, label: String? = nil, inset: Bool = false) {
    self.orientation = orientation
    self.label = label
    self.inset = inset
  }

  /// 앞에서 비울 거리 — 가로 inset 일 때만(목록에서 글자 시작점부터)
  nonisolated static func leadingInset(orientation: Axis, inset: Bool) -> CGFloat {
    orientation == .horizontal && inset ? TenseigoSpace.s4 : 0
  }

  public var body: some View {
    switch orientation {
    case .vertical:
      line.frame(width: 1).frame(maxHeight: .infinity).accessibilityHidden(true)
    case .horizontal:
      Group {
        if let label {
          // 선은 읽지 않고 가운데 글자만 — 글자 자체가 요소라 「글」로 읽힌다(묶으면 누르는 것처럼 보이는 빈 요소가 된다)
          HStack(spacing: TenseigoSpace.s3) {
            line.frame(height: 1).accessibilityHidden(true)
            Text(label).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textSubtle).fixedSize()
            line.frame(height: 1).accessibilityHidden(true)
          }
        } else {
          line.frame(height: 1).frame(maxWidth: .infinity).accessibilityHidden(true)
        }
      }
      .padding(.leading, Self.leadingInset(orientation: orientation, inset: inset))
    }
  }

  private var line: some View { Rectangle().fill(ts.colors.border) }
}
