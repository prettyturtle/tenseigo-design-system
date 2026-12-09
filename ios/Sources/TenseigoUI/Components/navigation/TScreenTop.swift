import SwiftUI

/// 화면 내용 맨 위의 큰 제목 칸 — 위 부제 · 큰 제목 · 아래 부제, 오른쪽 그림, 아래 버튼 하나. 위 막대 바로 아래에 두고 내용과 같이 흘러간다.
/// 큰 글자에서 글은 줄을 바꿔 높아지고 그림은 크기 그대로 오른쪽에 남는다. 읽는 순서는 보이는 순서와 같다.
public struct TScreenTop<Art: View, Bottom: View>: View {
  private let upper: String?
  private let title: String
  private let lower: String?
  private let headingLevel: AccessibilityHeadingLevel
  private let inset: Bool
  private let art: Art
  private let bottom: Bottom
  @Environment(\.tenseigo) private var ts

  /// `headingLevel` 은 TTopBar 가 이미 h1 이면 .h2. `inset` 을 끄면 화면 가장자리 여백(space.5)을 두지 않는다
  public init(
    upper: String? = nil,
    title: String,
    lower: String? = nil,
    headingLevel: AccessibilityHeadingLevel = .h1,
    inset: Bool = true,
    @ViewBuilder art: () -> Art = { EmptyView() },
    @ViewBuilder bottom: () -> Bottom = { EmptyView() }
  ) {
    self.upper = upper
    self.title = title
    self.lower = lower
    self.headingLevel = headingLevel
    self.inset = inset
    self.art = art()
    self.bottom = bottom()
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: TenseigoSpace.s4) {
      HStack(spacing: TenseigoSpace.s4) {
        VStack(alignment: .leading, spacing: 0) {
          if let upper {
            Text(upper).tenseigoText(ts.type.label, weight: .regular).foregroundStyle(ts.colors.textMuted)
              .padding(.bottom, TenseigoSpace.s1)
          }
          Text(title).tenseigoText(ts.type.title).foregroundStyle(ts.colors.text)
            .accessibilityAddTraits(.isHeader)
            .accessibilityHeading(headingLevel)
          if let lower {
            Text(lower).tenseigoText(ts.type.body).foregroundStyle(ts.colors.textMuted)
              .padding(.top, TenseigoSpace.s2)
          }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .fixedSize(horizontal: false, vertical: true)
        if Art.self != EmptyView.self { art.fixedSize() }
      }
      if Bottom.self != EmptyView.self { bottom }
    }
    .padding(.vertical, TenseigoSpace.s6)
    .padding(.horizontal, inset ? TenseigoSpace.s5 : 0)
    .frame(maxWidth: .infinity, alignment: .leading)
  }
}
