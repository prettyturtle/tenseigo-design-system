import SwiftUI

/// TWizard 의 단계 하나 — TSteps 의 단계 + 내용 + 「다음」 전 검사(`validate` 가 false 면 넘어가지 않는다, 비동기 가능)
public struct TWizardStep: Identifiable {
  public let id: String
  public let label: String
  public let description: String?
  public let help: String?
  let validate: (@MainActor () async -> Bool)?
  let content: AnyView

  // 단계마다 내용 모양이 달라 한 배열에 담으려면 지워야 한다(AnyView)
  public init(id: String, label: String, description: String? = nil, help: String? = nil, validate: (@MainActor () async -> Bool)? = nil, @ViewBuilder content: () -> some View) {
    self.id = id
    self.label = label
    self.description = description
    self.help = help
    self.validate = validate
    self.content = AnyView(content())
  }
}

/// 여러 단계로 나눈 입력 흐름 — TSteps + 지금 단계 제목 · 내용 + 이전 · 다음(마지막은 완료). 다음은 그 단계의 검사를 통과해야 넘어가고,
/// 단계가 바뀌면 VoiceOver 초점이 새 단계 제목으로 가며 「3단계 중 2단계, 생일」을 읽어 준다. 검사 · 완료 중에는 다음 버튼이 기다림 표시, 이전은 잠긴다.
/// `actions: .bottom` 이면 버튼을 TBottomCTA 로 화면 아래에 붙인다(앱), `.inline` 은 내용 아래 버튼 줄(백오피스 · 사이트 폼).
/// `.bottom` 은 화면 높이를 다 쓰는 자리에 둔다(ScrollView 안이 아니라 화면 몸체 — `TAppScreen` 의 `bottom` 대신 이 부품 하나로) — 내용은 위에서부터, 버튼은 화면 아래에 붙는다.
public struct TWizard: View {
  /// inline = 내용 아래 버튼 줄 · bottom = 화면 아래 TBottomCTA
  public enum Actions: Sendable, CaseIterable {
    case inline, bottom
  }

  private let steps: [TWizardStep]
  private let binding: Binding<Int>?
  private let actions: Actions
  private let headingLevel: AccessibilityHeadingLevel
  private let backLabel: String?
  private let nextLabel: String?
  private let finishLabel: String?
  private let label: String?
  private let guardChange: (@MainActor (_ from: Int, _ to: Int) async -> Bool)?
  private let onCurrentChange: ((Int) -> Void)?
  private let onFinish: @MainActor () async -> Void
  /// 화면에 보이는 단계 — 제어형이면 앱 값을 따라간다(움직임은 이 값에만)
  @State private var own: Int
  @State private var busy = false
  @AccessibilityFocusState private var headingFocused: Bool
  @Environment(\.tenseigo) private var ts

  /// 지금 단계(0 부터)를 부르는 쪽이 가진다. `guard` 는 단계를 옮기기 직전(앞뒤 모두) — false 면 막는다(저장하지 않은 내용 확인 등)
  public init(
    steps: [TWizardStep],
    current: Binding<Int>,
    actions: Actions = .inline,
    headingLevel: AccessibilityHeadingLevel = .h2,
    backLabel: String? = nil,
    nextLabel: String? = nil,
    finishLabel: String? = nil,
    label: String? = nil,
    guard guardChange: (@MainActor (_ from: Int, _ to: Int) async -> Bool)? = nil,
    onFinish: @escaping @MainActor () async -> Void
  ) {
    self.steps = steps
    binding = current
    self.actions = actions
    self.headingLevel = headingLevel
    self.backLabel = backLabel
    self.nextLabel = nextLabel
    self.finishLabel = finishLabel
    self.label = label
    self.guardChange = guardChange
    onCurrentChange = nil
    self.onFinish = onFinish
    _own = State(initialValue: current.wrappedValue)
  }

  /// 단계를 스스로 기억한다 — 처음은 `defaultCurrent`, 바뀔 때 `onCurrentChange`
  public init(
    steps: [TWizardStep],
    defaultCurrent: Int = 0,
    actions: Actions = .inline,
    headingLevel: AccessibilityHeadingLevel = .h2,
    backLabel: String? = nil,
    nextLabel: String? = nil,
    finishLabel: String? = nil,
    label: String? = nil,
    guard guardChange: (@MainActor (_ from: Int, _ to: Int) async -> Bool)? = nil,
    onCurrentChange: ((Int) -> Void)? = nil,
    onFinish: @escaping @MainActor () async -> Void
  ) {
    self.steps = steps
    binding = nil
    self.actions = actions
    self.headingLevel = headingLevel
    self.backLabel = backLabel
    self.nextLabel = nextLabel
    self.finishLabel = finishLabel
    self.label = label
    self.guardChange = guardChange
    self.onCurrentChange = onCurrentChange
    self.onFinish = onFinish
    _own = State(initialValue: defaultCurrent)
  }

  private var index: Int { Self.clamped(own, count: steps.count) }

  public var body: some View {
    if steps.isEmpty {
      EmptyView()
    } else {
      content
    }
  }

  private var content: some View {
    let ui = ts.messages.ui
    let i = index
    let step = steps[i]
    let last = i == steps.count - 1
    let next = last ? (finishLabel ?? ui.wizardFinish) : (nextLabel ?? ui.wizardNext)
    let back = backLabel ?? ui.wizardBack
    return VStack(alignment: .leading, spacing: TenseigoSpace.s6) {
      TSteps(
        steps: steps.map { TStep(id: $0.id, label: $0.label, description: $0.description, help: $0.help) },
        current: i,
        label: label,
        onStepPress: { to in run(to: to) }
      )
      VStack(alignment: .leading, spacing: TenseigoSpace.s4) {
        Text(step.label)
          .tenseigoText(ts.type.headline)
          .foregroundStyle(ts.colors.text)
          .accessibilityAddTraits(.isHeader)
          .accessibilityHeading(headingLevel)
          .accessibilityFocused($headingFocused)
        // 단계마다 내용을 새로 띄운다 — 앞 단계의 상태를 끌고 오지 않게
        step.content.id(step.id)
      }
      .frame(maxWidth: .infinity, alignment: .leading)
      if actions == .inline {
        HStack(spacing: TenseigoSpace.s2) {
          TButton(back, variant: .secondary) { run(to: i - 1) }
            .disabled(i == 0 || busy)
          Spacer(minLength: 0)
          TButton(next, loading: busy) { last ? finish() : run(to: i + 1) }
        }
      }
    }
    // 아래 버튼이면 내용을 화면 높이로 늘려 위에 붙인다 — 그러지 않으면 버튼 칸이 내용 바로 밑에 붙는다
    .frame(maxHeight: Self.fillsHeight(actions) ? .infinity : nil, alignment: .top)
    .safeAreaInset(edge: .bottom, spacing: 0) {
      if actions == .bottom {
        TBottomCTA(
          primary: .init(next, loading: busy) { last ? finish() : run(to: i + 1) },
          secondary: i > 0 ? .init(back, disabled: busy) { run(to: i - 1) } : nil
        )
      }
    }
    .onChange(of: i) { _, now in
      // 첫 그림에서는 초점을 옮기지 않는다 — 사용자가 단계를 옮긴 뒤에만
      headingFocused = true
      AccessibilityNotification.Announcement(Self.progressText(index: now, steps: steps, template: ui.wizardProgress)).post()
    }
    // 바깥에서 바꾼 단계도 버튼으로 옮길 때와 같은 움직임으로
    .onChange(of: binding?.wrappedValue) { _, next in
      guard let next, next != own else { return }
      withAnimation(motion) { own = next }
    }
  }

  private var motion: Animation? { ts.reduceMotion ? nil : ts.springs.gentle }

  private func set(_ to: Int) {
    if let binding {
      // 앱 바인딩은 움직임 없이 쓴다 — 그 값을 읽는 앱의 다른 뷰까지 함께 움직이지 않게. 화면은 앱이 받아들인 값을 따른다
      var plain = Transaction()
      plain.disablesAnimations = true
      withTransaction(plain) { binding.wrappedValue = to }
      withAnimation(motion) { own = binding.wrappedValue }
    } else {
      withAnimation(motion) { own = to }
    }
    onCurrentChange?(to)
  }

  private func run(to: Int) {
    guard !busy, to >= 0, to < steps.count, to != index else { return }
    let from = index
    let validate = steps[from].validate
    busy = true
    Task {
      defer { busy = false }
      if await Self.canChange(from: from, to: to, validate: validate, guard: guardChange) { set(to) }
    }
  }

  private func finish() {
    guard !busy else { return }
    let from = index
    let validate = steps[from].validate
    busy = true
    Task {
      defer { busy = false }
      if await Self.canChange(from: from, to: from + 1, validate: validate, guard: nil) { await onFinish() }
    }
  }

  // MARK: - 화면과 테스트가 같이 쓰는 규칙

  /// 화면 높이를 다 쓸지 — 아래 버튼이면 내용은 위, 버튼은 화면 아래(내용 바로 밑에 붙지 않게)
  nonisolated static func fillsHeight(_ actions: Actions) -> Bool {
    actions == .bottom
  }

  /// 옮겨도 되나 — 앞으로 갈 때만 그 단계 검사, 그 뒤 guard(웹 `canChangeStep` 과 같다)
  @MainActor static func canChange(from: Int, to: Int, validate: (@MainActor () async -> Bool)?, guard: (@MainActor (Int, Int) async -> Bool)?) async -> Bool {
    if to > from, let validate, !(await validate()) { return false }
    if let `guard`, !(await `guard`(from, to)) { return false }
    return true
  }

  nonisolated static func clamped(_ index: Int, count: Int) -> Int {
    min(max(0, index), max(0, count - 1))
  }

  /// 「3단계 중 2단계, 생일」
  nonisolated static func progressText(index: Int, steps: [TWizardStep], template: String) -> String {
    TenseigoMessages.fill(template, ["n": index + 1, "total": steps.count, "label": steps[index].label])
  }
}
