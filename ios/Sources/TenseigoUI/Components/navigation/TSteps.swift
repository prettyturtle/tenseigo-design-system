import SwiftUI

/// TSteps 의 단계 하나 — `help` 를 주면 라벨 옆 「?」 로 단계 설명(무엇 · 조건 · 누가)을 연다
public struct TStep: Identifiable, Sendable {
  public let id: String
  public let label: String
  public let description: String?
  public let help: String?

  public init(id: String, label: String, description: String? = nil, help: String? = nil) {
    self.id = id
    self.label = label
    self.description = description
    self.help = help
  }
}

/// 여러 단계로 된 일의 진행(가입 · 레벨 테스트). 끝낸 단계는 체크가 톡 튀어 나오고 단계 사이 선이 gentle 스프링으로 차오른다(동작 줄이기면 바로).
/// `current` 는 0 부터, `steps.count` 면 모두 끝냄. 단계가 앞으로 가면 성공 진동. 가로 4단계 이상이 좁으면 `.vertical` 을 쓴다.
public struct TSteps: View {
  /// 가로 · 세로
  public enum Orientation: Sendable, CaseIterable {
    case horizontal, vertical
  }

  /// 끝냄 · 지금 · 남음
  enum Status: Equatable {
    case complete, current, upcoming
  }

  private let steps: [TStep]
  private let current: Int
  private let orientation: Orientation
  private let label: String?
  private let onStepPress: ((Int) -> Void)?
  @Environment(\.tenseigo) private var ts

  /// `onStepPress` 를 주면 끝낸 단계를 눌러 돌아간다. `label` 은 읽어 주는 이름(비우면 「진행 단계」)
  public init(steps: [TStep], current: Int, orientation: Orientation = .horizontal, label: String? = nil, onStepPress: ((Int) -> Void)? = nil) {
    self.steps = steps
    self.current = current
    self.orientation = orientation
    self.label = label
    self.onStepPress = onStepPress
  }

  public var body: some View {
    Group {
      if orientation == .horizontal {
        HStack(alignment: .top, spacing: 0) {
          ForEach(Array(steps.enumerated()), id: \.element.id) { i, step in horizontalStep(i, step) }
        }
        // 선은 첫 원 가운데부터 끝 원 가운데까지 한 줄 — 원 뒤로 지나가며 지금 단계까지 한 번에 차오른다(조각마다 따로 차지 않게)
        .background(alignment: .top) { horizontalLine }
      } else {
        VStack(alignment: .leading, spacing: 0) {
          ForEach(Array(steps.enumerated()), id: \.element.id) { i, step in verticalStep(i, step) }
        }
      }
    }
    .tenseigoHaptic(.success, trigger: current) { old, new in new > old }
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label ?? ts.messages.ui.steps)
  }

  private func horizontalStep(_ i: Int, _ step: TStep) -> some View {
    VStack(spacing: TenseigoSpace.s2) {
      marker(i, step)
      text(i, step, alignment: .center)
        .padding(.horizontal, TenseigoSpace.s1)
    }
    .frame(maxWidth: .infinity)
  }

  private func verticalStep(_ i: Int, _ step: TStep) -> some View {
    HStack(alignment: .top, spacing: TenseigoSpace.s3) {
      VStack(spacing: TenseigoSpace.s1) {
        marker(i, step)
        if i < steps.count - 1 {
          connector(filled: i < current, hidden: false, axis: .vertical)
        }
      }
      text(i, step, alignment: .leading)
        .padding(.top, TenseigoSpace.s1)
        .padding(.bottom, TenseigoSpace.s6)
    }
    // 줄 높이를 글 칸에 맞춘 뒤 선이 그 높이를 채우게
    .fixedSize(horizontal: false, vertical: true)
  }

  /// 가로 한 줄 선 — 칸마다 같은 폭이라 원 가운데는 칸 가운데
  private var horizontalLine: some View {
    let line = TenseigoComponent.Steps.line
    let fill = Self.fill(current: current, count: steps.count)
    return GeometryReader { g in
      let col = g.size.width / CGFloat(Swift.max(1, steps.count))
      let span = Swift.max(0, g.size.width - col)
      ZStack(alignment: .leading) {
        Capsule().fill(ts.colors.border)
        Capsule().fill(ts.colors.accentStrong)
          .scaleEffect(x: fill, y: 1, anchor: .leading)
          .animation(ts.reduceMotion ? nil : ts.springs.gentle, value: fill)
      }
      .frame(width: span, height: line)
      .offset(x: col / 2, y: (TenseigoComponent.Steps.marker - line) / 2)
    }
    .opacity(steps.count > 1 ? 1 : 0)
    .accessibilityHidden(true)
  }

  /// 가로 선이 차오른 정도(0~1) — 지금 단계 원까지
  nonisolated static func fill(current: Int, count: Int) -> CGFloat {
    guard count > 1 else { return 0 }
    return CGFloat(Swift.min(Swift.max(0, current), count - 1)) / CGFloat(count - 1)
  }

  /// 단계 사이 선(세로) — 끝내면 accentStrong 이 위부터 차오른다
  @ViewBuilder private func connector(filled: Bool, hidden: Bool, axis: Axis) -> some View {
    let line = TenseigoComponent.Steps.line
    let track = Capsule().fill(ts.colors.border)
      .overlay {
        Capsule().fill(ts.colors.accentStrong)
          .scaleEffect(x: axis == .horizontal ? (filled ? 1 : 0) : 1, y: axis == .vertical ? (filled ? 1 : 0) : 1, anchor: axis == .horizontal ? .leading : .top)
          .animation(ts.reduceMotion ? nil : ts.springs.gentle, value: filled)
      }
    Group {
      if axis == .horizontal {
        track.frame(height: line).frame(maxWidth: .infinity)
      } else {
        track.frame(width: line).frame(maxHeight: .infinity)
      }
    }
    .opacity(hidden ? 0 : 1)
    .accessibilityHidden(true)
  }

  @ViewBuilder private func marker(_ i: Int, _ step: TStep) -> some View {
    let status = Self.status(index: i, current: current)
    let face = ZStack {
      Text(String(i + 1))
        .tenseigoText(ts.type.label)
        .monospacedDigit()
        .opacity(status == .complete ? 0 : 1)
        .animation(TenseigoEase.standard(TenseigoDuration.fast), value: status)
      if status == .complete {
        TIcon(.check, size: .sm)
          .transition(ts.reduceMotion ? .opacity : .scale(scale: TStepsMotion.checkFrom).combined(with: .opacity))
      }
    }
    .animation(ts.reduceMotion ? TenseigoEase.standard(TenseigoDuration.fast) : ts.springs.bouncy, value: status)
    .frame(width: TenseigoComponent.Steps.marker, height: TenseigoComponent.Steps.marker)
    .foregroundStyle(Self.markerColors(status, colors: ts.colors).fg)
    .background(Self.markerColors(status, colors: ts.colors).bg, in: Circle())
    .overlay {
      if status == .current { Circle().strokeBorder(ts.colors.accentStrong, lineWidth: TenseigoComponent.Steps.line) }
    }
    let pressable = status == .complete && onStepPress != nil
    // 누를 수 있든 없든 같은 버튼 안에 둔다 — 갈래로 나누면 끝냄이 되는 순간 원이 새로 끼워져 체크가 튀지 않는다
    Button { onStepPress?(i) } label: { face }
      .buttonStyle(TPressStyle(shape: Circle()))
      .disabled(!pressable)
      .tenseigoHitArea()
      // 누를 수 없을 때는 넓힌 누름 영역이 옆 「?」 도움말의 누름을 가로채지 않게
      .allowsHitTesting(pressable)
      .tenseigoFocusRing(cornerRadius: TenseigoRadius.full)
      .accessibilityLabel(TenseigoMessages.fill(ts.messages.ui.stepBack, ["n": i + 1, "label": step.label]))
      .accessibilityHidden(!pressable)
  }

  private func text(_ i: Int, _ step: TStep, alignment: HorizontalAlignment) -> some View {
    let status = Self.status(index: i, current: current)
    return VStack(alignment: alignment, spacing: TenseigoSpace.s1) {
      HStack(spacing: TenseigoSpace.s1) {
        Text(step.label)
          .tenseigoText(ts.type.label)
          .foregroundStyle(status == .upcoming ? ts.colors.textMuted : ts.colors.text)
          .multilineTextAlignment(alignment == .center ? .center : .leading)
          .accessibilityLabel(Self.accessibilityText(label: step.label, status: status, messages: ts.messages.ui))
        if let help = step.help {
          THelpTip(label: TenseigoMessages.fill(ts.messages.ui.stepHelp, ["label": step.label])) {
            Text(help)
          }
        }
      }
      if let description = step.description {
        Text(description)
          .tenseigoText(ts.type.caption)
          .foregroundStyle(ts.colors.textMuted)
          .multilineTextAlignment(alignment == .center ? .center : .leading)
      }
    }
    .fixedSize(horizontal: false, vertical: true)
  }

  // MARK: - 화면과 테스트가 같이 쓰는 규칙

  nonisolated static func status(index: Int, current: Int) -> Status {
    index < current ? .complete : index == current ? .current : .upcoming
  }

  /// 원 색 — 끝냄 accentStrong + onAccent, 지금 면 + accentStrong(고리는 따로), 남음 surface2 + textMuted
  nonisolated static func markerColors(_ status: Status, colors c: TenseigoColors) -> (bg: Color, fg: Color) {
    switch status {
    case .complete: (c.accentStrong, c.onAccent)
    case .current: (c.surface, c.accentStrong)
    case .upcoming: (c.surface2, c.textMuted)
    }
  }

  /// 단계 이름 + 「 (끝냄)」 · 「 (지금 단계)」
  nonisolated static func accessibilityText(label: String, status: Status, messages ui: TenseigoMessages.UI) -> String {
    switch status {
    case .complete: label + ui.stepDone
    case .current: label + ui.stepCurrent
    case .upcoming: label
    }
  }
}

enum TStepsMotion {
  /// 끝낸 순간 체크가 이 배에서 톡 — 웹 scale-50
  static let checkFrom: CGFloat = 0.5 // tokens-only: 웹 Steps 의 체크 시작 크기(scale-50)
}
