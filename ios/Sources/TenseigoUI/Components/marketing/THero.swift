import SwiftUI

/// 소개 첫 화면 — 계절 알약 · 큰 제목(강조 말은 계절 색) · 설명 · 버튼 · 믿음 줄, 그리고 그림 자리. 자기 폭 768 이상이면 두 칸, 좁으면 위아래.
/// 제목 · 설명 · 버튼은 처음부터 보이고, 알약 · 믿음 줄 · 그림만 차례로 떠오른다. 강조 말은 `Text("…").foregroundStyle(ts.colors.accentStrong)` 로 이어 붙인다.
public struct THero: View {
  private let eyebrow: String?
  private let title: AnyView
  private let description: String?
  private let actions: AnyView?
  private let trust: [String]
  private let visual: AnyView?
  private let headingLevel: Int
  @State private var width: CGFloat = 0
  @Environment(\.tenseigo) private var ts

  /// `headingLevel` 은 화면 읽기 머리글 단계(1 · 2)
  public init<T: View, A: View, V: View>(
    eyebrow: String? = nil,
    @ViewBuilder title: () -> T,
    description: String? = nil,
    @ViewBuilder actions: () -> A = { EmptyView() },
    trust: [String] = [],
    @ViewBuilder visual: () -> V = { EmptyView() },
    headingLevel: Int = 1
  ) {
    self.eyebrow = eyebrow
    self.title = AnyView(title())
    self.description = description
    self.actions = A.self == EmptyView.self ? nil : AnyView(actions())
    self.trust = trust
    self.visual = V.self == EmptyView.self ? nil : AnyView(visual())
    self.headingLevel = headingLevel
  }

  /// 두 칸으로 놓는 자기 폭 · 제목을 display 로 키우는 자기 폭 — 웹 @3xl(768) · @xl(576)
  nonisolated static func layout(width: CGFloat) -> (twoColumn: Bool, largeTitle: Bool) {
    (width >= TenseigoBreakpoint.md, width >= TMarketing.titleBreakpoint)
  }

  /// 좌우 여백 — 웹 px-6 · @3xl:px-12 · @5xl:px-16
  nonisolated static func paddingX(width: CGFloat) -> CGFloat {
    width >= TenseigoBreakpoint.lg ? TenseigoSpace.s16 : width >= TenseigoBreakpoint.md ? TenseigoSpace.s12 : TenseigoSpace.s6
  }

  public var body: some View {
    let (twoColumn, largeTitle) = Self.layout(width: width)
    // 두 칸 · 위아래를 한 배치로 바꿔 끼운다 — 갈래를 나누면 폭이 768 을 넘나들 때 등장 효과가 다시 재생된다
    let layout = twoColumn
      ? AnyLayout(HStackLayout(alignment: .center, spacing: TenseigoSpace.s12))
      : AnyLayout(VStackLayout(alignment: .leading, spacing: TenseigoSpace.s10))
    layout {
      copy(largeTitle: largeTitle).frame(maxWidth: twoColumn ? .infinity : nil, alignment: .leading)
      if let visual { visual.tenseigoReveal(index: 2).frame(maxWidth: .infinity) }
    }
    .padding(.horizontal, Self.paddingX(width: width))
    .padding(.vertical, twoColumn ? TenseigoSpace.s16 : TenseigoSpace.s12)
    .frame(maxWidth: .infinity, alignment: .leading)
    .background {
      // 오른쪽 위에서 퍼지는 계절 옅은 빛 — 장식
      GeometryReader { g in
        ts.colors.bg
        EllipticalGradient(colors: [ts.colors.wash, ts.colors.wash.opacity(0)], center: TMarketing.washCenter, endRadiusFraction: TMarketing.washRadius)
          .frame(width: g.size.width, height: g.size.height)
      }
      .accessibilityHidden(true)
    }
    .clipped()
    .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { width = $0 }
    .accessibilityElement(children: .contain)
  }

  private func copy(largeTitle: Bool) -> some View {
    VStack(alignment: .leading, spacing: 0) {
      if let eyebrow {
        HStack(spacing: TenseigoSpace.s2) {
          Circle().fill(ts.colors.accent).frame(width: TenseigoSpace.s2, height: TenseigoSpace.s2)
          Text(eyebrow).tenseigoText(ts.type.caption, weight: .semibold).foregroundStyle(ts.colors.accentStrong)
        }
        .padding(.horizontal, TenseigoSpace.s3)
        .padding(.vertical, TenseigoSpace.s1)
        .background(ts.colors.surface, in: Capsule())
        .tenseigoShadow(ts.elevation[0])
        .tenseigoReveal(index: 0)
      }
      // 웹 mt-5 — 알약이 없어도 제목 위 간격은 같다
      title
        .padding(.top, TenseigoSpace.s5)
        .tenseigoText(largeTitle ? ts.type.display : ts.type.title)
        .foregroundStyle(ts.colors.text)
        .accessibilityAddTraits(.isHeader)
        .accessibilityHeading(headingLevel <= 1 ? .h1 : .h2)
      if let description {
        Text(description).tenseigoText(ts.type.body).foregroundStyle(ts.colors.textMuted)
          .padding(.top, TenseigoSpace.s5)
      }
      if let actions {
        TFlowLayout(spacing: TenseigoSpace.s3) { actions }
          .padding(.top, TenseigoSpace.s8)
      }
      if !trust.isEmpty {
        // 웹 gap-x-4 gap-y-1
        TFlowLayout(spacing: TenseigoSpace.s4, lineSpacing: TenseigoSpace.s1) {
          ForEach(Array(trust.enumerated()), id: \.offset) { i, item in
            HStack(spacing: TenseigoSpace.s2) {
              if i > 0 { Circle().fill(ts.colors.borderStrong).frame(width: TenseigoSpace.s1, height: TenseigoSpace.s1).accessibilityHidden(true) }
              Text(item).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textSubtle)
            }
          }
        }
        .tenseigoReveal(index: 4)
        .padding(.top, TenseigoSpace.s6)
      }
    }
  }
}

/// 소개 부품이 함께 쓰는 값 — 웹 소개 부품과 같다(토큰 없음)
enum TMarketing {
  /// 웹 reveal 의 떠오르는 거리
  static let revealRise: CGFloat = 18 // tokens-only: 웹 marketing/reveal 의 y 18(소개 부품 등장 거리, 토큰 없음)
  /// 제목을 display 로 키우는 자기 폭 — 웹 @xl(36rem)
  static let titleBreakpoint: CGFloat = 576 // tokens-only: 웹 Hero 의 @xl 컨테이너 폭(36rem)
  /// CTABand 를 한 줄로 놓는 자기 폭 — 웹 @2xl(42rem)
  static let rowBreakpoint: CGFloat = 672 // tokens-only: 웹 CTABand 의 @2xl 컨테이너 폭(42rem)
  /// 계절 옅은 빛의 가운데 · 반지름 — 웹 radial-gradient(70% 90% at 78% 20%)
  static let washCenter = UnitPoint(x: 0.78, y: 0.2)
  static let washRadius: CGFloat = 0.7 // tokens-only: 웹 Hero 의 계절 빛 반지름 70%
}

extension View {
  /// 소개 부품의 등장 — 아래에서 18 떠오르며 나타난다. y 는 gentle 스프링, 투명도는 deliberate, 차례마다 motion.stagger. 동작 줄이기는 base 페이드만
  func tenseigoReveal(index: Int) -> some View {
    modifier(Reveal(index: index))
  }

  /// 그림자 단계 하나 — ts.elevation[n] 의 y · blur · 투명도
  func tenseigoShadow(_ e: TenseigoElevation) -> some View {
    shadow(color: .black.opacity(e.opacity), radius: e.blur / 2, y: e.y)
  }
}

/// 등장 상태 — 화면과 테스트가 같은 규칙을 쓴다
struct RevealState: Equatable {
  let opacity: Double
  let offsetY: CGFloat

  static func at(shown: Bool, reduceMotion: Bool) -> RevealState {
    RevealState(opacity: shown ? 1 : 0, offsetY: shown || reduceMotion ? 0 : TMarketing.revealRise)
  }
}

private struct Reveal: ViewModifier {
  let index: Int
  @Environment(\.tenseigo) private var ts
  @State private var shown = false

  func body(content: Content) -> some View {
    let state = RevealState.at(shown: shown, reduceMotion: ts.reduceMotion)
    let delay = Double(max(0, index)) * TenseigoMotion.stagger
    let fade = ts.reduceMotion ? TenseigoEase.standard(TenseigoDuration.base) : TenseigoEase.standard(TenseigoDuration.deliberate)
    content
      // 투명도는 deliberate, 이동은 gentle 스프링 — 길이가 달라 따로 건다
      .animation(fade.delay(delay)) { $0.opacity(state.opacity) }
      .animation(ts.springs.gentle.delay(delay)) { $0.offset(y: state.offsetY) }
      .onAppear { shown = true }
  }
}
