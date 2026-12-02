import SwiftUI

/// 버튼 묶음 — 떨어진 묶음(간격 space.2, 넘치면 줄바꿈) · 붙인 묶음(맞닿은 모서리를 펴고 테두리를 한 줄로) · 세로 묶음 · 너비 채우기.
/// 묶음 자체는 상태가 없다. 버튼 순서는 세 플랫폼 모두 「취소 왼쪽, 확인 오른쪽」.
public struct TButtonGroup<Content: View>: View {
  private let label: String?
  private let orientation: Axis
  private let attached: Bool
  private let block: Bool
  private let align: TButtonGroupAlign
  private let content: Content

  /// `label` 은 도구 묶음처럼 뜻이 있는 묶음일 때 읽어 주는 이름. `block` 은 부모 너비를 버튼들이 똑같이 나눠 채운다
  public init(label: String? = nil, orientation: Axis = .horizontal, attached: Bool = false, block: Bool = false, align: TButtonGroupAlign = .start, @ViewBuilder content: () -> Content) {
    self.label = label
    self.orientation = orientation
    self.attached = attached
    self.block = block
    self.align = align
    self.content = content()
  }

  public var body: some View {
    grouped
      .accessibilityElement(children: .contain)
      .modifier(GroupName(label: label))
  }

  /// 붙인 묶음은 이웃과 테두리 1pt 를 겹친다
  private var spacing: CGFloat { attached ? -1 : TenseigoSpace.s2 }

  @ViewBuilder private var grouped: some View {
    if orientation == .vertical {
      // 세로는 늘 같은 폭 — 가장 넓은 버튼에 맞추고(fixedSize), block 이면 부모 폭
      VStack(spacing: spacing) { content }
        .modifier(GroupSlot(fill: true, attached: attached ? .vertical : nil))
        .fixedSize(horizontal: !block, vertical: false)
        .frame(maxWidth: block ? .infinity : nil)
    } else if attached || block {
      HStack(spacing: spacing) { content }
        .modifier(GroupSlot(fill: block, attached: attached ? .horizontal : nil))
        .frame(maxWidth: block || align == .center || align == .end ? .infinity : nil, alignment: Alignment(horizontal: align == .end ? .trailing : align == .center ? .center : .leading, vertical: .center))
    } else {
      TFlowLayout(spacing: spacing, alignment: align.row) { content }
        // 바깥 묶음의 자리(붙임 · 채움)가 이 묶음 버튼까지 내려오지 않게 비운다
        .environment(\.tButtonGroupSlot, TButtonGroupSlot())
    }
  }
}

/// 안의 버튼에 묶음 자리를 알린다 — 버튼은 묶음 안 제 위치를 재어 맞닿은 모서리를 편다.
/// 버튼마다 따로 값을 넣지 않는 까닭: Group(subviews:) 로 나눈 버튼에 건 environment 는 버튼 안까지 닿지 않는다(iOS 18)
private struct GroupSlot: ViewModifier {
  let fill: Bool
  let attached: Axis?
  @State private var size: CGSize = .zero

  func body(content: Content) -> some View {
    content
      .environment(\.tButtonGroupSlot, TButtonGroupSlot(fill: fill, attached: attached, groupSize: size))
      .coordinateSpace(.named(TButtonGroupSlot.space))
      .onGeometryChange(for: CGSize.self) { $0.size } action: { size = $0 }
  }
}

/// 가로 묶음의 정렬 — 대화 상자 버튼은 end. 묶음 타입이 내용마다 달라 정렬은 따로 둔다
public enum TButtonGroupAlign: Sendable, CaseIterable {
  case start, center, end, between

  /// 줄바꿈 배치의 정렬
  var row: TFlowLayout.RowAlignment {
    switch self {
    case .start: .start
    case .center: .center
    case .end: .end
    case .between: .between
    }
  }
}

extension RoundedCorners {
  /// 붙인 묶음 안 버튼의 모서리 — 묶음 앞 끝에 닿은 버튼은 뒤쪽, 뒤 끝에 닿은 버튼은 앞쪽, 가운데는 네 모서리를 다 편다.
  /// frame 은 묶음 좌표의 버튼 자리(이웃과 1pt 겹친다), size 는 묶음 크기
  static func attached(frame: CGRect, in size: CGSize, axis: Axis) -> RoundedCorners {
    let tolerance: CGFloat = 0.5 // tokens-only: 소수점 오차 — 겹침 1pt 의 절반
    let first = (axis == .horizontal ? frame.minX : frame.minY) < tolerance
    let last = (axis == .horizontal ? frame.maxX : frame.maxY) > (axis == .horizontal ? size.width : size.height) - tolerance
    switch axis {
    case .horizontal: return RoundedCorners(topLeading: first, bottomLeading: first, bottomTrailing: last, topTrailing: last)
    case .vertical: return RoundedCorners(topLeading: first, bottomLeading: last, bottomTrailing: last, topTrailing: first)
    }
  }
}

private struct GroupName: ViewModifier {
  let label: String?

  func body(content: Content) -> some View {
    if let label { content.accessibilityLabel(label) } else { content }
  }
}
