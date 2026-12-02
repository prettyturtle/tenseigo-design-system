import SwiftUI

/// 고를 것 하나 — TSelect · TMultiSelect · TCombobox 가 같이 쓴다.
/// `group` 이 같은 칸을 붙여 두면 묶음이 되어 위에 작은 머리글이 붙고, `avatar`(이름으로 얼굴) · `description`(한 줄 설명)을 주면 줄이 늘어난다.
/// `lang`(예: "ja")을 주면 읽기 프로그램이 그 말로 읽는다. `removable` 은 줄 끝 지우기 ×(TCombobox 가 onRemoveOption 을 받을 때)
public struct TSelectOption: Identifiable, Hashable, Sendable {
  public let value: String
  public let label: String
  /// 라벨 앞 짧은 표시(예: 中1)
  public let prefix: String?
  /// 찾기에서도 걸리게 할 낱말(TCombobox)
  public let keywords: [String]
  public let disabled: Bool
  public let group: String?
  public let avatar: String?
  public let description: String?
  public let lang: String?
  public let removable: Bool
  public var id: String { value }

  public init(value: String, label: String, prefix: String? = nil, keywords: [String] = [], disabled: Bool = false, group: String? = nil, avatar: String? = nil, description: String? = nil, lang: String? = nil, removable: Bool = false) {
    self.value = value
    self.label = label
    self.prefix = prefix
    self.keywords = keywords
    self.disabled = disabled
    self.group = group
    self.avatar = avatar
    self.description = description
    self.lang = lang
    self.removable = removable
  }

  /// 라벨 — 언어를 붙여 읽기 프로그램이 그 말로 읽게
  var labelText: AttributedString {
    var text = AttributedString(label)
    if let lang { text.languageIdentifier = lang }
    return text
  }
}

/// 목록을 여는 모양 — popover: 칸에 붙는 목록 · auto: 좁은 화면(가로 compact)이면 아래 시트 · sheet: 늘 시트
public enum TSelectPresentation: Sendable {
  case popover, auto, sheet

  func usesSheet(compact: Bool) -> Bool {
    self == .sheet || (self == .auto && compact)
  }

  /// 열려 있는 동안은 연 때의 갈래(frozen)를 지킨다 — 열린 채 돌리거나 창 크기가 바뀌어 갈래가 바뀌면 열린 목록 · 시트가 사라진다
  func usesSheet(compact: Bool, frozen: Bool?) -> Bool {
    frozen ?? usesSheet(compact: compact)
  }
}

/// 찾기 · 묶음 — 웹 normalizeQuery · filterOptions · groupsOf 와 같은 규칙
enum SelectOptions {
  /// 전각 · 반각(ＡＢＣ · ｶﾅ · ①)과 대소문자를 가리지 않게 — NFKC 후 소문자(언어 설정과 상관없는 유니코드 기본 규칙)
  static func normalize(_ s: String) -> String {
    s.precomposedStringWithCompatibilityMapping.lowercased()
  }

  /// 라벨 · 앞 표시 · 찾기 낱말 어디에든 들어 있으면 남긴다. 빈 검색어면 그대로
  static func filter(_ options: [TSelectOption], query: String) -> [TSelectOption] {
    let q = normalize(query.trimmingCharacters(in: .whitespacesAndNewlines))
    guard !q.isEmpty else { return options }
    return options.filter { o in ([o.label, o.prefix] + o.keywords.map(Optional.some)).contains { $0.map { normalize($0).contains(q) } ?? false } }
  }

  struct Group: Equatable {
    let name: String?
    let items: [TSelectOption]
  }

  /// 이어진 같은 묶음끼리 모은다(묶음 없는 칸은 이름 없이)
  static func groups(_ options: [TSelectOption]) -> [Group] {
    var out: [Group] = []
    for o in options {
      if let last = out.last, last.name == o.group {
        out[out.count - 1] = Group(name: last.name, items: last.items + [o])
      } else {
        out.append(Group(name: o.group, items: [o]))
      }
    }
    return out
  }
}

/// 고르기 — 입력칸처럼 생긴 버튼을 누르면 목록이 열린다(칸 옆 시스템 메뉴, 좁은 화면 · `presentation` 이면 아래 시트).
/// 고르면 가볍게 진동한다. 비활성은 `.disabled(true)`. 고를 때마다 부를 일이 있으면 뒤 클로저(`onValueChange`)
public struct TSelect: View {
  private let label: String
  private let hideLabel: Bool
  private let options: [TSelectOption]
  private let value: Binding<String>
  private let presentation: TSelectPresentation
  private let placeholder: String?
  private let leadingIcon: TIcon?
  private let help: String?
  private let status: TFieldStatus
  private let reserveHelp: Bool
  private let onValueChange: ((String) -> Void)?
  @State private var sheetOpen = false
  /// 연 때의 갈래(시트인가) — 시트가 열린 동안 지킨다
  @State private var frozenSheet: Bool?
  @State private var tick = 0
  @FocusState private var focused: Bool
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled
  @Environment(\.horizontalSizeClass) private var sizeClass

  /// `placeholder` 는 안 골랐을 때 글자(기본 「선택해 주세요」), `hideLabel` 은 라벨을 눈에서만 숨긴다
  public init(
    _ label: String,
    hideLabel: Bool = false,
    options: [TSelectOption],
    value: Binding<String>,
    presentation: TSelectPresentation = .popover,
    placeholder: String? = nil,
    leadingIcon: TIcon? = nil,
    help: String? = nil,
    status: TFieldStatus = .default,
    reserveHelp: Bool = true,
    onValueChange: ((String) -> Void)? = nil
  ) {
    self.label = label
    self.hideLabel = hideLabel
    self.options = options
    self.value = value
    self.presentation = presentation
    self.placeholder = placeholder
    self.leadingIcon = leadingIcon
    self.help = help
    self.status = status
    self.reserveHelp = reserveHelp
    self.onValueChange = onValueChange
  }

  public var body: some View {
    let selected = options.first { $0.value == value.wrappedValue }
    let shown = selected?.label ?? (placeholder ?? ts.messages.ui.select)
    let sheet = presentation.usesSheet(compact: sizeClass == .compact, frozen: frozenSheet)
    // 시트 갈래는 열림 상태를 값에 붙여 읽는다(웹 aria-expanded). 시스템 메뉴는 시스템이 「팝업 버튼」으로 읽고 열면 초점이 메뉴로 간다
    let state = sheet ? Text(verbatim: ", \(TAccordion.stateText(open: sheetOpen, ts.messages.ui))") : Text(verbatim: "")
    TFieldFrame(label, hideLabel: hideLabel, status: status, help: help, reserveHelp: reserveHelp, disabled: !isEnabled, announces: focused || sheetOpen) {
      Group {
        if sheet {
          Button { sheetOpen = true } label: { box(selected, open: sheetOpen) }
            .buttonStyle(.plain)
            .tSheet(isPresented: $sheetOpen, title: label, showClose: true) {
              SelectOptionList(options: options, selected: [value.wrappedValue], marked: true) { v in
                choose(v)
                sheetOpen = false
              }
            }
        } else {
          Menu {
            SelectMenuItems(options: options, selected: value.wrappedValue, choose: choose)
          } label: {
            box(selected, open: false)
          }
          .menuStyle(.button)
          .buttonStyle(.plain)
          .menuOrder(.fixed)
        }
      }
      .focused($focused)
      .accessibilityLabel(label)
      // 고른 값은 그 말로 읽게 — 일본어 보기는 일본어로
      .accessibilityValue((selected.map { Text($0.labelText) } ?? Text(shown)) + state)
      .tenseigoHaptic(.selection, trigger: tick)
    }
    .onChange(of: sheetOpen) { _, now in frozenSheet = now ? sheet : nil }
  }

  /// 칸 — 앞 아이콘 · 고른 값(또는 안내 글자, 한 줄 말줄임) · 아래 꺾쇠(열리면 위로)
  private func box(_ selected: TSelectOption?, open: Bool) -> some View {
    HStack(spacing: TenseigoSpace.s2) {
      if let leadingIcon { leadingIcon.size(.md).foregroundStyle(ts.colors.textMuted) }
      if let selected {
        HStack(spacing: TenseigoSpace.s2) {
          if let prefix = selected.prefix { Text(prefix).tenseigoText(ts.type.body).foregroundStyle(ts.colors.textMuted) }
          Text(selected.labelText).tenseigoText(ts.type.body)
        }
        .lineLimit(1)
      } else {
        Text(placeholder ?? ts.messages.ui.select).tenseigoText(ts.type.body).foregroundStyle(ts.colors.textSubtle).lineLimit(1)
      }
      Spacer(minLength: 0)
      TIcon(.chevronDown, size: .md).foregroundStyle(ts.colors.textMuted)
        .rotationEffect(.degrees(open ? 180 : 0)) // tokens-only: 계약의 「꺾쇠 180° 돎」(각도 토큰 없음)
        .animation(TenseigoEase.standard(TenseigoDuration.fast), value: open)
    }
    .padding(.horizontal, TenseigoComponent.TextField.paddingX(ts.density))
    .frame(maxWidth: .infinity, alignment: .leading)
    .modifier(FieldBox(status: status, focused: focused || open))
    .contentShape(Rectangle())
  }

  private func choose(_ v: String) {
    guard v != value.wrappedValue else { return }
    tick += 1
    value.wrappedValue = v
    onValueChange?(v)
  }
}

/// 시스템 메뉴 안의 칸들 — 묶음은 머리글 있는 Section, 고른 칸에 체크, 설명은 둘째 줄
struct SelectMenuItems: View {
  let options: [TSelectOption]
  let selected: String
  let choose: (String) -> Void
  @Environment(\.displayScale) private var scale
  @Environment(\.tenseigo) private var ts

  var body: some View {
    ForEach(Array(SelectOptions.groups(options).enumerated()), id: \.offset) { _, g in
      if let name = g.name {
        Section(name) { items(g.items) }
      } else {
        Section { items(g.items) }
      }
    }
  }

  private func items(_ list: [TSelectOption]) -> some View {
    ForEach(list) { o in
      Toggle(isOn: Binding(get: { o.value == selected }, set: { _ in choose(o.value) })) {
        Label {
          Text(o.prefix.map { AttributedString("\($0)  ") + o.labelText } ?? o.labelText)
          if let description = o.description { Text(description) }
        } icon: {
          if let name = o.avatar, let image = AvatarMenuImage.make(name, scale: scale, tenseigo: ts) { Image(uiImage: image) }
        }
      }
      .disabled(o.disabled)
    }
  }
}

/// 얼굴을 시스템 메뉴용 그림으로 — 메뉴는 그림만 그리므로 TAvatar 를 원래 색 그대로 옮긴다. 한 번 그린 것은 다시 쓴다(가장 오래 안 쓴 것부터 버리는 상자 — 사람이 많아도 메모리가 끝없이 늘지 않게)
@MainActor enum AvatarMenuImage {
  static let cache: NSCache<NSString, UIImage> = {
    let c = NSCache<NSString, UIImage>()
    c.countLimit = 200 // tokens-only: 메뉴 얼굴 그림을 기억할 수(한 화면 메뉴로 넉넉한 수)
    return c
  }()

  static func make(_ name: String, scale: CGFloat, tenseigo: TenseigoEnvironment) -> UIImage? {
    let key = "\(name)@\(scale)/\(tenseigo.theme)/\(tenseigo.season)" as NSString
    if let hit = cache.object(forKey: key) { return hit }
    let renderer = ImageRenderer(content: TAvatar(name: name, size: .sm, decorative: true).environment(\.tenseigo, tenseigo))
    renderer.scale = scale
    let image = renderer.uiImage?.withRenderingMode(.alwaysOriginal)
    if let image { cache.setObject(image, forKey: key) }
    return image
  }
}

/// 시트 안 목록 — 묶음 머리글(caption 600 · textSubtle, 둘째 묶음부터 위 선) + 칸(최소 44)
struct SelectOptionList: View {
  let options: [TSelectOption]
  let selected: Set<String>
  /// 체크 자리를 둘지
  let marked: Bool
  /// 더 고를 수 없을 때(MultiSelect max) 고르지 않은 칸을 흐린다
  var limitReached = false
  var onRemove: ((TSelectOption) -> Void)?
  /// 화살표로 고른 칸의 값(하드웨어 키보드)
  var active: String? = nil
  let choose: (String) -> Void
  @Environment(\.tenseigo) private var ts

  var body: some View {
    VStack(alignment: .leading, spacing: 0) {
      ForEach(Array(SelectOptions.groups(options).enumerated()), id: \.offset) { i, g in
        VStack(alignment: .leading, spacing: 0) {
          if let name = g.name {
            Text(name).tenseigoText(ts.type.caption, weight: .semibold).foregroundStyle(ts.colors.textSubtle)
              .padding(.horizontal, TenseigoSpace.s3)
              .padding(.top, TenseigoSpace.s2)
              .padding(.bottom, TenseigoSpace.s1)
              .accessibilityAddTraits(.isHeader)
          }
          ForEach(g.items) { o in
            let on = selected.contains(o.value)
            SelectOptionRow(option: o, selected: on, marked: marked, active: active == o.value, onRemove: onRemove.map { remove in { remove(o) } }) { choose(o.value) }
              .disabled(o.disabled || (limitReached && !on))
          }
        }
        .padding(.top, i > 0 ? TenseigoSpace.s1 : 0)
        .overlay(alignment: .top) {
          if i > 0 { Rectangle().fill(ts.colors.border).frame(height: 1) }
        }
      }
    }
    // 줄 안쪽 여백만큼 내어 두어 칸 글자가 시트 제목과 같은 줄에서 시작한다
    .padding(.horizontal, -TenseigoSpace.s3)
  }
}

/// 목록 칸 하나 — 얼굴 · 앞 표시 · 라벨(label 400, 고르면 accentStrong) · 한 줄 설명 · 체크 · 지우기 ×
struct SelectOptionRow: View {
  let option: TSelectOption
  let selected: Bool
  let marked: Bool
  /// 화살표로 고른 칸 — 웹 활성 줄(bg-surface-2)
  var active = false
  var onRemove: (() -> Void)?
  let action: () -> Void
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled

  var body: some View {
    HStack(spacing: 0) {
      Button(action: action) {
        HStack(spacing: TenseigoSpace.s3) {
          if let avatar = option.avatar { TAvatar(name: avatar, size: .sm, decorative: true) }
          VStack(alignment: .leading, spacing: 0) {
            HStack(spacing: TenseigoSpace.s2) {
              if let prefix = option.prefix { Text(prefix).tenseigoText(ts.type.label, weight: .regular).foregroundStyle(ts.colors.textMuted) }
              Text(option.labelText).tenseigoText(ts.type.label, weight: .regular)
            }
            if let description = option.description {
              Text(description).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
            }
          }
          .frame(maxWidth: .infinity, alignment: .leading)
          if marked {
            TIcon(.check, size: .sm).foregroundStyle(ts.colors.accentStrong).opacity(selected ? 1 : 0)
              .animation(TenseigoEase.standard(TenseigoDuration.fast), value: selected)
          }
        }
        .foregroundStyle(selected ? ts.colors.accentStrong : ts.colors.text)
        .padding(.horizontal, TenseigoSpace.s3)
        .padding(.vertical, TenseigoSpace.s2)
        .frame(minHeight: TenseigoSize.touch)
        .background(active ? ts.colors.surface2 : .clear, in: RoundedRectangle(cornerRadius: TenseigoRadius.sm))
        .contentShape(Rectangle())
      }
      .buttonStyle(MenuRowStyle())
      .tenseigoFocusRing(cornerRadius: TenseigoRadius.sm)
      .accessibilityAddTraits(selected ? .isSelected : [])
      if let onRemove {
        TIconButton(TenseigoMessages.fill(ts.messages.ui.removeTag, ["label": option.label]), icon: .x, size: .sm, action: onRemove)
      }
    }
    .opacity(isEnabled ? 1 : TenseigoState.disabled)
  }
}
