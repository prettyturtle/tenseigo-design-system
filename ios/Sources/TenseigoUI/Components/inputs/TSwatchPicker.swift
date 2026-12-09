import SwiftUI

/// 색 칸 몇 개 중 하나 고르기(인물 머리색 등). 칸 색은 부르는 쪽 자료에서 오고, 고른 표시는 바탕과 한 겹 띄운 accentStrong 고리다.
/// 칸마다 색 이름을 읽어 준다 — 색만으로 고르지 않게. 고르면 선택 진동.
public struct TSwatchPicker: View {
  /// 색 칸 하나 — `label` 은 읽어 주는 색 이름
  public struct Option: Identifiable, Sendable {
    public let value: String
    public let label: String
    public let color: Color
    public let disabled: Bool

    public var id: String { value }

    public init(value: String, label: String, color: Color, disabled: Bool = false) {
      self.value = value
      self.label = label
      self.color = color
      self.disabled = disabled
    }
  }

  private let label: String
  private let options: [Option]
  @Binding private var selection: String
  @State private var picks = 0
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled

  public init(label: String, options: [Option], selection: Binding<String>) {
    self.label = label
    self.options = options
    _selection = selection
  }

  public var body: some View {
    TFlowLayout(spacing: TenseigoSpace.s3) {
      ForEach(options) { o in
        let picked = o.value == selection
        Button {
          if !picked { picks += 1 }
          selection = o.value
        } label: {
          Circle().fill(o.color)
            .overlay { Circle().strokeBorder(ts.colors.borderStrong, lineWidth: 1) }
            .frame(width: TenseigoSpace.s8, height: TenseigoSpace.s8)
            // 고른 표시 — 바탕색 한 겹(2) 바깥에 2pt 고리
            .padding(ChoiceGeometry.ring)
            .background { Circle().fill(ts.colors.surface) }
            .overlay { if picked { Circle().strokeBorder(ts.colors.accentStrong, lineWidth: ChoiceGeometry.ring).padding(-ChoiceGeometry.ring) } }
            .contentShape(Circle())
        }
        .buttonStyle(TPressStyle(shape: Circle()))
        .tenseigoHitArea()
        .tenseigoFocusRing(cornerRadius: TenseigoRadius.full)
        .disabled(o.disabled)
        .opacity(o.disabled || !isEnabled ? TenseigoState.disabled : 1)
        .accessibilityLabel(o.label)
        .accessibilityAddTraits(picked ? .isSelected : [])
      }
    }
    .padding(ChoiceGeometry.ring)
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label)
    .tenseigoHaptic(.selection, trigger: picks)
  }
}
