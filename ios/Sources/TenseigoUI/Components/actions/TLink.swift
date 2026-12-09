import SwiftUI

/// 글자 링크 — 문장 속(inline)은 늘 밑줄, 혼자 서는 링크(standalone)는 › 와 누르는 모양, subtle 은 약관 줄처럼 링크만 모인 줄의 흐린 링크(밑줄 없음, 누르는 높이 44).
/// 바깥 사이트(`external`)는 ↗ 를 붙이고 「새 창」을 읽는다. 여는 일은 환경의 `openURL` 이 맡는다 — 앱 안 주소(/terms · #guide)는 앱이 건 `OpenURLAction` 이 받는다.
/// 문장 안에 넣으려면 `Text("처음이라면 \(TLink("학습 안내", href: "#guide"))를 …")` 처럼 Text 에 끼운다 — 링크 색은 `.tenseigo()` 아래면 저절로 accentStrong 이다.
/// 문장에 끼운 바깥 링크의 ↗ 는 VoiceOver 가 「새 창」이 아니라 화살표 기호로 읽는다(글 조각마다 읽을 이름을 따로 줄 수 없다) — 새 창임을 알려야 하면 문장 글에 적거나 혼자 서는 링크로 쓴다.
/// 글자 크기는 둘레를 따른다(standalone 만 type.label) — `.tenseigoText(...)` 를 링크나 둘레에 건다.
public struct TLink: View {
  public enum Variant: Sendable, CaseIterable {
    case inline, standalone, subtle
  }

  nonisolated private let title: String
  nonisolated private let url: URL?
  nonisolated private let variant: Variant
  nonisolated private let external: Bool
  @Environment(\.tenseigo) private var ts
  @Environment(\.openURL) private var openURL

  /// `href` 가 주소로 읽히지 않으면 글자로만 그린다. 사용자가 넣은 주소는 `TLink.safeURL` 로 먼저 거른다
  public init(_ title: String, href: String, variant: Variant = .inline, external: Bool = false) {
    self.init(title, url: URL(string: href), variant: variant, external: external)
  }

  /// URL 로 받는 주소는 앱이 정한 믿을 수 있는 주소만 — 사용자 · 서버가 준 글은 `href: String` 과 `TLink.safeURL` 로
  public init(_ title: String, href: URL, variant: Variant = .inline, external: Bool = false) {
    self.init(title, url: href, variant: variant, external: external)
  }

  private init(_ title: String, url: URL?, variant: Variant, external: Bool) {
    self.title = title
    self.url = url
    self.variant = variant
    self.external = external
  }

  /// 링크로 열어도 되는 주소만 — http · https · mailto. 나머지(javascript: · data: · 상대 주소)는 nil 이라 글자로 남긴다(웹 safeHref 와 같다)
  nonisolated public static func safeURL(_ string: String) -> URL? {
    let s = string.trimmingCharacters(in: .whitespacesAndNewlines)
    guard s.wholeMatch(of: #/(?i)(https?://\S+|mailto:\S+)/#) != nil else { return nil }
    return URL(string: s)
  }

  /// 문장 속에 끼울 글 — 밑줄(inline) · 링크 주소 · 바깥이면 ↗. 색은 둘레 Text 의 tint 를 따른다
  nonisolated var attributed: AttributedString {
    // 주소가 없으면 링크 모양 없이 글자만
    guard url != nil else { return AttributedString(title) }
    var text = AttributedString(external ? "\(title)\u{2009}\u{2197}" : title)
    text.link = url
    if variant == .inline { text.underlineStyle = .single }
    return text
  }

  public var body: some View {
    if url == nil {
      // 주소로 읽히지 않으면 링크 모양 · 특성 없이 둘레 글자색 글만
      if variant == .standalone { Text(title).tenseigoText(ts.type.label) } else { Text(title) }
    } else {
      link
    }
  }

  private var link: some View {
    let color = variant == .subtle ? ts.colors.textMuted : ts.colors.accentStrong
    return Button {
      if let url { openURL(url) }
    } label: {
      label
    }
    .buttonStyle(LinkPress(variant: variant))
    .foregroundStyle(color)
    .tenseigoFocusRing(cornerRadius: TenseigoRadius.sm)
    .modifier(LinkHitArea(variant: variant))
    .accessibilityLabel(external ? title + ts.messages.ui.newWindow : title)
    .accessibilityRemoveTraits(.isButton)
    .accessibilityAddTraits(.isLink)
  }

  @ViewBuilder private var label: some View {
    switch variant {
    case .inline:
      HStack(spacing: TenseigoSpace.s1) {
        Text(title).underline()
        if external { TIcon.arrowUpRight.size(.sm) }
      }
    case .standalone:
      HStack(spacing: TenseigoSpace.s1) {
        Text(title).tenseigoText(ts.type.label)
        (external ? TIcon.arrowUpRight : TIcon.chevronRight).size(.sm)
      }
    case .subtle:
      HStack(spacing: TenseigoSpace.s1) {
        Text(title)
        if external { TIcon.arrowUpRight.size(.sm) }
      }
      .padding(.horizontal, TenseigoSpace.s1)
      .frame(minHeight: TenseigoSize.touch)
    }
  }
}

/// 문장 속 링크는 누름 모양 없이, 혼자 서는 · subtle 링크는 버튼처럼 눌린다
private struct LinkPress: PrimitiveButtonStyle {
  let variant: TLink.Variant

  @ViewBuilder func makeBody(configuration: Configuration) -> some View {
    if variant == .inline {
      Button(action: configuration.trigger) { configuration.label }.buttonStyle(Unpressed())
    } else {
      Button(action: configuration.trigger) { configuration.label }
        .buttonStyle(TPressStyle(shape: RoundedRectangle(cornerRadius: TenseigoRadius.sm)))
    }
  }

  private struct Unpressed: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View { configuration.label }
  }
}

/// 문장 속 링크는 줄 높이만큼만(WCAG 2.5.8 문장 속 예외), 나머지는 44
private struct LinkHitArea: ViewModifier {
  let variant: TLink.Variant

  func body(content: Content) -> some View {
    if variant == .inline { content } else { content.tenseigoHitArea() }
  }
}

extension LocalizedStringKey.StringInterpolation {
  /// `Text("… \(TLink("학습 안내", href: "#guide")) …")` — 문장 속 링크. 색은 `.tenseigo()` 의 tint(accentStrong)를 따른다
  public mutating func appendInterpolation(_ link: TLink) {
    appendInterpolation(link.attributed)
  }
}
