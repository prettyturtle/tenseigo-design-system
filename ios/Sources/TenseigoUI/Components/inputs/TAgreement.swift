import SwiftUI

/// 약관 항목 하나. `detail` 을 주면 「보기」가 그 내용을 아래 시트로 연다(expand: .inline 이면 항목 아래에 펼친다).
public struct TAgreementItem: Identifiable {
  public let id: String
  /// 약관 이름(예: 이용약관)
  public let label: String
  /// 꼭 동의해야 가입할 수 있는 항목 — 앞에 (필수), 아니면 (선택)
  public let required: Bool
  public let description: String?
  /// false 면 「보기」를 두지 않는다(detail · onView 가 있어도)
  public let viewable: Bool
  let detail: AnyView?

  public init(id: String, label: String, required: Bool = false, description: String? = nil, viewable: Bool = true) {
    self.init(id: id, label: label, required: required, description: description, viewable: viewable, anyDetail: nil)
  }

  public init(id: String, label: String, required: Bool = false, description: String? = nil, viewable: Bool = true, @ViewBuilder detail: () -> some View) {
    self.init(id: id, label: label, required: required, description: description, viewable: viewable, anyDetail: AnyView(detail()))
  }

  private init(id: String, label: String, required: Bool, description: String?, viewable: Bool, anyDetail: AnyView?) {
    self.id = id
    self.label = label
    self.required = required
    self.description = description
    self.viewable = viewable
    detail = anyDetail
  }
}

/// 가입할 때 약관 동의 — 「전체 동의」 + 항목 목록. 항목마다 (필수)/(선택)과 「보기」.
/// 전체 동의는 모두 · 일부(―) · 없음 세 상태이고, 누르면 모두 켜거나 모두 끈다. 가입 버튼은 `TAgreement.allRequiredAgreed(items, value)` 로 켜고 끈다.
public struct TAgreement: View {
  /// detail 을 여는 곳 — sheet: 아래 시트 · inline: 항목 바로 아래에 펼치고 「보기」가 「접기」로 바뀐다
  public enum Expand: Sendable, CaseIterable {
    case sheet, inline
  }

  private let items: [TAgreementItem]
  @Binding private var value: [String]
  private let onView: ((String) -> Void)?
  private let expand: Expand
  private let invalid: Bool
  private let allLabel: String?
  private let allDescription: String?
  private let disabled: Bool
  /// 시트에 보일 항목 — 닫히는 움직임이 끝날 때까지 남겨 내용이 먼저 사라지지 않게 한다
  @State private var viewing: TAgreementItem?
  @State private var sheetOpen = false
  @State private var expanded: [String] = []
  @Environment(\.tenseigo) private var ts

  /// `onView` 는 「보기」를 눌렀을 때(약관 페이지로 옮기는 등) — detail 이 있는 항목은 내용이 먼저 열린다.
  /// `invalid` 는 가입을 눌렀는데 필수 동의가 빠졌을 때 — 빠진 필수 항목만 오류 테두리
  public init(
    items: [TAgreementItem],
    value: Binding<[String]>,
    onView: ((String) -> Void)? = nil,
    expand: Expand = .sheet,
    invalid: Bool = false,
    allLabel: String? = nil,
    allDescription: String? = nil,
    disabled: Bool = false
  ) {
    self.items = items
    _value = value
    self.onView = onView
    self.expand = expand
    self.invalid = invalid
    self.allLabel = allLabel
    self.allDescription = allDescription
    self.disabled = disabled
  }

  public var body: some View {
    let t = ts.messages.ui
    let state = Self.masterState(items, value)
    VStack(alignment: .leading, spacing: 0) {
      CheckboxControl(
        label: Text(allLabel ?? t.agreeAll),
        labelWeight: .semibold,
        description: allDescription,
        checked: Binding(get: { state == .all }, set: { on in value = Self.toggleAll(items, value, on: on) }),
        indeterminate: state == .some
      )
      .disabled(disabled)
      TDivider()
        .padding(.vertical, TenseigoSpace.s1)
      ForEach(items) { item in row(item, t: t) }
    }
    .accessibilityElement(children: .contain)
    .accessibilityLabel(t.agreeGroup)
    .tSheet(isPresented: $sheetOpen, title: viewing?.label, snapPoints: [.half, .full], showClose: true, onClosed: { viewing = nil }) {
      viewing?.detail
        .tenseigoText(ts.type.body)
        .foregroundStyle(ts.colors.text)
        .frame(maxWidth: .infinity, alignment: .leading)
    }
  }

  @ViewBuilder
  private func row(_ item: TAgreementItem, t: TenseigoMessages.UI) -> some View {
    let viewable = item.viewable && (item.detail != nil || onView != nil)
    let inline = expand == .inline && item.detail != nil
    let open = inline && expanded.contains(item.id)
    let agreed = value.contains(item.id)
    let prefix = Text(item.required ? t.agreeRequired : t.agreeOptional).foregroundStyle(item.required ? ts.colors.accentStrong : ts.colors.textMuted)
    VStack(alignment: .leading, spacing: 0) {
      HStack(alignment: .top, spacing: TenseigoSpace.s2) {
        CheckboxControl(
          label: Text("\(prefix) \(item.label)"),
          description: item.description,
          checked: Binding(get: { value.contains(item.id) }, set: { on in value = Self.toggle(value, item.id, on: on) }),
          invalid: invalid && item.required && !agreed
        )
        // 꺼짐은 동의 상자에만 — 「보기」는 꺼진 상태에서도 열린다(웹과 같다). 줄 폭 채우기는 ChoiceRow 의 Button 안에서 한다
        .disabled(disabled)
        if viewable {
          TButton(open ? t.agreeHide : t.agreeView, variant: .ghost, size: .sm) { view(item, inline: inline) }
            .accessibilityLabel(TenseigoMessages.fill(open ? t.agreeHideOf : t.agreeViewOf, ["label": item.label]))
            .accessibilityValue(inline ? TAccordion.stateText(open: open, t) : "")
            .padding(.top, TenseigoSpace.s2)
        }
      }
      if open, let detail = item.detail {
        detail
          .tenseigoText(ts.type.body)
          .foregroundStyle(ts.colors.textMuted)
          .padding(.leading, TenseigoComponent.Checkbox.size + TenseigoSpace.s3)
          .padding(.bottom, TenseigoSpace.s3)
          .transition(.opacity.animation(TenseigoEase.standard(TenseigoDuration.base)))
      }
    }
  }

  private func view(_ item: TAgreementItem, inline: Bool) {
    if inline {
      // Accordion 처럼 높이는 gentle 스프링, 동작 줄이기는 높이는 바로 · 내용만 투명도(전환에 붙은 움직임)
      withAnimation(ts.reduceMotion ? nil : ts.springs.gentle) {
        expanded = expanded.contains(item.id) ? expanded.filter { $0 != item.id } : expanded + [item.id]
      }
    } else if item.detail != nil {
      viewing = item
      sheetOpen = true
    } else {
      onView?(item.id)
    }
  }

  /// 필수 항목을 모두 동의했는가 — 가입 버튼을 켜고 끌 때(웹 `allRequiredAgreed`)
  nonisolated public static func allRequiredAgreed(_ items: [TAgreementItem], _ value: [String]) -> Bool {
    items.allSatisfy { !$0.required || value.contains($0.id) }
  }

  enum MasterState: Equatable {
    case all, some, none
  }

  /// 전체 동의 상자의 상태 — 모두 · 일부 · 없음(웹 `masterState`)
  nonisolated static func masterState(_ items: [TAgreementItem], _ value: [String]) -> MasterState {
    let n = items.filter { value.contains($0.id) }.count
    return n == 0 ? .none : n == items.count ? .all : .some
  }

  /// 전체 동의를 켜고 끈 값 — 목록 밖 id 는 그대로 둔다(웹 `toggleAll`). 일부에서 누르면 켜짐으로 온다(TCheckbox.next)
  nonisolated static func toggleAll(_ items: [TAgreementItem], _ value: [String], on: Bool) -> [String] {
    let ids = items.map(\.id)
    let rest = value.filter { !ids.contains($0) }
    return on ? rest + ids : rest
  }

  /// 항목 하나를 켜면 맨 뒤에, 끄면 뺀다
  nonisolated static func toggle(_ value: [String], _ id: String, on: Bool) -> [String] {
    let rest = value.filter { $0 != id }
    return on ? rest + [id] : rest
  }
}
