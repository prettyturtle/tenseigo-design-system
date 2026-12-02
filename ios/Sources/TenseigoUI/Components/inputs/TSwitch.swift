import SwiftUI

/// 켜고 끄기(설정). 누르는 동안 손잡이가 옆으로 늘어나고, 놓으면 snappy 스프링으로 미끄러진다.
/// 손잡이는 knob(라이트 흰색 · 다크 먹색), 꺼진 길은 borderInput(바탕과 3:1), 켜진 길은 accentStrong. 라벨을 눌러도 바뀐다.
/// 기기의 「켬/끔 레이블」(손쉬운 사용)을 켰을 때만 길에 켬 I · 끔 O 표시를 그린다 — 기본 모양은 그대로
public struct TSwitch: View {
  private let label: String
  private let description: String?
  private let external: Binding<Bool>?
  private let onCheckedChange: ((Bool) -> Void)?
  private let hideLabel: Bool
  private let block: Bool
  private let disabled: Bool
  @State private var own: Bool
  @State private var taps = 0
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled

  /// 켜짐을 부모가 가진다. `block` 은 줄 전체 너비(라벨 왼쪽 · 스위치 오른쪽 — 설정 목록), `hideLabel` 은 라벨을 눈에서만 숨긴다
  public init(_ label: String, checked: Binding<Bool>, description: String? = nil, hideLabel: Bool = false, block: Bool = false, disabled: Bool = false) {
    self.init(label, external: checked, defaultChecked: false, description: description, hideLabel: hideLabel, block: block, disabled: disabled, onCheckedChange: nil)
  }

  /// 켜짐을 부품이 스스로 가진다. 바뀔 때마다 `onCheckedChange`
  public init(_ label: String, defaultChecked: Bool = false, description: String? = nil, hideLabel: Bool = false, block: Bool = false, disabled: Bool = false, onCheckedChange: ((Bool) -> Void)? = nil) {
    self.init(label, external: nil, defaultChecked: defaultChecked, description: description, hideLabel: hideLabel, block: block, disabled: disabled, onCheckedChange: onCheckedChange)
  }

  private init(_ label: String, external: Binding<Bool>?, defaultChecked: Bool, description: String?, hideLabel: Bool, block: Bool, disabled: Bool, onCheckedChange: ((Bool) -> Void)?) {
    self.label = label
    self.external = external
    _own = State(initialValue: defaultChecked)
    self.description = description
    self.hideLabel = hideLabel
    self.block = block
    self.disabled = disabled
    self.onCheckedChange = onCheckedChange
  }

  public var body: some View {
    let checked = Binding(
      get: { external?.wrappedValue ?? own },
      set: { value in
        if let external { external.wrappedValue = value } else { own = value }
        onCheckedChange?(value)
      }
    )
    Button {
      taps += 1
      checked.wrappedValue.toggle()
    } label: {
      HStack(spacing: TenseigoSpace.s3) {
        if !hideLabel {
          VStack(alignment: .leading, spacing: 0) {
            Text(label).tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
            if let description { Text(description).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted) }
          }
          .multilineTextAlignment(.leading)
          .fixedSize(horizontal: false, vertical: true)
          .frame(maxWidth: block ? .infinity : nil, alignment: .leading)
        }
        SwitchTrack(checked: checked.wrappedValue)
      }
      .padding(.vertical, block ? TenseigoSpace.s2 : 0)
      .frame(maxWidth: block ? .infinity : nil, minHeight: TenseigoSize.touch)
      .contentShape(Rectangle())
    }
    .buttonStyle(ChoicePressStyle())
    .tenseigoHitArea()
    .tenseigoFocusRing(cornerRadius: hideLabel ? TenseigoRadius.full : TenseigoRadius.sm)
    .opacity(isEnabled && !disabled ? 1 : TenseigoState.disabled)
    .disabled(disabled)
    .tenseigoHaptic(.selection, trigger: taps)
    // 읽기는 시스템 스위치 하나로 — 켬 · 끔을 시스템이 읽고, 설명은 라벨 뒤에
    .accessibilityRepresentation {
      // 라벨은 글자 뷰가 아니라 이름으로 — 글자 뷰를 넣으면 화면에 없는 그 글이 스위치 칸 크기에 맞춰 잘린 글로 검사된다(라벨 숨김일 때)
      // 꺼짐도 대신 세운 토글에 다시 건다 — 바깥의 .disabled 는 이 토글까지 내려오지 않아 「켜져 있는 스위치」로 읽혔다
      Toggle(isOn: checked) { EmptyView() }.accessibilityLabel(label).disabled(disabled || !isEnabled)
    }
    .accessibilityHint(description ?? "")
  }
}

/// 51×31 길 + 27pt 손잡이. 누르는 동안 손잡이가 32 로 늘어난다(켜짐이면 왼쪽으로)
struct SwitchTrack: View {
  let checked: Bool
  @Environment(\.tenseigo) private var ts
  @Environment(\.tenseigoChoicePressed) private var pressed
  /// 기기의 「켬/끔 레이블」 설정 — 화면이 뜬 뒤에 읽고 바뀌면 따라간다
  @State private var onOffLabels = false

  var body: some View {
    let k = Self.knob(checked: checked, pressed: pressed)
    let e = ts.elevation[1]
    ZStack(alignment: .leading) {
      Capsule().fill(checked ? ts.colors.accentStrong : ts.colors.borderInput)
        .animation(TenseigoEase.standard(TenseigoDuration.base), value: checked)
      if onOffLabels {
        // 손잡이가 비운 쪽에 — 켬은 세로 막대 I, 끔은 동그라미 O(시스템 스위치와 같다). 색은 손잡이와 같은 knob(두 길 바탕과 대비 검사됨)
        Group {
          if checked {
            Capsule().fill(ts.colors.knob).frame(width: ChoiceGeometry.ring, height: TenseigoSpace.s3)
          } else {
            Circle().strokeBorder(ts.colors.knob, lineWidth: ChoiceGeometry.ring).frame(width: TenseigoSpace.s3, height: TenseigoSpace.s3)
          }
        }
        .frame(width: TenseigoComponent.Switch.thumb)
        .offset(x: Self.labelX(checked: checked))
        .accessibilityHidden(true)
      }
      Capsule().fill(ts.colors.knob)
        .frame(width: k.width, height: TenseigoComponent.Switch.thumb)
        .shadow(color: .black.opacity(e.opacity), radius: e.blur / 2, y: e.y)
        .offset(x: k.x)
        // 동작 줄이기는 손잡이를 바로 옮기고 색만 바뀐다(폭은 이동이 아니라 그대로 둔다)
        .animation(ts.reduceMotion ? nil : ts.springs.snappy, value: checked)
        .animation(ts.springs.snappy, value: pressed)
    }
    .frame(width: TenseigoComponent.Switch.width, height: TenseigoComponent.Switch.height)
    #if os(iOS)
    .onAppear { onOffLabels = UIAccessibility.isOnOffSwitchLabelsEnabled }
    .onReceive(NotificationCenter.default.publisher(for: UIAccessibility.onOffSwitchLabelsDidChangeNotification)) { _ in
      onOffLabels = UIAccessibility.isOnOffSwitchLabelsEnabled
    }
    #endif
  }

  /// 켬 · 끔 표시 칸(손잡이 폭)의 왼쪽 자리 — 손잡이가 없는 쪽: 켬이면 왼쪽, 끔이면 오른쪽
  nonisolated static func labelX(checked: Bool) -> CGFloat {
    let s = TenseigoComponent.Switch.self
    let inset = (s.height - s.thumb) / 2
    return checked ? inset : s.width - inset - s.thumb
  }

  /// 손잡이 폭과 왼쪽에서의 자리 — 길 안쪽 여백은 (길 높이 - 손잡이)/2, 켜짐이면 오른쪽 끝에 붙는다
  struct Knob: Equatable {
    var width: CGFloat
    var x: CGFloat
  }

  nonisolated static func knob(checked: Bool, pressed: Bool) -> Knob {
    let s = TenseigoComponent.Switch.self
    let inset = (s.height - s.thumb) / 2
    let width = pressed ? s.thumbPressed : s.thumb
    return Knob(width: width, x: checked ? s.width - inset - width : inset)
  }
}
