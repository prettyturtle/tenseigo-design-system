import SwiftUI

/// 긴 폼 맨 위의 오류 모음(GOV.UK error summary). 제출이 막히면 나타나 화면 읽기 초점을 제목으로 받고,
/// 「N개 항목을 확인해 주세요」 아래의 항목을 누르면 `onSelect` 로 그 칸을 알려 준다 — 앱은 거기서 `@FocusState` 를 그 칸으로 옮긴다.
/// 모양 · 움직임은 TInlineAlert(danger) 그대로다. 오류가 없으면 그리지 않는다.
public struct TErrorSummary<Field: Hashable & Sendable>: View {
  /// 고칠 칸과 그 칸의 오류 문구 — 칸 아래 도움말 줄과 같은 말
  public struct Item: Identifiable, Sendable {
    public let id: Field
    public let message: String

    public init(id: Field, message: String) {
      self.id = id
      self.message = message
    }
  }

  private let errors: [Item]
  private let title: String?
  private let focusKey: String?
  private let onSelect: (Field) -> Void
  @AccessibilityFocusState private var titleFocused: Bool
  @Environment(\.tenseigo) private var ts

  /// `focusKey` 는 제출할 때마다 바꾼다 — 열린 채 다시 제출해도 초점을 다시 받고 주의 움직임을 한 번 더 한다
  public init(errors: [Item], title: String? = nil, focusKey: String? = nil, onSelect: @escaping (Field) -> Void) {
    self.errors = errors
    self.title = title
    self.focusKey = focusKey
    self.onSelect = onSelect
  }

  /// 제목 — 주지 않으면 사전의 「{n}개 항목을 확인해 주세요」
  nonisolated static func heading(_ template: String, count: Int, title: String?) -> String {
    title ?? TenseigoMessages.fill(template, ["n": count])
  }

  public var body: some View {
    let heading = Self.heading(ts.messages.ui.errorSummaryTitle, count: errors.count, title: title)
    let shown = !errors.isEmpty
    // 늘 그려 두고 open 으로 여닫는다 — 닫혀 있다가 열릴 때 오류 움직임 · 진동이 한 번 난다
    TInlineAlert(
      open: shown,
      defaultOpen: false,
      pulseKey: focusKey,
      tone: .danger,
      title: nil,
      message: AnyView(list(heading)),
      // 초점이 제목으로 가며 읽으므로 따로 알리지 않는다
      readable: "",
      icon: nil,
      showsIcon: true,
      onDismiss: nil,
      action: nil
    )
    // 오류 모음이 끼워지는 같은 업데이트에서 초점을 요청하면 아직 없는 요소라 버려진다 — 잠깐(fast) 기다렸다 준다
    .task(id: FocusInput(shown: shown, key: focusKey)) {
      guard shown else { return }
      try? await Task.sleep(for: .seconds(TenseigoDuration.fast))
      guard !Task.isCancelled else { return }
      titleFocused = true
    }
  }

  private func list(_ heading: String) -> some View {
    VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
      Text(heading)
        .tenseigoText(ts.type.label)
        .foregroundStyle(ts.colors.danger)
        .accessibilityAddTraits(.isHeader)
        .accessibilityFocused($titleFocused)
        .padding(.bottom, TenseigoSpace.s1)
      ForEach(errors) { item in
        Button { onSelect(item.id) } label: {
          Text(item.message).underline().tenseigoText(ts.type.caption).multilineTextAlignment(.leading)
        }
        .buttonStyle(ErrorLinkStyle())
        .foregroundStyle(ts.colors.danger)
        .tenseigoFocusRing(cornerRadius: TenseigoRadius.sm)
        .accessibilityRemoveTraits(.isButton)
        .accessibilityAddTraits(.isLink)
        // 칸으로 초점을 옮기는 링크 — 누를 때 키보드를 내렸다 다시 올리지 않게
        .tenseigoKeepsKeyboard()
      }
    }
  }
}

private struct FocusInput: Equatable {
  let shown: Bool
  let key: String?
}

/// 문장 속 링크처럼 누름 모양 없이
private struct ErrorLinkStyle: ButtonStyle {
  func makeBody(configuration: Configuration) -> some View { configuration.label }
}
