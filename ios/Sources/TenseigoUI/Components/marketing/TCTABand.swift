import SwiftUI

/// 페이지 끝 행동 띠 — 장식 도장 · 제목 · 설명 · 버튼. 자기 폭 672 이상이면 한 줄, 좁으면 쌓인다.
/// 장식 도장(기본 하나마루)은 읽지 않는다.
public struct TCTABand: View {
  /// 바탕 — 계절 옅은 색 · 흰 바탕(테두리)
  public enum Tone: Sendable, CaseIterable {
    case accent, surface
  }

  private let title: String
  private let description: String?
  private let tone: Tone
  private let stamp: TStampDefinition?
  private let actions: AnyView
  @State private var width: CGFloat = 0
  @Environment(\.tenseigo) private var ts
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize

  /// `stamp` 는 왼쪽 장식 도장(기본 하나마루) — nil 이면 없음
  public init<A: View>(title: String, description: String? = nil, tone: Tone = .accent, stamp: TStampDefinition? = .hanamaru, @ViewBuilder actions: () -> A) {
    self.title = title
    self.description = description
    self.tone = tone
    self.stamp = stamp
    self.actions = AnyView(actions())
  }

  /// 한 줄로 놓을 안쪽 폭인지 — 웹 @2xl(42rem). 웹 컨테이너 질의는 여백(p-6)을 뺀 안쪽 폭을 본다.
  /// 큰 글자(AX 크기)면 넓어도 쌓는다 — 한 줄에서는 버튼이 제 폭으로 묶여 글이 좁아지다 넘친다
  nonisolated static func isRow(width: CGFloat, accessibilitySize: Bool = false) -> Bool { !accessibilitySize && width >= TMarketing.rowBreakpoint }

  /// 도장 72(웹 Stamp size 72) — 움직이지 않는 장식
  @ViewBuilder private var stampView: some View {
    if let stamp { TStamp(stamp: stamp, size: TenseigoSpace.s16 + TenseigoSpace.s2, animate: false, decorative: true) }
  }

  public var body: some View {
    let row = Self.isRow(width: width - 2 * TenseigoSpace.s6, accessibilitySize: dynamicTypeSize.isAccessibilitySize)
    let shape = RoundedRectangle(cornerRadius: TenseigoRadius.xl)
    let copy = VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
      Text(title).tenseigoText(ts.type.title).foregroundStyle(ts.colors.text).accessibilityAddTraits(.isHeader).accessibilityHeading(.h2)
      if let description { Text(description).tenseigoText(ts.type.body).foregroundStyle(ts.colors.textMuted) }
    }
    let buttons = TFlowLayout(spacing: TenseigoSpace.s3) { actions }
    Group {
      if row {
        HStack(alignment: .center, spacing: TenseigoSpace.s6) {
          stampView
          copy.frame(maxWidth: .infinity, alignment: .leading)
          buttons.fixedSize()
        }
      } else {
        VStack(alignment: .leading, spacing: TenseigoSpace.s6) {
          stampView
          copy
          buttons
        }
      }
    }
    .padding(row ? TenseigoSpace.s10 : TenseigoSpace.s6)
    .frame(maxWidth: .infinity, alignment: .leading)
    .background(tone == .accent ? ts.colors.accentSoft : ts.colors.surface, in: shape)
    .overlay { if tone == .surface { shape.strokeBorder(ts.colors.border, lineWidth: 1) } }
    .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { width = $0 }
    .accessibilityElement(children: .contain)
  }
}
