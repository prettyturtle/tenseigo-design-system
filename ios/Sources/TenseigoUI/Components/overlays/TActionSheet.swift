import SwiftUI

extension View {
  /// 아래에서 올라오는 행동 목록 — 시트 위에 메뉴와 같은 줄(아이콘 + 이름, 한 줄 설명)을 늘어놓고 맨 아래에 떨어진 「취소」를 둔다.
  /// 고르면 `onSelect` 를 부르고 닫힌다. 되돌리기 어려운 행동(`danger`)은 빨간 글자 — 이름에도 동작을 쓴다(「이 기록 삭제」).
  /// 아이패드처럼 넓은 화면(가로 regular)에서는 이 수식어를 단 뷰 옆 팝오버로 뜨고 「취소」 줄이 없다(바깥을 누르면 취소) — 여는 버튼에 단다.
  /// 열린 채 화면 폭이 바뀌어도(회전 · 창 크기) 닫힐 때까지 연 모양을 지킨다.
  /// 시스템 확인 창(.confirmationDialog)은 아이콘 · 설명 줄을 못 그려 쓰지 않는다. `contained` 는 이 뷰 안에 띄운다(모달 아님)
  public func tActionSheet(
    isPresented: Binding<Bool>,
    contained: Bool = false,
    label: String,
    title: String? = nil,
    description: String? = nil,
    actions: [TMenuEntry],
    cancelLabel: String? = nil,
    onClosed: (() -> Void)? = nil,
    onSelect: @escaping (String) -> Void
  ) -> some View {
    modifier(ActionSheetModifier(
      isPresented: isPresented, contained: contained, label: label, title: title, description: description,
      actions: actions, selectedValue: nil, cancelLabel: cancelLabel, adaptsToPopover: true, onClosed: onClosed, onSelect: onSelect
    ))
  }
}

struct ActionSheetModifier: ViewModifier {
  let isPresented: Binding<Bool>
  let contained: Bool
  let label: String
  let title: String?
  let description: String?
  let actions: [TMenuEntry]
  /// 메뉴를 시트로 열 때(TMenu presentation) 하나 고르기 체크
  let selectedValue: String?
  let cancelLabel: String?
  /// 넓은 화면에서 팝오버로 바꿀지 — TMenu 가 시트로 열 때는 TMenu 가 이미 골랐으므로 바꾸지 않는다
  var adaptsToPopover = false
  /// 열 때 포커스 — ActionSheet 는 기본값(VoiceOver 만 첫 행동), 시트로 연 TMenu 는 어떻게 열었는지에 따라
  var openFocus: MenuOpenFocus = .voiceOver
  let onClosed: (() -> Void)?
  let onSelect: (String) -> Void
  /// 열 때 고른 모양(팝오버인지) — 닫힐 때까지 지킨다
  @State private var frozen: Bool?
  @Environment(\.tenseigo) private var ts
  @Environment(\.horizontalSizeClass) private var sizeClass

  func body(content: Content) -> some View {
    let popover = Self.usesPopover(adapts: adaptsToPopover, contained: contained, regular: sizeClass == .regular, frozen: frozen)
    // 두 모양을 늘 달아 두고 열림만 나눈다 — if 로 갈라 놓으면 화면 폭이 바뀔 때 앱의 뷰까지 새로 만들어진다
    content
      .tSheet(isPresented: Self.gate(isPresented, open: !popover), contained: contained, label: label, title: title, description: description, onClosed: onClosed) {
        TButton(cancelLabel ?? ts.messages.ui.cancel, variant: .secondary, block: true) { isPresented.wrappedValue = false }
      } content: {
        rows
      }
      .background {
        if adaptsToPopover && !contained {
          PanelPopover(isPresented: Self.gate(isPresented, open: popover), placement: .bottom, align: .center, onClosed: onClosed) { maxWidth, _ in
            AnyView(PopoverPanel(title: title, label: label, maxWidth: maxWidth) {
              if let description {
                Text(description).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
              }
              rows
            })
          }
          .accessibilityHidden(true)
        }
      }
      .onChange(of: isPresented.wrappedValue, initial: true) { _, open in
        frozen = open ? Self.usesPopover(adapts: adaptsToPopover, contained: contained, regular: sizeClass == .regular, frozen: frozen) : nil
      }
  }

  /// 줄 안쪽 여백만큼 내어 두어 이름이 제목과 같은 줄에서 시작한다
  private var rows: some View {
    MenuRows(items: actions, selectedValue: selectedValue, openFocus: openFocus) { value in
      onSelect(value)
      isPresented.wrappedValue = false
    }
    .padding(.horizontal, -TenseigoSpace.s3)
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label)
  }

  /// 팝오버로 띄울지 — 연 동안은 연 때 고른 모양, 아니면 넓은 화면 · 화면에 띄우는 꼴일 때
  nonisolated static func usesPopover(adapts: Bool, contained: Bool, regular: Bool, frozen: Bool?) -> Bool {
    frozen ?? (adapts && !contained && regular)
  }

  /// 한쪽 모양에만 열림을 건넨다 — 닫힘(false)은 그대로 앱의 열림으로
  static func gate(_ isPresented: Binding<Bool>, open: Bool) -> Binding<Bool> {
    Binding(get: { open && isPresented.wrappedValue }, set: { if !$0 { isPresented.wrappedValue = false } })
  }
}

/// 시트 안 메뉴를 열 때 포커스를 옮길 곳 — voiceOver: VoiceOver 만 첫 행동(ActionSheet · 손가락으로 연 TMenu) · item: 키보드 포커스와 VoiceOver 를 고른 항목(없으면 첫 행동)으로(키보드로 연 TMenu).
/// 손가락으로 열 때 VoiceOver 를 시트에 두지 않는다 — iPhone 시트의 첫 요소가 「시트 닫기」 손잡이라 두 번 탭하면 바로 닫힌다
enum MenuOpenFocus: Sendable {
  case voiceOver, item
}

/// 메뉴 줄들 — 시트 안 메뉴(ActionSheet · 시트로 연 TMenu). 진동은 여기서 내지 않는다(ActionSheet 계약은 진동 없음, 시트로 연 TMenu 는 TMenu 가 낸다)
struct MenuRows: View {
  let items: [TMenuEntry]
  let selectedValue: String?
  var openFocus: MenuOpenFocus = .voiceOver
  let onChoose: (String) -> Void
  /// 열리면 VoiceOver 를 첫 행동으로 — 시트 머리(제목)부터 읽히지 않게(TDialog 의 처음 포커스와 같은 방식)
  @AccessibilityFocusState private var focused: Int?
  @FocusState private var keyFocused: Int?
  @Environment(\.tenseigo) private var ts

  var body: some View {
    VStack(spacing: 0) {
      ForEach(Array(items.enumerated()), id: \.offset) { i, entry in
        switch entry.kind {
        case .separator:
          Rectangle().fill(ts.colors.border).frame(height: 1)
            .padding(.horizontal, TenseigoSpace.s2)
            .padding(.vertical, TenseigoSpace.s1)
            .accessibilityHidden(true)
        case .toggle(let isOn):
          MenuRow(entry: entry, marked: true, on: isOn.wrappedValue) {
            isOn.wrappedValue.toggle()
          }
          .accessibilityFocused($focused, equals: i)
          .focused($keyFocused, equals: i)
        case .item:
          MenuRow(entry: entry, marked: selectedValue != nil, on: entry.value == selectedValue) {
            onChoose(entry.value)
          }
          .accessibilityFocused($focused, equals: i)
          .focused($keyFocused, equals: i)
        }
      }
    }
    .task {
      let target = Self.openTargets(openFocus, items: items, selectedValue: selectedValue)
      // 시트가 올라온 뒤에 옮긴다 — 너무 이르면 시스템이 시트 첫 요소로 다시 가져간다
      try? await Task.sleep(for: .seconds(TenseigoDuration.base))
      focused = target.voiceOver
      if let key = target.keyboard { keyFocused = key }
    }
  }

  /// 열 때 VoiceOver · 키보드 포커스를 옮길 줄(nil 이면 옮기지 않는다)
  nonisolated static func openTargets(_ mode: MenuOpenFocus, items: [TMenuEntry], selectedValue: String? = nil) -> (voiceOver: Int?, keyboard: Int?) {
    switch mode {
    case .voiceOver: return (firstAction(items), nil)
    case .item:
      // 웹 firstValue 와 같이 — 고른 항목이 있으면 그 줄, 없으면 고를 수 있는 첫 항목
      let selected = items.indices.first { i in
        guard case .item = items[i].kind, !items[i].disabled else { return false }
        return selectedValue != nil && items[i].value == selectedValue
      }
      let target = selected ?? firstAction(items)
      return (target, target)
    }
  }

  /// 처음 VoiceOver 를 둘 줄 — 고를 수 있는 첫 항목(선 · 꺼진 항목은 건너뛴다)
  nonisolated static func firstAction(_ items: [TMenuEntry]) -> Int? {
    items.indices.first { i in
      if case .separator = items[i].kind { return false }
      return !items[i].disabled
    }
  }
}

/// 메뉴 한 줄 — 아이콘 md + 이름(label 500) + 한 줄 설명(caption · textMuted) + 체크(accentStrong). 최소 44, 누르면 surface2 바탕(확대 없음)
struct MenuRow: View {
  let entry: TMenuEntry
  /// 체크 자리를 둘지(하나 고르기 · 켜고 끄기)
  let marked: Bool
  let on: Bool
  let action: () -> Void
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled

  var body: some View {
    let danger = entry.isDanger
    Button(action: action) {
      HStack(spacing: TenseigoSpace.s3) {
        if let icon = entry.icon {
          icon.size(.md).foregroundStyle(danger ? ts.colors.danger : ts.colors.textMuted)
        }
        VStack(alignment: .leading, spacing: 0) {
          Text(entry.labelText).tenseigoText(ts.type.label, weight: .medium)
          if let description = entry.description {
            Text(description).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
          }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        if marked {
          TIcon(.check, size: .sm).foregroundStyle(ts.colors.accentStrong).opacity(on ? 1 : 0)
        }
      }
      .foregroundStyle(danger ? ts.colors.danger : ts.colors.text)
      .padding(.horizontal, TenseigoSpace.s3)
      .padding(.vertical, TenseigoSpace.s2)
      .frame(minHeight: TenseigoSize.touch)
      .contentShape(Rectangle())
    }
    .buttonStyle(MenuRowStyle())
    .disabled(entry.disabled)
    .opacity(isEnabled && !entry.disabled ? 1 : TenseigoState.disabled)
    .tenseigoFocusRing(cornerRadius: TenseigoRadius.sm)
    .accessibilityAddTraits(marked && on ? .isSelected : [])
  }
}

/// 누르면 surface2 바탕 — 줄은 커지면 어색해서 확대하지 않는다
struct MenuRowStyle: ButtonStyle {
  @Environment(\.tenseigo) private var ts

  func makeBody(configuration: Configuration) -> some View {
    // 움직임은 누름 바탕에만 — 뗄 때 action 이 바꾼 줄 내용(켜고 끄는 체크)까지 따라 움직이지 않게
    configuration.label.animation(configuration.isPressed ? TenseigoEase.standard(TenseigoDuration.instant) : TenseigoEase.standard(TenseigoDuration.fast)) { label in
      label.background(configuration.isPressed ? ts.colors.surface2 : .clear, in: RoundedRectangle(cornerRadius: TenseigoRadius.sm))
    }
  }
}
