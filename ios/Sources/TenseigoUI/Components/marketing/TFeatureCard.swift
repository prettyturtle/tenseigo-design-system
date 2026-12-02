import SwiftUI

/// 기능 소개 카드 — 아이콘 · 제목 · 설명 · 아래 그림 자리(늘 바닥에 붙는다). 화면에 들어오면 `index` 차례로 떠오른다.
/// 누를 수 없는 카드라 누름 반응이 없다 — 누르게 하려면 카드 전체를 버튼 · 링크 하나로 감싼다. 나란히 둘 때 높이를 맞추려면 묶음에 `.fixedSize(horizontal: false, vertical: true)`.
public struct TFeatureCard: View {
  private let icon: TIcon
  private let title: String
  private let description: String
  private let art: AnyView?
  private let index: Int
  @Environment(\.tenseigo) private var ts

  public init<A: View>(icon: TIcon, title: String, description: String, @ViewBuilder art: () -> A = { EmptyView() }, index: Int = 0) {
    self.icon = icon
    self.title = title
    self.description = description
    self.art = A.self == EmptyView.self ? nil : AnyView(art())
    self.index = index
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: 0) {
      icon.size(.lg)
        .foregroundStyle(ts.colors.accentStrong)
        .frame(width: TenseigoSpace.s12, height: TenseigoSpace.s12)
        .background(ts.colors.surface, in: RoundedRectangle(cornerRadius: TenseigoRadius.lg))
        .overlay(RoundedRectangle(cornerRadius: TenseigoRadius.lg).strokeBorder(ts.colors.border, lineWidth: 1))
        .accessibilityHidden(true)
      Text(title).tenseigoText(ts.type.headline).foregroundStyle(ts.colors.text)
        .accessibilityAddTraits(.isHeader)
        .padding(.top, TenseigoSpace.s5)
      Text(description).tenseigoText(ts.type.body).foregroundStyle(ts.colors.textMuted)
        .padding(.top, TenseigoSpace.s2)
      if let art {
        Spacer(minLength: TenseigoSpace.s5)
        // 웹 flex-wrap gap-3 — 그림을 여러 개 넘기면 가로로 흐른다
        TFlowLayout(spacing: TenseigoSpace.s3) { art }
      }
    }
    .padding(TenseigoSpace.s6)
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    .background(ts.colors.bg, in: RoundedRectangle(cornerRadius: TenseigoRadius.xl))
    .tenseigoReveal(index: index)
    .accessibilityElement(children: .contain)
  }
}
