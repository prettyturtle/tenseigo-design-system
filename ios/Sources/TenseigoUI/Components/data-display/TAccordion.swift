import SwiftUI

/// TAccordion 의 항목 하나 — 제목과 펼쳐 볼 내용
public struct TAccordionItem: Identifiable {
  public let id: String
  public let title: String
  public let disabled: Bool
  let content: AnyView

  // 항목마다 내용 모양이 달라 한 배열에 담으려면 지워야 한다(AnyView)
  public init(id: String, title: String, disabled: Bool = false, @ViewBuilder content: () -> some View) {
    self.id = id
    self.title = title
    self.disabled = disabled
    self.content = AnyView(content())
  }
}

/// 펼쳐 보는 묶음(자주 묻는 질문 · 설정 설명). 열 때 높이가 gentle 스프링으로 자라고 내용이 투명도로 나타나며, 화살표가 snappy 로 반 바퀴 돈다.
/// 동작 줄이기면 높이는 바로 바뀌고 내용만 투명도로. 닫힌 내용은 그리지 않아 VoiceOver 가 읽지 않는다.
public struct TAccordion: View {
  /// single = 하나만 열림(다른 걸 열면 닫힘) · multiple = 여럿
  public enum Kind: Sendable, CaseIterable {
    case single, multiple
  }

  /// divided = 줄 사이 선 · card = 항목마다 면 · flush = 면(TCard padding: .none) 안을 가장자리까지 — 제목 여백 16, 내용 여백 없음
  public enum Variant: Sendable, CaseIterable {
    case divided, card, flush
  }

  private let items: [TAccordionItem]
  private let binding: Binding<[String]>?
  private let type: Kind
  private let variant: Variant
  private let headingLevel: AccessibilityHeadingLevel
  private let onValueChange: (([String]) -> Void)?
  // 화면에 그리는 열린 항목 — 제어형이면 바깥 값을 따라간다. 움직임은 이 값에만 건다
  @State private var own: [String]
  @Environment(\.tenseigo) private var ts

  /// 열린 항목 id 를 부르는 쪽이 가진다
  public init(items: [TAccordionItem], value: Binding<[String]>, type: Kind = .single, variant: Variant = .divided, headingLevel: AccessibilityHeadingLevel = .h3) {
    self.items = items
    binding = value
    self.type = type
    self.variant = variant
    self.headingLevel = headingLevel
    onValueChange = nil
    _own = State(initialValue: value.wrappedValue)
  }

  /// 열린 항목을 묶음이 스스로 기억한다 — 처음 열린 것은 `defaultValue`, 바뀔 때 `onValueChange`
  public init(items: [TAccordionItem], defaultValue: [String] = [], type: Kind = .single, variant: Variant = .divided, headingLevel: AccessibilityHeadingLevel = .h3, onValueChange: (([String]) -> Void)? = nil) {
    self.items = items
    binding = nil
    self.type = type
    self.variant = variant
    self.headingLevel = headingLevel
    self.onValueChange = onValueChange
    _own = State(initialValue: defaultValue)
  }

  public var body: some View {
    VStack(spacing: variant == .card ? TenseigoSpace.s2 : 0) {
      ForEach(Array(items.enumerated()), id: \.element.id) { i, item in
        row(item, open: own.contains(item.id), last: i == items.count - 1)
      }
    }
    .overlay(alignment: .top) {
      if variant == .divided { Rectangle().fill(ts.colors.border).frame(height: 1) }
    }
    // 바깥에서 바꾼 값도 누를 때와 같은 움직임으로
    .onChange(of: binding?.wrappedValue) { _, next in
      guard let next, next != own else { return }
      withAnimation(motion) { own = next }
    }
  }

  // 동작 줄이기면 높이는 바로 — 내용의 투명도만 전환에 붙은 움직임으로
  private var motion: Animation? { ts.reduceMotion ? nil : ts.springs.gentle }

  private func toggle(_ id: String) {
    let next = Self.toggled(binding?.wrappedValue ?? own, id: id, type: type)
    guard let binding else {
      withAnimation(motion) { own = next }
      onValueChange?(next)
      return
    }
    // 앱 바인딩은 움직임 없이 쓴다 — 그 값을 읽는 앱의 다른 뷰까지 함께 움직이지 않게. 화면은 앱이 받아들인 값을 따른다
    var plain = Transaction()
    plain.disablesAnimations = true
    withTransaction(plain) { binding.wrappedValue = next }
    withAnimation(motion) { own = binding.wrappedValue }
  }

  private func row(_ item: TAccordionItem, open: Bool, last: Bool) -> some View {
    let m = Self.metrics(variant)
    let line = variant == .divided || (variant == .flush && !last)
    return VStack(alignment: .leading, spacing: 0) {
      Button { toggle(item.id) } label: {
        HStack(spacing: TenseigoSpace.s3) {
          Text(item.title)
            .tenseigoText(ts.type.body, weight: .semibold)
            .frame(maxWidth: .infinity, alignment: .leading)
          TIcon(.chevronDown, size: .md)
            .foregroundStyle(ts.colors.textSubtle)
            .rotationEffect(.degrees(open ? 180 : 0))
            .animation(ts.reduceMotion ? nil : ts.springs.snappy, value: open)
        }
        .padding(.horizontal, m.titleX)
        .padding(.vertical, TenseigoSpace.s3)
        .frame(minHeight: TenseigoComponent.Accordion.minHeight)
        .contentShape(Rectangle())
      }
      .buttonStyle(AccordionPressStyle())
      .disabled(item.disabled)
      .opacity(item.disabled ? TenseigoState.disabled : 1)
      .tenseigoFocusRing(cornerRadius: variant == .flush ? 0 : TenseigoRadius.md)
      .accessibilityAddTraits(.isHeader)
      .accessibilityHeading(headingLevel)
      // SwiftUI 에 펼침 상태(UIKit accessibilityExpandedStatus)가 없어 값으로 읽어 준다
      .accessibilityValue(Self.stateText(open: open, ts.messages.ui))
      if open {
        item.content
          .modifier(InheritedText(style: ts.type.body, color: ts.colors.textMuted))
          .padding(m.content)
          // 긴 글이 한 줄로 잘리지 않고 줄을 바꿔 높이를 키우게
          .fixedSize(horizontal: false, vertical: true)
          .frame(maxWidth: .infinity, alignment: .leading)
          .overlay(alignment: .top) {
            if variant == .flush { Rectangle().fill(ts.colors.border).frame(height: 1) }
          }
          .transition(.opacity.animation(TenseigoEase.standard(TenseigoDuration.base)))
      }
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .background {
      if variant == .card { RoundedRectangle(cornerRadius: TenseigoRadius.lg).fill(ts.colors.surface) }
    }
    .overlay {
      if variant == .card { RoundedRectangle(cornerRadius: TenseigoRadius.lg).strokeBorder(ts.colors.border, lineWidth: 1) }
    }
    .overlay(alignment: .bottom) {
      if line { Rectangle().fill(ts.colors.border).frame(height: 1) }
    }
  }

  // MARK: - 화면과 테스트가 같이 쓰는 규칙

  /// 열고 닫은 뒤의 열린 항목 — 열린 걸 누르면 닫고, single 이면 그것 하나만(웹과 같다)
  nonisolated static func toggled(_ open: [String], id: String, type: Kind) -> [String] {
    if open.contains(id) { return open.filter { $0 != id } }
    return type == .single ? [id] : open + [id]
  }

  /// 펼침 상태를 읽어 줄 말 — 열림 「펼쳐짐」 · 닫힘 「접힘」(TAgreement 의 「보기」도 쓴다)
  nonisolated static func stateText(open: Bool, _ ui: TenseigoMessages.UI) -> String {
    open ? ui.accordionExpanded : ui.accordionCollapsed
  }

  struct Metrics: Equatable {
    let titleX: CGFloat
    let content: EdgeInsets
  }

  /// divided 는 제목 좌우 space.1 · 내용 오른쪽을 화살표 자리만큼 비움, card 는 space.4, flush 는 제목 space.4 · 내용 여백 없음
  nonisolated static func metrics(_ variant: Variant) -> Metrics {
    switch variant {
    case .divided:
      Metrics(titleX: TenseigoSpace.s1, content: EdgeInsets(top: 0, leading: TenseigoSpace.s1, bottom: TenseigoSpace.s4, trailing: TenseigoSpace.s8))
    case .card:
      Metrics(titleX: TenseigoSpace.s4, content: EdgeInsets(top: 0, leading: TenseigoSpace.s4, bottom: TenseigoSpace.s4, trailing: TenseigoSpace.s4))
    case .flush:
      Metrics(titleX: TenseigoSpace.s4, content: EdgeInsets())
    }
  }
}

/// 누른 제목은 글자만 textMuted 로(크기 그대로)
private struct AccordionPressStyle: ButtonStyle {
  @Environment(\.tenseigo) private var ts

  func makeBody(configuration: Configuration) -> some View {
    configuration.label
      .foregroundStyle(configuration.isPressed ? ts.colors.textMuted : ts.colors.text)
      .animation(TenseigoEase.standard(TenseigoDuration.instant), value: configuration.isPressed)
  }
}
