import SwiftUI

/// 장면 안의 문제 진행 — 첫 시도 정답은 채운 점, 오답은 ✓ 점, 부분 정답은 △ 점(정답 색), 채점하지 않은 문제는 속이 빈 점.
/// 지금 문제는 알약 모양으로 늘어나 0.6 까지 차오른다. 전체 폭은 늘 같아 옆 요소가 밀리지 않는다.
public struct TProgressDots: View {
  /// 지난 문제의 첫 시도 결과 — neutral 은 채점하지 않은 문제(건너뜀 · 채점 없는 따라 말하기 · 분기)
  public enum Result: Sendable, CaseIterable {
    case correct, partial, wrong, neutral
  }

  private let total: Int
  private let current: Int
  private let results: [Result]
  private let label: String?
  @Environment(\.tenseigo) private var ts

  /// `current` 는 지금 문제(0부터) — total 이면 다 끝남
  public init(total: Int, current: Int, results: [Result] = [], label: String? = nil) {
    self.total = total
    self.current = current
    self.results = results
    self.label = label
  }

  /// 알약 안쪽이 차오르는 비율
  nonisolated static let fillRatio: CGFloat = 0.6 // tokens-only: 웹 ProgressDots 의 scaleX 0.6(차오름 비율, 토큰 없음)

  /// 점 i 의 왼쪽 끝 — 지금 점 뒤의 점들은 알약 폭만큼 밀린다
  nonisolated static func position(_ i: Int, current: Int) -> CGFloat {
    let step = TenseigoComponent.ProgressDots.size + TenseigoSpace.s1 * 1.5
    return step * CGFloat(i) + (i > current ? TenseigoComponent.ProgressDots.current - TenseigoComponent.ProgressDots.size : 0)
  }

  /// 전체 폭 — 쪽마다 같다
  nonisolated static func width(total: Int) -> CGFloat {
    (TenseigoComponent.ProgressDots.size + TenseigoSpace.s1 * 1.5) * CGFloat(max(total - 1, 0)) + TenseigoComponent.ProgressDots.current
  }

  /// 읽어 줄 값 — 「6문제 중 3번째 · 맞힘 1 · 틀림 1」(부분 정답 · 채점 안 함은 있을 때만)
  nonisolated static func valueText(total: Int, current: Int, results: [Result], learn: TenseigoMessages.Learn) -> String {
    let done = Array(results.prefix(min(current, total)))
    let count = { (r: Result) in done.filter { $0 == r }.count }
    return [
      TenseigoMessages.fill(learn.progressOf, ["total": total, "now": min(current + 1, total)]),
      TenseigoMessages.fill(learn.progressOk, ["n": count(.correct)]),
      count(.partial) > 0 ? TenseigoMessages.fill(learn.progressPartial, ["n": count(.partial)]) : nil,
      TenseigoMessages.fill(learn.progressWrong, ["n": count(.wrong)]),
      count(.neutral) > 0 ? TenseigoMessages.fill(learn.progressNeutral, ["n": count(.neutral)]) : nil,
    ].compactMap(\.self).joined(separator: " · ")
  }

  public var body: some View {
    let size = TenseigoComponent.ProgressDots.size
    let done = min(current, total)
    let move = ts.reduceMotion ? nil : ts.springs.gentle
    ZStack(alignment: .leading) {
      ForEach(0..<max(total, 0), id: \.self) { i in
        dot(i < done && i < results.count ? results[i] : nil, pending: i >= done)
          .frame(width: size, height: size)
          .opacity(i == current ? 0 : 1)
          .offset(x: Self.position(i, current: current))
          .animation(move, value: current)
          .animation(TenseigoEase.standard(TenseigoDuration.base), value: done)
      }
      if current < total {
        // 지금 점 — 한 개가 자리를 옮겨 다니고, 안쪽이 차오른다
        // 바깥 알약은 정체를 지켜 새 자리로 미끄러지고, 안쪽 채움만 문제마다 새로 만들어 다시 차오른다(웹 motion.i key={current})
        Capsule().fill(ts.colors.accentSoft)
          .overlay(alignment: .leading) {
            CurrentFill(ratio: Self.fillRatio).id(current)
          }
          .clipShape(Capsule())
          .frame(width: TenseigoComponent.ProgressDots.current, height: size)
          .offset(x: Self.position(current, current: current))
          .animation(move, value: current)
      }
    }
    .frame(width: Self.width(total: total), height: size, alignment: .leading)
    // TProgress 와 같다 — 읽기 영역만 44 로 넓힌다(점 높이 10 은 그대로)
    .modifier(ProgressSemantics(label: label ?? ts.messages.learn.progress))
    .accessibilityValue(Self.valueText(total: total, current: current, results: results, learn: ts.messages.learn))
    .accessibilityAddTraits(.updatesFrequently)
  }

  @ViewBuilder private func dot(_ r: Result?, pending: Bool) -> some View {
    if pending {
      Circle().fill(ts.colors.borderStrong)
    } else {
      switch r {
      case .wrong: Circle().fill(ts.colors.wrong).overlay { DotGlyph(kind: .check).stroke(ts.colors.surface, style: glyphStroke) }
      case .partial: Circle().fill(ts.colors.correct).overlay { DotGlyph(kind: .triangle).stroke(ts.colors.surface, style: glyphStroke) }
      case .neutral: Circle().strokeBorder(ts.colors.borderStrong, lineWidth: TProgressDotsStyle.ring)
      case .correct, nil: Circle().fill(ts.colors.accent)
      }
    }
  }

  private var glyphStroke: StrokeStyle {
    StrokeStyle(lineWidth: TProgressDotsStyle.glyph, lineCap: .round, lineJoin: .round)
  }
}

/// 점 안 표시 — 웹 10 × 10 좌표의 ✓ · △
private struct DotGlyph: Shape {
  enum Kind { case check, triangle }
  let kind: Kind

  nonisolated func path(in rect: CGRect) -> Path {
    let s = rect.width / 10
    let p = { (x: CGFloat, y: CGFloat) in CGPoint(x: rect.minX + x * s, y: rect.minY + y * s) }
    var path = Path()
    switch kind {
    case .check:
      path.move(to: p(2.9, 5.1)); path.addLine(to: p(4.4, 6.7)); path.addLine(to: p(7.3, 3.4))
    case .triangle:
      path.move(to: p(5, 2.9)); path.addLine(to: p(7.2, 6.8)); path.addLine(to: p(2.8, 6.8)); path.closeSubpath()
    }
    return path
  }
}

/// 진행 점 값 — 웹과 같다(토큰 없음)
enum TProgressDotsStyle {
  static let ring: CGFloat = 1.5 // tokens-only: 웹 ProgressDots 채점 안 함 점의 테두리 1.5
  static let glyph: CGFloat = 1.6 // tokens-only: 웹 ProgressDots ✓ · △ 의 선 굵기 1.6
}

/// 지금 점 안쪽 채움 — 새로 만들어질 때마다 빈 채로 시작해 차오른다(동작 줄이기는 제 폭에서 투명도로)
private struct CurrentFill: View {
  let ratio: CGFloat
  @State private var filled = false
  @Environment(\.tenseigo) private var ts

  var body: some View {
    GeometryReader { g in
      Capsule().fill(ts.colors.accent)
        .frame(width: g.size.width * (ts.reduceMotion || filled ? ratio : 0))
        .opacity(ts.reduceMotion && !filled ? 0 : 1)
    }
    .onAppear {
      withAnimation(ts.reduceMotion ? TenseigoEase.standard(TenseigoDuration.base) : TenseigoEase.emphasized(TenseigoDuration.deliberate * 2)) { filled = true }
    }
  }
}
