import SwiftUI

/// 메뉴 한 줄 — TMenu · .tContextMenu · .tActionSheet 가 같이 쓴다.
/// `.item` 은 고르면 닫히는 행동, `.toggle` 은 켜고 끄는 항목(눌러도 메뉴가 닫히지 않는다), `.separator` 는 묶음 사이 선
public struct TMenuEntry {
  enum Kind {
    case item(danger: Bool)
    case toggle(Binding<Bool>)
    case separator
  }

  let kind: Kind
  let value: String
  let label: String
  let icon: TIcon?
  let description: String?
  let disabled: Bool
  /// 이름의 언어(일본어 항목이면 "ja") — 읽기 프로그램이 그 언어로 읽는다
  let lang: String?

  /// 고르면 닫히는 행동. `description` 은 이름 아래 한 줄 설명, `danger` 는 되돌리기 어려운 행동(빨간 글자 — 이름에도 동작을 쓴다)
  public static func item(value: String, label: String, icon: TIcon? = nil, description: String? = nil, danger: Bool = false, disabled: Bool = false, lang: String? = nil) -> TMenuEntry {
    TMenuEntry(kind: .item(danger: danger), value: value, label: label, icon: icon, description: description, disabled: disabled, lang: lang)
  }

  /// 켜고 끄는 항목 — 켜짐은 앱이 들고 있고, 눌러도 메뉴가 닫히지 않는다
  public static func toggle(value: String, label: String, icon: TIcon? = nil, lang: String? = nil, isOn: Binding<Bool>) -> TMenuEntry {
    TMenuEntry(kind: .toggle(isOn), value: value, label: label, icon: icon, description: nil, disabled: false, lang: lang)
  }

  /// 묶음 사이 가는 선
  public static var separator: TMenuEntry {
    TMenuEntry(kind: .separator, value: "", label: "", icon: nil, description: nil, disabled: false, lang: nil)
  }

  var isDanger: Bool {
    if case .item(danger: true) = kind { return true }
    return false
  }

  /// 이름 — 언어를 붙여 읽기 프로그램이 일본어 항목을 일본어로 읽게
  var labelText: AttributedString {
    var text = AttributedString(label)
    if let lang { text.languageIdentifier = lang }
    return text
  }
}

/// 버튼을 누르면 펼쳐지는 행동 목록(시스템 메뉴 모양). 고르면 닫히고 포커스는 연 버튼으로 돌아간다.
/// `selectedValue` 를 주면 하나 고르기 메뉴(정렬 순서 등) — 그 항목에 체크. 위험 항목은 빨간 글자.
/// 말풍선 메뉴에서는 트리거가 모양만 그린다 — 누름은 시스템 메뉴가 받으므로 트리거가 받은 `toggle` 은 시트로 열 때만 쓰인다.
public struct TMenu<Trigger: View>: View {
  /// 여는 모양 — popover: 트리거 옆 메뉴 · auto: 좁은 화면(가로 compact)이면 아래 시트(맨 아래 「취소」) · sheet: 늘 시트
  public enum Presentation: Sendable {
    case popover, auto, sheet
  }

  private let label: String
  private let presentation: Presentation
  private let items: [TMenuEntry]
  private let selectedValue: String?
  private let onSelect: (String) -> Void
  private let trigger: (_ toggle: @escaping () -> Void) -> Trigger
  @State private var tick = 0
  @State private var sheetOpen = false
  /// 시트로 연 동안은 시트 갈래를 지킨다 — 열린 채 회전 · 창 크기가 바뀌어 auto 의 갈래가 바뀌면 시트가 사라지므로.
  /// 말풍선 메뉴(시스템 Menu)는 화면 폭이 바뀌면 시스템이 스스로 닫는다
  @State private var frozenSheet: Bool?
  /// 키보드(Return · Space)로 연 것인가 — 트리거에 포커스가 있고 그 키를 누른 직후일 때만(웹은 click 횟수 0 으로 가린다).
  /// 포커스만 보면 키보드로 닫은 뒤 손가락으로 다시 누를 때도 키보드로 잘못 가린다
  @State private var openedByKeyboard = false
  @State private var keyPressed = false
  @FocusState private var triggerFocused: Bool
  @Environment(\.horizontalSizeClass) private var sizeClass

  /// `label` 은 읽어 주는 이름(예: 「더 보기」)
  public init(
    label: String,
    presentation: Presentation = .popover,
    items: [TMenuEntry],
    selectedValue: String? = nil,
    onSelect: @escaping (String) -> Void = { _ in },
    @ViewBuilder trigger: @escaping (_ toggle: @escaping () -> Void) -> Trigger
  ) {
    self.label = label
    self.presentation = presentation
    self.items = items
    self.selectedValue = selectedValue
    self.onSelect = onSelect
    self.trigger = trigger
  }

  public var body: some View {
    if Self.usesSheet(presentation, compact: sizeClass == .compact, frozen: frozenSheet) {
      trigger {
        openedByKeyboard = triggerFocused && keyPressed
        keyPressed = false
        frozenSheet = true
        sheetOpen = true
      }
        .focused($triggerFocused)
        .onKeyPress(keys: [.return, .space]) { _ in
          keyPressed = true
          return .ignored
        }
        .onChange(of: triggerFocused) { _, focused in if !focused { keyPressed = false } }
        .modifier(ActionSheetModifier(
          isPresented: $sheetOpen, contained: false, label: label, title: nil, description: nil,
          actions: items, selectedValue: selectedValue, cancelLabel: nil, openFocus: Self.sheetFocus(openedByKeyboard: openedByKeyboard),
          onClosed: { frozenSheet = nil }, onSelect: choose
        ))
        .tenseigoHaptic(.selection, trigger: tick)
    } else {
      popoverMenu
    }
  }

  /// 시트로 열지 — auto 는 휴대폰처럼 좁은 화면에서만. 시트로 연 동안(frozen)은 그 갈래 그대로
  nonisolated static func usesSheet(_ p: Presentation, compact: Bool, frozen: Bool? = nil) -> Bool {
    frozen ?? (p == .sheet || (p == .auto && compact))
  }

  /// 시트로 열 때 포커스 — 키보드로 열면 고른(없으면 첫) 항목에 키보드 포커스, 손가락 · 포인터로 열면 키보드 포커스는 옮기지 않는다(포커스 고리가 이미 고른 것처럼 보이지 않게). VoiceOver 는 어느 쪽이든 그 항목으로
  nonisolated static func sheetFocus(openedByKeyboard: Bool) -> MenuOpenFocus {
    openedByKeyboard ? .item : .voiceOver
  }

  private var popoverMenu: some View {
    Menu {
      TMenuItems(items: items, selectedValue: selectedValue, onSelect: choose)
    } label: {
      // 트리거 모양만 — 안의 버튼이 누름을 가로채면 메뉴가 열리지 않는다
      trigger {}
        .allowsHitTesting(false)
        .contentShape(Rectangle())
    }
    .menuStyle(.button)
    .buttonStyle(.plain)
    .menuOrder(.fixed)
    .accessibilityLabel(label)
    .tenseigoHaptic(.selection, trigger: tick)
  }

  private func choose(_ value: String) {
    tick += 1
    onSelect(value)
  }
}

/// 시스템 메뉴 안의 항목들 — 아이콘은 TIcon 과 같은 lucide 그림(시스템 메뉴는 그림만 그리므로 템플릿 그림으로 옮긴다)
struct TMenuItems: View {
  let items: [TMenuEntry]
  let selectedValue: String?
  let onSelect: (String) -> Void
  @Environment(\.displayScale) private var scale
  @Environment(\.tenseigo) private var ts

  var body: some View {
    ForEach(Array(items.enumerated()), id: \.offset) { _, entry in
      switch entry.kind {
      case .separator:
        Divider()
      case .toggle(let isOn):
        Toggle(isOn: isOn) { title(entry) }
          .menuActionDismissBehavior(.disabled)
      case .item(let danger):
        if let selectedValue, !danger {
          // 하나 고르기 — 고른 항목에 체크. 위험 항목은 체크 대신 빨간 행동으로(아래 갈래)
          Toggle(isOn: Binding(get: { entry.value == selectedValue }, set: { _ in onSelect(entry.value) })) { title(entry) }
            .disabled(entry.disabled)
        } else {
          Button(role: danger ? .destructive : nil) { onSelect(entry.value) } label: { title(entry) }
            .disabled(entry.disabled)
        }
      }
    }
  }

  @ViewBuilder private func title(_ entry: TMenuEntry) -> some View {
    Label {
      Text(entry.labelText)
      if let description = entry.description { Text(description) }
    } icon: {
      if let icon = entry.icon, let image = MenuIconImage.make(icon, scale: scale, color: ts.colors.text) {
        Image(uiImage: image)
      }
    }
  }
}

/// lucide 아이콘을 시스템 메뉴용 템플릿 그림으로 — 색은 메뉴가 입힌다. 한 번 그린 것은 다시 쓴다
@MainActor enum MenuIconImage {
  private static var cache: [String: UIImage] = [:]

  static func make(_ icon: TIcon, scale: CGFloat, color: Color) -> UIImage? {
    let key = "\(icon.name.rawValue)@\(scale)"
    if let hit = cache[key] { return hit }
    // 색은 템플릿이라 버려진다 — 그리기에만 쓴다
    let renderer = ImageRenderer(content: icon.size(.md).foregroundStyle(color))
    renderer.scale = scale
    let image = renderer.uiImage?.withRenderingMode(.alwaysTemplate)
    cache[key] = image
    return image
  }
}

extension View {
  /// 길게 누르기 · iPad 오른쪽 클릭 · 키보드 메뉴 키로 그 자리에 여는 메뉴(시스템이 대상을 떠오르게 그린다). 항목은 TMenu 와 같다.
  /// 지름길일 뿐이라 같은 행동을 늘 보이는 TMenu 버튼으로도 할 수 있어야 한다. `disabled` 면 가로채지 않는다.
  /// `label` 은 웹 · Android 와 맞춘 메뉴 이름 — iOS 는 시스템이 길게 누름 메뉴를 「메뉴 보기」 동작으로 읽어 주므로 따로 붙이지 않는다
  public func tContextMenu(label: String, items: [TMenuEntry], selectedValue: String? = nil, disabled: Bool = false, onSelect: @escaping (String) -> Void = { _ in }) -> some View {
    modifier(ContextMenuModifier(label: label, items: items, selectedValue: selectedValue, disabled: disabled, onSelect: onSelect))
  }
}

/// 진동은 시스템이 메뉴를 열 때 낸다(계약: 길게 눌러 열림) — 고를 때는 더하지 않는다
private struct ContextMenuModifier: ViewModifier {
  let label: String
  let items: [TMenuEntry]
  let selectedValue: String?
  let disabled: Bool
  let onSelect: (String) -> Void

  func body(content: Content) -> some View {
    if disabled {
      content
    } else {
      content
        .contextMenu {
          TMenuItems(items: items, selectedValue: selectedValue, onSelect: onSelect)
        }
    }
  }
}
