import SwiftUI

/// 긴 글을 N 줄로 자르고 「더 보기 / 접기」 단추를 둔다. 단추는 정말 넘칠 때만 보이고, 폭 · 글자 크기가 바뀌면 다시 잰다.
/// 글 하나면 `TTruncate(summary, lines: 3)`(본문 글자로 그린다), 글 모양을 직접 정하려면 `TTruncate(lines: 2) { Text(body).tenseigoText(…) }`.
/// 잘린 뒷부분도 읽기 프로그램은 끝까지 읽는다.
public struct TTruncate<Content: View>: View {
  private let content: Content
  private let plain: Bool
  private let lines: Int
  private let binding: Binding<Bool>?
  private let moreLabel: String?
  private let lessLabel: String?
  @State private var own: Bool
  /// 잘린 높이 · 다 보인 높이 — 둘이 다르면 넘친다
  @State private var clipped: CGFloat = 0
  @State private var full: CGFloat = 0
  @Environment(\.tenseigo) private var ts

  /// 글 모양을 직접 정한 내용. `expanded` 를 주면 펼침을 앱이 들고 있다
  public init(lines: Int = 3, expanded: Binding<Bool>? = nil, defaultExpanded: Bool = false, moreLabel: String? = nil, lessLabel: String? = nil, @ViewBuilder content: () -> Content) {
    self.content = content()
    plain = false
    self.lines = lines
    binding = expanded
    self.moreLabel = moreLabel
    self.lessLabel = lessLabel
    _own = State(initialValue: defaultExpanded)
  }

  public var body: some View {
    let expanded = binding?.wrappedValue ?? own
    let showToggle = Self.showsToggle(clipped: clipped, full: full, expanded: expanded)
    VStack(alignment: .leading, spacing: 0) {
      styled
        .lineLimit(expanded ? nil : Swift.max(1, lines))
        .frame(maxWidth: .infinity, alignment: .leading)
        .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { if !expanded { clipped = $0 } }
        // 같은 글을 줄 수 없이 잰다 — 눈과 읽기 프로그램에서는 숨긴다
        .background(alignment: .topLeading) {
          styled
            .lineLimit(nil)
            .fixedSize(horizontal: false, vertical: true)
            .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { full = $0 }
            .hidden()
            .accessibilityHidden(true)
        }
      if showToggle {
        TButton(
          expanded ? (lessLabel ?? ts.messages.ui.truncateLess) : (moreLabel ?? ts.messages.ui.more),
          variant: .ghost,
          size: .sm,
          trailingIcon: expanded ? .chevronUp : .chevronDown
        ) {
          if let binding { binding.wrappedValue.toggle() } else { own.toggle() }
        }
        .padding(.top, TenseigoSpace.s1)
        // 단추 줄은 투명도로 나타나고, 높이는 아래 .animation 이 연다(동작 줄이기는 바로)
        .transition(.opacity.animation(TenseigoEase.standard(TenseigoDuration.base)))
      }
    }
    .animation(ts.reduceMotion ? nil : TenseigoEase.standard(TenseigoDuration.base), value: showToggle)
  }

  @ViewBuilder private var styled: some View {
    if plain {
      content.tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
    } else {
      content
    }
  }

  /// 단추는 넘칠 때(1pt 넘게) 또는 펼쳐 있을 때만 — 펼친 동안은 잴 수 없어 마지막 값을 쓴다
  nonisolated static func showsToggle(clipped: CGFloat, full: CGFloat, expanded: Bool) -> Bool {
    expanded || full - clipped > 1
  }
}

extension TTruncate where Content == Text {
  /// 글 하나 — 본문 글자(type.body · color.text)로 그린다
  public init(_ text: String, lines: Int = 3, expanded: Binding<Bool>? = nil, defaultExpanded: Bool = false, moreLabel: String? = nil, lessLabel: String? = nil) {
    content = Text(text)
    plain = true
    self.lines = lines
    binding = expanded
    self.moreLabel = moreLabel
    self.lessLabel = lessLabel
    _own = State(initialValue: defaultExpanded)
  }
}
