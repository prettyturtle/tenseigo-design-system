import SwiftUI

/// 찾기 글자 맞추기 — 전각 · 반각(ＡＢＣ · ｶﾅ)과 대소문자를 가리지 않는다(웹 lib/normalize 와 같다)
enum TextMatch {
  /// NFKC 로 전각 · 반각을 맞추고 소문자로
  static func normalize(_ s: String) -> String { s.precomposedStringWithCompatibilityMapping.lowercased() }

  /// fields 어디에든 query 가 들어 있나. 앞뒤 공백을 뺀 query 가 비었으면 true
  static func matches(_ query: String, _ fields: [String?]) -> Bool {
    let q = normalize(query.trimmingCharacters(in: .whitespacesAndNewlines))
    return q.isEmpty || fields.contains { $0.map { normalize($0).contains(q) } ?? false }
  }
}

/// 태그 입력 — 글자를 치고 Enter(완료)나 쉼표를 누르면 지울 수 있는 태그가 된다. 겹치는 태그는 더하지 않고,
/// 쉼표로 이은 글을 붙여넣으면 나눠 넣는다. 태그가 늘면 줄을 바꿔 상자가 자란다. 추천을 주면 칸 아래에 좁혀진 추천 줄이 보인다.
public struct TTagInput: View {
  @Binding private var tags: [String]
  private let label: String
  private let suggestions: [String]?
  private let max: Int?
  private let placeholder: String?
  private let help: String?
  private let reserveHelp: Bool
  private let status: TFieldStatus
  private let leadingIcon: TIcon?
  private let hideLabel: Bool
  /// 칸 글자 — 태그가 있으면 맨 앞에 보이지 않는 표식(TTagInput.mark)이 있다. 친 글자는 `typed`
  @State private var draft = ""
  @State private var selection: TextSelection?
  @State private var adds = 0
  @FocusState private var focused: Bool
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled

  /// `suggestions` 는 고를 수 있는 추천(글자를 치면 좁혀진다), `max` 는 태그 최대 개수 — 닿으면 더 넣지 않고 도움말 줄에 알린다
  public init(_ label: String, tags: Binding<[String]>, suggestions: [String]? = nil, max: Int? = nil, placeholder: String? = nil, help: String? = nil, reserveHelp: Bool = true, status: TFieldStatus = .default, leadingIcon: TIcon? = nil, hideLabel: Bool = false) {
    _tags = tags
    self.label = label
    self.suggestions = suggestions
    self.max = max
    self.placeholder = placeholder
    self.help = help
    self.reserveHelp = reserveHelp
    self.status = status
    self.leadingIcon = leadingIcon
    self.hideLabel = hideLabel
  }

  public var body: some View {
    let t = ts.messages.ui
    let atMax = max.map { tags.count >= $0 } ?? false
    let matches = Self.matches(suggestions ?? [], taken: tags, query: typed)
    let helpText = help ?? (atMax ? max.map { TenseigoMessages.fill(t.tagInputMax, ["n": $0]) } : nil)
    TFieldFrame(label, hideLabel: hideLabel, status: status, result: nil, help: helpText, aside: nil, reserveHelp: reserveHelp, disabled: !isEnabled, describesItself: false, content:
      VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
        HStack(alignment: .center, spacing: TenseigoSpace.s1) {
          if let leadingIcon {
            leadingIcon.size(.md).foregroundStyle(focused ? ts.colors.accentStrong : ts.colors.textSubtle)
              // 색만 옮겨 간다(웹 transition-colors) — 상자 움직임은 FieldBox 가 칠에만 건다
              .animation(TenseigoEase.standard(TenseigoDuration.fast), value: focused)
              .accessibilityHidden(true)
          }
          TFlowLayout(spacing: TenseigoSpace.s1) {
            ForEach(Array(tags.enumerated()), id: \.element) { i, tag in
              TTag(tag, size: .sm, onRemove: isEnabled ? { remove(i) } : nil)
            }
            TextField(label, text: $draft, selection: $selection, prompt: Text(tags.isEmpty ? placeholder ?? t.tagInputPlaceholder : "").foregroundStyle(ts.colors.textSubtle))
              .accessibilityLabel(label)
              .tenseigoText(ts.type.body)
              .focused($focused)
              // 읽어 주는 값은 친 글자만 — 표식은 읽지 않게
              .accessibilityValue(typed)
              .submitLabel(.done)
              .onSubmit {
                // 빈 칸에서 완료를 누르면 다 친 것이다 — 칸을 놓아 키보드를 내린다
                let any = !typed.trimmingCharacters(in: .whitespaces).isEmpty
                commit([typed])
                // 넣은 뒤에는 시스템이 놓은 칸을 다시 잡아 이어서 친다
                if any { focused = true }
              }
              // 빈 칸에서 지우기는 마지막 태그를 지운다 — 하드웨어 Backspace 는 여기서, 화면 키보드는 표식이 지워지는 것으로(onChange(of: draft))
              .onKeyPress(.delete) {
                guard let next = Self.afterBackspace(draft: typed, tags: tags) else { return .ignored }
                tags = next
                return .handled
              }
              .fixedSize()
              .frame(minWidth: TenseigoSpace.s16 * 2, alignment: .leading)
              .disabled(atMax)
          }
          .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(.horizontal, TenseigoComponent.TextField.paddingX(ts.density))
        .padding(.vertical, TenseigoSpace.s1)
        .frame(minHeight: TenseigoComponent.TextField.height(ts.density))
        .modifier(FieldBox(status: status, focused: focused, autoHeight: true))
        .contentShape(Rectangle())
        .onTapGesture { if isEnabled { focused = true } }
        // 칩 지우기 · 추천을 눌러도 키보드가 그대로
        .tenseigoKeepsKeyboard()
        if focused, !atMax, !matches.isEmpty {
          suggestionList(matches).tenseigoKeepsKeyboard()
        }
      }
    )
    .onChange(of: draft) { old, now in
      // 화면 키보드의 지우기는 빈 칸에서 SwiftUI 에 아무것도 알리지 않는다 — 표식만 있던 칸이 비면 그게 빈 칸 지우기다
      if Self.deletedOnEmpty(old: old, now: now), !tags.isEmpty {
        tags.removeLast()
        draft = Self.fieldText("", hasTags: !tags.isEmpty)
        return
      }
      // 맨 앞에 끼워 친 뒤 다 지우기 · 전체 선택 지우기로 표식이 사라졌으면 되살린다 — 그래야 다음 지우기가 태그에 닿는다
      if let fixed = Self.restoredMark(now: now, hasTags: !tags.isEmpty) {
        draft = fixed
        return
      }
      // 쉼표 · 읽점 · 줄바꿈이 들어오면 그 앞까지 넣고 뒤는 계속 친다
      if now.contains(where: Self.isSeparator) {
        let parts = Self.typed(now).split(omittingEmptySubsequences: false, whereSeparator: Self.isSeparator).map(String.init)
        commit(Array(parts.dropLast()), rest: parts.last ?? "")
      }
    }
    // 커서가 표식 앞에 서면 지우기가 먹지 않는다 — 친 글자가 없으면 끝으로 옮긴다
    .onChange(of: selection) { _, now in
      if let fixed = Self.caretPastMark(draft, now) { selection = fixed }
    }
    .tenseigoHaptic(.selection, trigger: adds)
    // 바깥에서 같은 태그가 두 번 들어오면 하나로 — 목록 id 가 겹치지 않게
    .onChange(of: tags, initial: true) { _, now in
      let unique = Self.add([], now, max: nil)
      if unique.count != now.count { tags = unique }
      // 표식은 태그가 있을 때만 — 태그가 없으면 안내 글자(prompt)가 보이게
      let field = Self.fieldText(typed, hasTags: !now.isEmpty)
      if field != draft { draft = field }
    }
  }

  private func suggestionList(_ matches: [String]) -> some View {
    VStack(spacing: 0) {
      ForEach(matches.prefix(6), id: \.self) { s in
        Button { commit([s]) } label: {
          Text(s).tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
            .frame(maxWidth: .infinity, minHeight: TenseigoSize.touch, alignment: .leading)
            .padding(.horizontal, TenseigoSpace.s3)
            .contentShape(Rectangle())
        }
        // 목록 줄은 줄어들지 않고 바탕이 옅게 깔린다(TActionSheet · TSelect 줄과 같다)
        .buttonStyle(MenuRowStyle())
      }
    }
    .background(ts.colors.surfaceRaised, in: RoundedRectangle(cornerRadius: TenseigoRadius.md))
    .overlay { RoundedRectangle(cornerRadius: TenseigoRadius.md).strokeBorder(ts.colors.border, lineWidth: 1) }
  }

  private func commit(_ incoming: [String], rest: String = "") {
    let next = Self.add(tags, Self.split(incoming.joined(separator: ",")), max: max)
    if next.count != tags.count {
      adds += 1
      tags = next
    }
    draft = Self.fieldText(rest, hasTags: !tags.isEmpty)
  }

  /// 칸에 친 글자(표식을 뺀 것)
  private var typed: String { Self.typed(draft) }

  private func remove(_ i: Int) {
    guard tags.indices.contains(i) else { return }
    tags.remove(at: i)
    focused = true
  }

  // MARK: 화면 키보드의 빈 칸 지우기

  /// 폭 없는 공백 — 태그가 있을 때 칸 맨 앞에 두어, 화면 키보드의 지우기가 이것을 지우면 빈 칸 지우기로 안다
  nonisolated static let mark = "\u{200B}"

  /// 표식을 쓰나 — 화면 키보드가 있는 iOS 만. 맥은 하드웨어 delete 가 .onKeyPress 로 오므로 칸 글자를 건드리지 않는다
  #if os(iOS)
  nonisolated static let usesMark = true
  #else
  nonisolated static let usesMark = false
  #endif

  /// 칸에 넣을 글자 — 태그가 있으면(iOS) 표식 + 친 글자
  nonisolated static func fieldText(_ typed: String, hasTags: Bool) -> String {
    hasTags && usesMark ? mark + typed : typed
  }

  /// 칸 글자에서 표식을 뺀 친 글자
  nonisolated static func typed(_ field: String) -> String {
    field.replacingOccurrences(of: mark, with: "")
  }

  /// 표식만 있던 칸이 비었다 — 빈 칸에서 지우기를 눌렀다
  nonisolated static func deletedOnEmpty(old: String, now: String) -> Bool {
    old == mark && now.isEmpty
  }

  /// 표식이 사라진 칸이면 되살린 칸 글자 — 태그가 있고 친 글자가 없는데 칸이 표식 하나가 아니면 표식만 남긴다(iOS)
  nonisolated static func restoredMark(now: String, hasTags: Bool) -> String? {
    guard usesMark, hasTags, typed(now).isEmpty, now != mark else { return nil }
    return mark
  }

  /// 친 글자 없이 커서가 표식 앞(맨 앞)에 섰으면 표식 뒤로 옮길 자리
  nonisolated static func caretPastMark(_ field: String, _ selection: TextSelection?) -> TextSelection? {
    guard field == mark, case .selection(let r)? = selection?.indices, r.isEmpty, r.lowerBound == field.startIndex else { return nil }
    return TextSelection(insertionPoint: field.endIndex)
  }

  // MARK: 규칙 — 웹 TagInput 과 같다

  nonisolated static func isSeparator(_ c: Character) -> Bool { ",，、\n\r\t".contains(c) }

  /// 붙여넣은 글을 태그 조각으로 — 앞뒤 공백과 빈 조각은 버린다(웹 `splitTags`)
  nonisolated static func split(_ text: String) -> [String] {
    text.split(whereSeparator: isSeparator).map { $0.trimmingCharacters(in: .whitespaces) }.filter { !$0.isEmpty }
  }

  /// 새 태그를 뒤에 — 이미 있는 것(대소문자 · 전각반각 무시)과 max 를 넘는 것은 버린다(웹 `addTags`)
  nonisolated static func add(_ current: [String], _ incoming: [String], max: Int?) -> [String] {
    var out = current
    var seen = Set(current.map(TextMatch.normalize))
    for t in incoming {
      if let max, out.count >= max { break }
      let k = TextMatch.normalize(t)
      if seen.contains(k) { continue }
      seen.insert(k)
      out.append(t)
    }
    return out
  }

  /// 빈 칸에서 지우기 — 마지막 태그를 뺀 목록. 글자가 있거나 태그가 없으면 nil(글자를 지운다)
  nonisolated static func afterBackspace(draft: String, tags: [String]) -> [String]? {
    guard draft.isEmpty, !tags.isEmpty else { return nil }
    return Array(tags.dropLast())
  }

  /// 아직 넣지 않은 추천 중 글자에 맞는 것
  nonisolated static func matches(_ suggestions: [String], taken: [String], query: String) -> [String] {
    let used = Set(taken.map(TextMatch.normalize))
    return suggestions.filter { !used.contains(TextMatch.normalize($0)) && TextMatch.matches(query, [$0]) }
  }
}
