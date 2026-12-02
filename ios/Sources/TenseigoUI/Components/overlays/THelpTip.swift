import SwiftUI

/// 라벨 · 제목 옆의 작은 「?」. 누르면 그 자리에 도움말 패널(TPopover)이 열려 이 값이 어디에 쓰이는지와 예시 한 줄을 보여 준다.
/// 보이는 크기는 16 이라 줄 높이를 바꾸지 않고, 누르는 영역은 44. 모든 칸에 붙이지 않고 특징적인 칸에만 붙인다.
public struct THelpTip<Content: View>: View {
  private let label: String
  private let title: String?
  private let placement: TPopoverPlacement
  private let align: TPopoverAlign
  private let content: Content
  @State private var open = false
  @Environment(\.tenseigo) private var ts

  /// `label` 은 무엇의 도움말인지 읽어 주는 이름(예: 「순서 도움말」), `title` 은 패널 위 굵은 한 줄
  public init(
    label: String,
    title: String? = nil,
    placement: TPopoverPlacement = .bottom,
    align: TPopoverAlign = .start,
    @ViewBuilder content: () -> Content
  ) {
    self.label = label
    self.title = title
    self.placement = placement
    self.align = align
    self.content = content()
  }

  public var body: some View {
    TPopover(title: title, placement: placement, align: align, label: label, isPresented: $open) { _ in
      content
    } trigger: { toggle in
      Button(action: toggle) {
        TIcon(.circleQuestionMark, size: .sm)
      }
      .buttonStyle(TPressStyle(.icon, shape: Circle()))
      // 열리면 accentStrong — 지금 열린 도움말이 어느 칸 것인지
      .foregroundStyle(Self.tint(open: open, colors: ts.colors))
      .animation(TenseigoEase.standard(TenseigoDuration.fast), value: open)
      .tenseigoHitArea()
      .tenseigoFocusRing(cornerRadius: TenseigoRadius.full)
      .accessibilityLabel(label)
    }
  }

  nonisolated static func tint(open: Bool, colors: TenseigoColors) -> Color {
    open ? colors.accentStrong : colors.textSubtle
  }
}
