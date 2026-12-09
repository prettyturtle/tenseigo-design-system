import CoreText
import SwiftUI

/// 내용을 한 덩어리로 묶는 면 — 그림 · 머리(앞 칸 · 제목 · 설명 · 뒤 칸) · 본문 · 아래 칸.
/// 액션을 주면 카드 전체가 버튼(0.97배로 눌렸다 snappy 로 돌아온다), `href` 를 주면 바깥 주소를 여는 링크가 된다.
/// 고르는 카드(`selected:`)는 안쪽 2 고리라 크기가 그대로다. 눌리는 카드 안에는 다른 버튼을 두지 않는다. 비활성은 `.disabled(true)`.
public struct TCard<Media: View, Leading: View, Trailing: View, Footer: View, Content: View>: View {
  private enum Kind {
    case plain
    case action(() -> Void)
    case link(URL)
  }

  private let kind: Kind
  private let variant: TCardVariant
  private let padding: TCardPadding
  private let divided: Bool
  private let title: String?
  private let description: String?
  private let titleAs: AccessibilityHeadingLevel?
  private let selected: Bool?
  private let media: Media
  private let leading: Leading
  private let trailing: Trailing
  private let footer: Footer
  private let content: Content
  /// 사용자가 고를 때만 늘린다 — 앱이 selected 를 바꿀 때는 울리지 않게
  @State private var tick = 0
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled
  @Environment(\.openURL) private var openURL
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize

  /// 보이기만 하는 면. 뒤 클로저는 본문
  // 본문은 기본값 없이 받는다 — Swift 6 의 뒤 클로저는 앞의 기본값 있는 클로저 칸(trailing · footer)부터 채우므로, 뒤에 꼭 받을 칸이 있어야 그 칸들을 건너뛴다
  public init(
    variant: TCardVariant = .outline,
    padding: TCardPadding = .md,
    divided: Bool = false,
    @ViewBuilder media: () -> Media = { EmptyView() },
    @ViewBuilder leading: () -> Leading = { EmptyView() },
    title: String? = nil,
    description: String? = nil,
    titleAs: AccessibilityHeadingLevel? = nil,
    @ViewBuilder trailing: () -> Trailing = { EmptyView() },
    @ViewBuilder footer: () -> Footer = { EmptyView() },
    @ViewBuilder content: () -> Content
  ) {
    self.init(.plain, variant, padding, divided, title, description, titleAs, nil, media(), leading(), trailing(), footer(), content())
  }

  /// 본문 없이 머리 · 그림 · 아래 칸만 있는 면
  // 뒤 클로저가 뷰면 본문을 받는 init 이 이기게 — 이 init 은 뒤 클로저를 trailing 칸으로 읽어 버린다
  @_disfavoredOverload
  public init(
    variant: TCardVariant = .outline,
    padding: TCardPadding = .md,
    divided: Bool = false,
    @ViewBuilder media: () -> Media = { EmptyView() },
    @ViewBuilder leading: () -> Leading = { EmptyView() },
    title: String? = nil,
    description: String? = nil,
    titleAs: AccessibilityHeadingLevel? = nil,
    @ViewBuilder trailing: () -> Trailing = { EmptyView() },
    @ViewBuilder footer: () -> Footer = { EmptyView() }
  ) where Content == EmptyView {
    self.init(.plain, variant, padding, divided, title, description, titleAs, nil, media(), leading(), trailing(), footer(), EmptyView())
  }

  /// 카드 전체가 버튼. `selected` 를 주면 고르는 카드(고르면 안쪽 accentStrong 고리, 누를 때 선택 진동). 본문은 `content:` 로
  // 뒤 클로저 하나가 뷰를 돌려주면 본문으로 읽히게 — Void 클로저는 본문이 될 수 없어 이쪽으로 온다
  @_disfavoredOverload
  public init(
    variant: TCardVariant = .outline,
    padding: TCardPadding = .md,
    divided: Bool = false,
    @ViewBuilder media: () -> Media = { EmptyView() },
    @ViewBuilder leading: () -> Leading = { EmptyView() },
    title: String? = nil,
    description: String? = nil,
    @ViewBuilder trailing: () -> Trailing = { EmptyView() },
    @ViewBuilder footer: () -> Footer = { EmptyView() },
    selected: Bool? = nil,
    action: @escaping () -> Void,
    @ViewBuilder content: () -> Content = { EmptyView() }
  ) {
    self.init(.action(action), variant, padding, divided, title, description, nil, selected, media(), leading(), trailing(), footer(), content())
  }

  /// 카드 전체가 바깥 주소를 여는 링크 — 브라우저(또는 그 주소의 앱)로 열고 「새 창」을 함께 읽어 준다.
  /// 사용자가 넣은 주소는 `TLink.safeURL` 로 먼저 거른다(http · https · mailto 만 남긴다).
  public init(
    variant: TCardVariant = .outline,
    padding: TCardPadding = .md,
    divided: Bool = false,
    @ViewBuilder media: () -> Media = { EmptyView() },
    @ViewBuilder leading: () -> Leading = { EmptyView() },
    title: String? = nil,
    description: String? = nil,
    @ViewBuilder trailing: () -> Trailing = { EmptyView() },
    @ViewBuilder footer: () -> Footer = { EmptyView() },
    href: URL,
    @ViewBuilder content: () -> Content = { EmptyView() }
  ) {
    self.init(.link(href), variant, padding, divided, title, description, nil, nil, media(), leading(), trailing(), footer(), content())
  }

  private init(
    _ kind: Kind, _ variant: TCardVariant, _ padding: TCardPadding, _ divided: Bool, _ title: String?, _ description: String?, _ titleAs: AccessibilityHeadingLevel?,
    _ selected: Bool?, _ media: Media, _ leading: Leading, _ trailing: Trailing, _ footer: Footer, _ content: Content
  ) {
    self.kind = kind
    self.variant = variant
    self.padding = padding
    self.divided = divided
    self.title = title
    self.description = description
    self.titleAs = titleAs
    self.selected = selected
    self.media = media
    self.leading = leading
    self.trailing = trailing
    self.footer = footer
    self.content = content
  }

  public var body: some View {
    switch kind {
    case .plain:
      surface
        .foregroundStyle(ts.colors.text)
        .opacity(isEnabled ? 1 : TenseigoState.disabled)
        .accessibilityElement(children: .contain)
    case .action(let action):
      interactive(
        Button {
          if selected != nil { tick += 1 }
          action()
        } label: { surface }
      )
      .accessibilityAddTraits(selected == true ? .isSelected : [])
      .tenseigoHaptic(.selection, trigger: tick)
    case .link(let url):
      interactive(Button { openURL(url) } label: { surface })
        // 다른 곳으로 옮겨 가는 것이라 버튼이 아니라 링크로 읽는다(웹 <a>)
        .accessibilityRemoveTraits(.isButton)
        .accessibilityAddTraits(.isLink)
        .accessibilityHint(ts.messages.ui.newWindow.trimmingCharacters(in: .whitespaces))
    }
  }

  private func interactive(_ button: some View) -> some View {
    button
      .buttonStyle(TPressStyle(shape: shape))
      .foregroundStyle(ts.colors.text)
      .opacity(isEnabled ? 1 : TenseigoState.disabled)
      .tenseigoHitArea()
      .tenseigoFocusRing(cornerRadius: TenseigoRadius.lg)
  }

  private var shape: RoundedRectangle { RoundedRectangle(cornerRadius: TenseigoRadius.lg) }

  /// 버튼 · 링크로 그리는가 — 뒤 클로저가 액션 · 본문 중 어느 쪽으로 읽혔는지 테스트가 본다
  var isPressable: Bool {
    if case .plain = kind { return false }
    return true
  }

  private var has: TCardRules.Parts {
    TCardRules.Parts(
      media: Media.self != EmptyView.self,
      leading: Leading.self != EmptyView.self,
      title: title != nil,
      trailing: Trailing.self != EmptyView.self,
      content: Content.self != EmptyView.self,
      footer: Footer.self != EmptyView.self
    )
  }

  private var surface: some View {
    let look = TCardRules.surface(variant: variant, colors: ts.colors)
    let e = ts.elevation[1]
    return VStack(alignment: .leading, spacing: 0) {
      if has.media { media }
      if divided { dividedBody } else { paddedBody }
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .clipShape(shape)
    // 그림자는 면 모양에만 — 묶음 전체에 걸면 안의 글자 · 태그마다 그림자가 진다
    .background {
      shape.fill(look.bg).shadow(color: .black.opacity(look.shadow ? e.opacity : 0), radius: e.blur / 2, y: e.y)
    }
    .overlay {
      if look.line { shape.strokeBorder(ts.colors.border, lineWidth: 1) }
    }
    .overlay {
      shape.strokeBorder(ts.colors.accentStrong, lineWidth: TCardRules.selectedRingWidth)
        .opacity(selected == true ? 1 : 0)
        .animation(TenseigoEase.standard(TenseigoDuration.fast), value: selected)
    }
    .contentShape(shape)
  }

  @ViewBuilder private var paddedBody: some View {
    if has.head || has.content || has.footer {
      VStack(alignment: .leading, spacing: padding == .none ? 0 : TenseigoSpace.s3) {
        if has.head { head }
        if has.content { content }
        if has.footer { footer.modifier(InheritedText(style: ts.type.caption, color: ts.colors.textMuted)) }
      }
      .padding(padding.points)
      .frame(maxWidth: .infinity, alignment: .leading)
    }
  }

  private var head: some View {
    HStack(alignment: .top, spacing: TenseigoSpace.s3) {
      if has.leading { leading }
      VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
        if let title {
          Text(title).tenseigoText(ts.type.headline)
            .accessibilityAddTraits(titleAs == nil ? [] : .isHeader)
            .accessibilityHeading(titleAs ?? .unspecified)
        }
        if let description { Text(description).tenseigoText(ts.type.body).foregroundStyle(ts.colors.textMuted) }
      }
      .frame(maxWidth: .infinity, alignment: .leading)
      // 눌리는 카드는 안의 글을 한 번에 읽는다 — 앞 칸이 있어도 제목이 먼저
      .accessibilitySortPriority(1)
      if has.trailing { trailing }
    }
  }

  /// 백오피스 표 · 목록 카드 — 머리 줄을 선으로 나누고 본문은 가장자리까지
  @ViewBuilder private var dividedBody: some View {
    if has.head {
      HStack(spacing: TenseigoSpace.s2) {
        if has.leading { leading }
        // 큰 글자(AX 크기)에서는 제목 · 설명을 위아래로 쌓고 줄을 바꿔 자르지 않는다(계약 — 고정 높이로 자르지 않음). 그 밖에는 한 줄 그대로
        let stacked = TCardRules.stacksDividedHead(dynamicTypeSize)
        let layout = stacked ? AnyLayout(VStackLayout(alignment: .leading, spacing: TenseigoSpace.s1)) : AnyLayout(HStackLayout(alignment: .firstTextBaseline, spacing: TenseigoSpace.s2))
        layout {
          if let title {
            Text(title).tenseigoText(ts.type.body, weight: .bold).lineLimit(stacked ? nil : 1)
              .accessibilityAddTraits(titleAs == nil ? [] : .isHeader)
              .accessibilityHeading(titleAs ?? .unspecified)
          }
          if let description { Text(description).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textSubtle).lineLimit(stacked ? nil : 1) }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilitySortPriority(1)
        if has.trailing { trailing }
      }
      .padding(.horizontal, TenseigoSpace.s4)
      .padding(.vertical, TenseigoSpace.s3)
      .frame(minHeight: TenseigoSpace.s12)
      .overlay(alignment: .bottom) { Rectangle().fill(ts.colors.border).frame(height: 1) }
    }
    if has.content { content }
    if has.footer {
      footer.modifier(InheritedText(style: ts.type.caption, color: ts.colors.textMuted))
        .padding(.horizontal, TenseigoSpace.s4)
        .padding(.vertical, TenseigoSpace.s3)
        .frame(maxWidth: .infinity, alignment: .leading)
        .overlay(alignment: .top) { Rectangle().fill(ts.colors.border).frame(height: 1) }
    }
  }
}

/// 면 종류 — 선 · 그림자(elevation.2) · surface2 채움 · accentSoft 채움
public enum TCardVariant: Sendable, CaseIterable {
  case outline, elevated, filled, accent
}

/// 안 여백 — sm 16 · md 20 · lg 24. none 은 표 · 목록을 가장자리까지 채울 때(머리 · 본문 여백을 안에서 직접 둔다)
public enum TCardPadding: Sendable, CaseIterable {
  case none, sm, md, lg

  public var points: CGFloat {
    switch self {
    case .none: 0
    case .sm: TenseigoSpace.s4
    case .md: TenseigoSpace.s5
    case .lg: TenseigoSpace.s6
    }
  }
}

/// 넘긴 칸(카드 아래 칸 · 목록 설명 · 뒤 칸) 안의 Text 가 글자 스타일 · 색을 물려받게 — 글 하나하나에 걸지 않아도. 위아래 반행간은 넣지 않는다
struct InheritedText: ViewModifier {
  let style: TenseigoTextStyle
  let color: Color
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize
  @Environment(\.legibilityWeight) private var legibility

  func body(content: Content) -> some View {
    let m = TenseigoTextMetrics(style, family: .sans, dynamicTypeSize: dynamicTypeSize, legibility: legibility)
    content
      .font(Font(m.font as CTFont))
      .tracking(m.tracking)
      .lineSpacing(m.lineSpacing)
      .foregroundStyle(color)
  }
}

/// 화면과 테스트가 같이 쓰는 규칙
enum TCardRules {
  /// 나눈 카드 머리의 제목 · 설명을 쌓는가 — AX 크기에서만
  static func stacksDividedHead(_ size: DynamicTypeSize) -> Bool {
    size.isAccessibilitySize
  }

  /// 고른 카드의 안쪽 고리 — 웹 inset 2px accentStrong
  static let selectedRingWidth: CGFloat = 2 // tokens-only: 웹 inset 0 0 0 2px 와 같은 고리 굵기(테두리 굵기 토큰 없음)

  struct Parts: Equatable {
    var media = false
    var leading = false
    var title = false
    var trailing = false
    var content = false
    var footer = false

    /// 머리 줄은 제목 · 앞 칸 · 뒤 칸 중 하나라도 있을 때(설명만으로는 서지 않는다 — 웹과 같다)
    var head: Bool { title || leading || trailing }
  }

  struct Surface: Equatable {
    let bg: Color
    /// 1 선(border)을 두르는가
    let line: Bool
    /// elevation.2 그림자를 까는가
    let shadow: Bool
  }

  static func surface(variant: TCardVariant, colors c: TenseigoColors) -> Surface {
    switch variant {
    case .outline: Surface(bg: c.surface, line: true, shadow: false)
    case .elevated: Surface(bg: c.surfaceRaised, line: false, shadow: true)
    case .filled: Surface(bg: c.surface2, line: false, shadow: false)
    case .accent: Surface(bg: c.accentSoft, line: false, shadow: false)
    }
  }
}
