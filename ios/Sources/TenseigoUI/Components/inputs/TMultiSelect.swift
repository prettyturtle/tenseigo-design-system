import SwiftUI

/// 여러 개 고르기 — TSelect 와 같은 칸을 누르면 목록이 열리고, 칸을 고를 때마다 ✓ 가 켜지고 꺼진다(목록은 열린 채).
/// 고른 것은 칸 안의 지울 수 있는 태그로, `maxTags` 를 넘으면 「N개 선택됨」 한 줄로 줄인다(`wrapTags` 면 줄이지 않고 칸이 여러 줄로 자란다).
/// `max` 에 닿으면 고르지 않은 칸은 고를 수 없고 도움말 줄에 알린다. `searchable` 이면 목록 위 찾기 칸으로 좁힌다. 비활성은 `.disabled(true)`(태그 × 도 없어진다)
public struct TMultiSelect: View {
  private let label: String
  private let hideLabel: Bool
  private let options: [TSelectOption]
  private let selection: Binding<[String]>
  private let presentation: TSelectPresentation
  private let searchable: Bool
  private let max: Int?
  private let maxTags: Int
  private let wrapTags: Bool
  private let tagTone: TTag.Tone
  private let placeholder: String?
  private let emptyText: String?
  private let leadingIcon: TIcon?
  private let help: String?
  private let status: TFieldStatus
  private let reserveHelp: Bool
  @State private var open = false
  @State private var tick = 0
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled
  @Environment(\.horizontalSizeClass) private var sizeClass

  /// `selection` 은 고른 값들(고른 순서대로)
  public init(
    _ label: String,
    hideLabel: Bool = false,
    options: [TSelectOption],
    selection: Binding<[String]>,
    presentation: TSelectPresentation = .popover,
    searchable: Bool = false,
    max: Int? = nil,
    maxTags: Int = 2,
    wrapTags: Bool = false,
    tagTone: TTag.Tone = .neutral,
    placeholder: String? = nil,
    emptyText: String? = nil,
    leadingIcon: TIcon? = nil,
    help: String? = nil,
    status: TFieldStatus = .default,
    reserveHelp: Bool = true
  ) {
    self.label = label
    self.hideLabel = hideLabel
    self.options = options
    self.selection = selection
    self.presentation = presentation
    self.searchable = searchable
    self.max = max
    self.maxTags = maxTags
    self.wrapTags = wrapTags
    self.tagTone = tagTone
    self.placeholder = placeholder
    self.emptyText = emptyText
    self.leadingIcon = leadingIcon
    self.help = help
    self.status = status
    self.reserveHelp = reserveHelp
  }

  public var body: some View {
    let ui = ts.messages.ui
    let picked = Self.picked(selection.wrappedValue, in: options)
    // 최대 판정은 toggled 와 같은 기준 — 목록에 있는 고른 값 수
    let atLimit = Self.atLimit(count: picked.count, max: max)
    let shownHelp = help ?? (atLimit ? max.map { TenseigoMessages.fill(ui.multiSelectMax, ["n": $0]) } : nil)
    TFieldFrame(label, hideLabel: hideLabel, status: status, help: shownHelp, reserveHelp: reserveHelp, disabled: !isEnabled) {
      Group {
        if presentation.usesSheet(compact: sizeClass == .compact) {
          field(picked, show: { open = true })
            .tSheet(isPresented: $open, title: label, showClose: true) { panel(atLimit: atLimit) }
        } else {
          TPopover(label: label, isPresented: $open) { _ in
            panel(atLimit: atLimit)
          } trigger: { toggle in
            field(picked, show: toggle)
          }
        }
      }
      .tenseigoHaptic(.selection, trigger: tick)
    }
  }

  private func panel(atLimit: Bool) -> some View {
    SelectPanel(options: options, selected: Set(selection.wrappedValue), searchable: searchable, emptyText: emptyText, limitReached: atLimit, choose: toggle)
      // 찾는 중에 목록을 골라도 키보드가 그대로 — 이어서 찾는다
      .tenseigoKeepsKeyboard()
  }

  /// 칸 — 앞 아이콘 · 태그(또는 「N개 선택됨」 · 안내 글자) · 꺾쇠. 칸 전체가 목록을 여는 버튼이고 태그의 × 만 따로 누른다
  private func field(_ picked: [TSelectOption], show: @escaping () -> Void) -> some View {
    let ui = ts.messages.ui
    let summary = Self.summary(count: picked.count, maxTags: maxTags, wrapTags: wrapTags)
    return ZStack(alignment: .leading) {
      Button(action: show) {
        Color.clear.frame(maxWidth: .infinity, maxHeight: .infinity).contentShape(Rectangle())
      }
      .buttonStyle(.plain)
      .accessibilityLabel(label)
      .accessibilityValue(picked.isEmpty ? (placeholder ?? ui.select) : TenseigoMessages.fill(ui.multiSelectCount, ["n": picked.count]))
      HStack(spacing: TenseigoSpace.s2) {
        if let leadingIcon { leadingIcon.size(.md).foregroundStyle(ts.colors.textMuted).allowsHitTesting(false) }
        switch summary {
        case .placeholder:
          // 칸 단추가 같은 글을 값으로 읽으므로 보이기만 한다(두 번 읽히지 않게)
          Text(placeholder ?? ui.select).tenseigoText(ts.type.body).foregroundStyle(ts.colors.textSubtle).lineLimit(1).allowsHitTesting(false)
            .accessibilityHidden(true)
        case .count:
          Text(TenseigoMessages.fill(ui.multiSelectCount, ["n": picked.count])).tenseigoText(ts.type.body).lineLimit(1).allowsHitTesting(false)
            .accessibilityHidden(true)
        case .tags:
          Group {
            if wrapTags {
              TFlowLayout(spacing: TenseigoSpace.s1) { tags(picked) }
                .padding(.vertical, TenseigoSpace.s2)
            } else {
              HStack(spacing: TenseigoSpace.s1) { tags(picked) }.lineLimit(1)
            }
          }
          // 태그 바탕이 아래 칸 단추의 누름을 가린다 — 태그 위를 눌러도 목록이 열리게(× 는 안쪽 단추가 먼저 받는다)
          .onTapGesture { if isEnabled { show() } }
        }
        Spacer(minLength: 0)
        TIcon(.chevronDown, size: .md).foregroundStyle(ts.colors.textMuted)
          .rotationEffect(.degrees(open ? 180 : 0)) // tokens-only: 계약의 「꺾쇠 180° 돎」(각도 토큰 없음)
          .animation(TenseigoEase.standard(TenseigoDuration.fast), value: open)
          .allowsHitTesting(false)
      }
      .padding(.horizontal, TenseigoComponent.TextField.paddingX(ts.density))
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .modifier(FieldBox(status: status, focused: open, autoHeight: wrapTags))
    .frame(minHeight: wrapTags ? TenseigoComponent.TextField.height(ts.density) : nil)
  }

  private func tags(_ picked: [TSelectOption]) -> some View {
    ForEach(picked) { o in
      TTag(o.label, tone: tagTone, size: .sm, onRemove: isEnabled ? { remove(o.value) } : nil,
           removeLabel: TenseigoMessages.fill(ts.messages.ui.removeTag, ["label": o.label]))
    }
  }

  private func toggle(_ v: String) {
    let next = Self.toggled(selection.wrappedValue, value: v, max: max, known: Set(options.map(\.value)))
    guard next != selection.wrappedValue else { return }
    tick += 1
    selection.wrappedValue = next
  }

  private func remove(_ v: String) {
    tick += 1
    selection.wrappedValue.removeAll { $0 == v }
  }

  // MARK: - 화면과 테스트가 같이 쓰는 규칙

  /// 고른 값의 칸들 — 고른 순서대로, 목록에 없는 값은 뺀다
  nonisolated static func picked(_ values: [String], in options: [TSelectOption]) -> [TSelectOption] {
    values.compactMap { v in options.first { $0.value == v } }
  }

  nonisolated static func atLimit(count: Int, max: Int?) -> Bool {
    max.map { count >= $0 } ?? false
  }

  /// 고르거나 빼기 — 이미 있으면 빼고, 없으면 끝에 더한다(최대에 닿았으면 더하지 않는다).
  /// 최대는 목록에 있는 고른 값(`known`)으로 센다 — 칸에 보이는 수 · 도움말과 같은 기준. known 이 nil 이면 모두 센다
  nonisolated static func toggled(_ values: [String], value: String, max: Int?, known: Set<String>? = nil) -> [String] {
    if values.contains(value) { return values.filter { $0 != value } }
    let count = known.map { k in values.filter { k.contains($0) }.count } ?? values.count
    if atLimit(count: count, max: max) { return values }
    return values + [value]
  }

  enum Summary: Equatable {
    case placeholder, tags, count
  }

  /// 칸에 무엇을 보일지 — 개수로만 정한다(첫 그림이 너비를 재지 않게)
  nonisolated static func summary(count: Int, maxTags: Int, wrapTags: Bool) -> Summary {
    if count == 0 { return .placeholder }
    return wrapTags || count <= maxTags ? .tags : .count
  }
}

/// 목록 겹침 · 시트의 내용 — 찾기 칸(선택) + 칸들 + 맞는 것이 없을 때 한 줄. 목록이 길면 구른다
struct SelectPanel: View {
  let options: [TSelectOption]
  let selected: Set<String>
  let searchable: Bool
  let emptyText: String?
  var limitReached = false
  var marked = true
  var onRemove: ((TSelectOption) -> Void)?
  /// 찾기 칸 글자를 부르는 쪽이 가질 때(TCombobox freeText — 친 글자가 곧 값)
  var query: Binding<String>? = nil
  /// 찾기 칸에서 Return — 주면 친 글자로 부른다(TCombobox freeText)
  var onSubmit: ((String) -> Void)? = nil
  let choose: (String) -> Void
  /// 찾기 칸에 보이는 글자
  @State private var draft = ""
  /// 좁히기에 쓰는 글자 — 입력기 조합이 끝난 것만(조합 중 글자로 좁히면 목록이 들썩인다)
  @State private var settled = ""
  @State private var probe = EditProbe()
  @State private var listHeight: CGFloat = 0
  @FocusState private var searchFocused: Bool
  @Environment(\.tenseigo) private var ts

  private var searchText: Binding<String> { query ?? $draft }

  var body: some View {
    let shown = SelectOptions.filter(options, query: query == nil ? settled : searchText.wrappedValue)
    VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
      if searchable {
        HStack(spacing: TenseigoSpace.s2) {
          TIcon(.search, size: .md).foregroundStyle(ts.colors.textMuted)
          TextField(ts.messages.ui.search, text: searchText)
            .tenseigoText(ts.type.body)
            .textInputAutocapitalization(.never)
            .autocorrectionDisabled()
            .focused($searchFocused)
            .onSubmit { onSubmit?(searchText.wrappedValue) }
            .onChange(of: draft) { _, now in if !probe.isComposing { settled = now } }
            .onReceive(NotificationCenter.default.publisher(for: UITextField.textDidBeginEditingNotification)) { note in
              guard let f = note.object as? (UIView & UITextInput) else { return }
              DispatchQueue.main.async { if searchFocused, f.isFirstResponder { probe.field = f } }
            }
            .onReceive(NotificationCenter.default.publisher(for: UITextField.textDidChangeNotification)) { note in
              // 조합이 끝나는 순간 그 글자로 좁힌다
              guard let f = probe.field, (note.object as AnyObject) === f, f.markedTextRange == nil else { return }
              DispatchQueue.main.async { settled = draft }
            }
        }
        .padding(.horizontal, TenseigoComponent.TextField.paddingX(ts.density))
        .modifier(FieldBox(round: true))
      }
      if shown.isEmpty {
        Text(emptyText ?? ts.messages.ui.noMatch).tenseigoText(ts.type.label, weight: .regular).foregroundStyle(ts.colors.textMuted)
          .frame(minHeight: TenseigoSize.touch)
      } else {
        // 목록 높이를 알려 주어 떠 있는 겹침이 내용만큼 크고, 화면이 모자라면 줄어들며 구른다
        ScrollView {
          SelectOptionList(options: shown, selected: selected, marked: marked, limitReached: limitReached, onRemove: onRemove, choose: choose)
            .padding(.horizontal, TenseigoSpace.s3)
            .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { listHeight = $0 }
        }
        .scrollBounceBehavior(.basedOnSize)
        // 찾은 뒤 목록을 굴리면 키보드를 내려 가린 줄을 보이게(iOS 찾기 목록 관례)
        .scrollDismissesKeyboard(.immediately)
        .frame(minHeight: 0, idealHeight: listHeight, maxHeight: listHeight)
        .padding(.horizontal, -TenseigoSpace.s3)
      }
    }
  }
}
