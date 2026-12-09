import SwiftUI

/// 수 고르기(− 값 +). 폭이 고정이라 9 → 10 처럼 자릿수가 바뀌어도 옆이 밀리지 않는다. 값이 바뀌면 선택 진동.
/// VoiceOver 는 값 칸을 위 · 아래로 쓸어 한 칸씩 바꾼다. 길게 눌러 계속 바꾸기는 하지 않는다 — 큰 폭은 직접 입력하는 TTextField 로.
public struct TNumberStepper: View {
  private let label: String
  private let value: Binding<Double>
  private let min: Double
  private let max: Double
  private let step: Double
  private let unit: String?
  private let help: String?
  private let reserveHelp: Bool
  private let status: TFieldStatus
  private let hideLabel: Bool
  private let loading: Bool
  private let onRemove: (() -> Void)?
  private let removeLabel: String?
  @State private var ticks = 0
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled

  /// `onRemove` 를 주면 가장 작을 때 − 자리에 삭제 단추가 온다(장바구니 줄). `loading` 은 바꾼 수를 저장하는 중 — 값 자리에 기다림 표시, 단추는 잠근다
  public init(_ label: String, value: Binding<Double>, min: Double = 0, max: Double = 99, step: Double = 1, unit: String? = nil, help: String? = nil, reserveHelp: Bool = true, status: TFieldStatus = .default, hideLabel: Bool = false, loading: Bool = false, onRemove: (() -> Void)? = nil, removeLabel: String? = nil) {
    self.label = label
    self.value = value
    self.min = min
    self.max = max
    self.step = step
    self.unit = unit
    self.help = help
    self.reserveHelp = reserveHelp
    self.status = status
    self.hideLabel = hideLabel
    self.loading = loading
    self.onRemove = onRemove
    self.removeLabel = removeLabel
  }

  /// 정수 값(수량 · 개수)
  public init(_ label: String, value: Binding<Int>, min: Int = 0, max: Int = 99, step: Int = 1, unit: String? = nil, help: String? = nil, reserveHelp: Bool = true, status: TFieldStatus = .default, hideLabel: Bool = false, loading: Bool = false, onRemove: (() -> Void)? = nil, removeLabel: String? = nil) {
    self.init(
      label, value: Binding(get: { Double(value.wrappedValue) }, set: { value.wrappedValue = Self.int($0) }), min: Double(min), max: Double(max), step: Double(step), unit: unit, help: help, reserveHelp: reserveHelp,
      status: status, hideLabel: hideLabel, loading: loading, onRemove: onRemove, removeLabel: removeLabel)
  }

  public var body: some View {
    let t = ts.messages.ui
    let places = Self.places(step)
    let current = value.wrappedValue
    let shown = Self.fixed(current, places)
    let spoken = shown + (unit ?? "")
    let removable = onRemove != nil && current <= min
    let locked = !isEnabled || loading
    TFieldFrame(label, hideLabel: hideLabel, status: status, result: nil, help: help, aside: nil, reserveHelp: reserveHelp, disabled: !isEnabled, describesItself: false, content:
      HStack(spacing: 0) {
        if removable, let onRemove {
          TIconButton(removeLabel ?? t.delete, icon: .trash, variant: .ghost, size: .sm, action: onRemove).disabled(locked)
        } else {
          TIconButton(TenseigoMessages.fill(t.decrease, ["label": label]), icon: .minus, variant: .ghost, size: .sm) { set(current - step) }
            .disabled(locked || current <= min)
        }
        Group {
          if loading {
            TSpinner(size: .sm, decorative: true)
          } else {
            HStack(alignment: .firstTextBaseline, spacing: TenseigoSpace.s1) {
              Text(shown).monospacedDigit().tenseigoText(ts.type.body, weight: .semibold)
              if let unit { Text(unit).tenseigoText(ts.type.label, weight: .regular).foregroundStyle(ts.colors.textMuted) }
            }
            .lineLimit(1)
          }
        }
        .frame(maxWidth: .infinity)
        // 읽기 요소는 값 글자 크기가 아니라 가운데 칸 전체(최소 44) — 누름에는 걸지 않아 옆 −·+ 의 넓힌 영역을 가로채지 않는다
        .contentShape(.accessibility, HitAreaShape())
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(label)
        .accessibilityValue(loading ? t.loading : TTextField.spokenValue(spoken, error: status == .error, ui: t))
        .accessibilityHint(help ?? "")
        .accessibilityAdjustableAction { direction in
          guard !locked else { return }
          switch direction {
          case .increment: set(current + step)
          case .decrement: set(current - step)
          @unknown default: break
          }
        }
        .accessibilityActions {
          // 잠긴 동안(꺼짐 · 저장 중)은 화면의 삭제 단추처럼 읽기 동작도 없앤다
          if let onRemove, !locked { Button(removeLabel ?? t.delete, action: onRemove) }
        }
        TIconButton(TenseigoMessages.fill(t.increase, ["label": label]), icon: .plus, variant: .ghost, size: .sm) { set(current + step) }
          .disabled(locked || current >= max)
      }
      .padding(.horizontal, TenseigoSpace.s2)
      // 폭 128 은 최소값 — 글자가 커지면 상자가 넓어진다
      .frame(minWidth: TenseigoComponent.Stepper.width)
      .fixedSize(horizontal: true, vertical: false)
      .modifier(FieldBox(status: status))
    )
    .tenseigoHaptic(.selection, trigger: ticks)
  }

  private func set(_ v: Double) {
    let next = Self.clamp(v, step: step, min: min, max: max)
    if next != value.wrappedValue {
      ticks += 1
      value.wrappedValue = next
    }
  }

  /// 정수 값으로 — 무한대 · 아주 큰 값에서도 앱이 죽지 않게 자른다
  nonisolated static func int(_ v: Double) -> Int {
    Int(clampingFinite: v.rounded())
  }

  /// 걸음의 소수 자리 수 — 0.25 → 2, 1e-5 → 5 (웹 `decimals`). 글자로 세면 1e-05 처럼 지수 표기가 섞여 10배씩 키워 센다
  nonisolated static func places(_ step: Double) -> Int {
    guard step.isFinite, step != step.rounded() else { return 0 }
    var x = abs(step)
    var n = 0
    // 10배 할 때 생기는 부동소수 찌꺼기(0.3 × 10 = 3.0000000000000004)는 정수로 본다
    while n < Self.maxPlaces, abs(x - x.rounded()) > x * Self.placesTolerance {
      x *= 10
      n += 1
    }
    return n
  }

  nonisolated static let maxPlaces = 10 // tokens-only: 소수 자리 상한(그 너머는 Double 이 정확히 담지 못한다)
  nonisolated static let placesTolerance = 1e-9 // tokens-only: 10배 셈의 부동소수 찌꺼기 허용치

  /// 걸음의 자리로 반올림한 뒤 범위로 자른다 — 0.1 + 0.2 가 0.30000000000000004 가 되지 않게
  nonisolated static func clamp(_ v: Double, step: Double, min: Double, max: Double) -> Double {
    let rounded = Double(fixed(v, places(step))) ?? v
    return Swift.min(max, Swift.max(min, rounded))
  }

  /// 웹 toFixed 처럼 소수 자리를 고정한 글자
  nonisolated static func fixed(_ v: Double, _ places: Int) -> String {
    String(format: "%.\(places)f", v)
  }
}
