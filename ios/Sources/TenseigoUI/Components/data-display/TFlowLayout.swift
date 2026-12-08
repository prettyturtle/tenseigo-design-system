import SwiftUI

/// 줄바꿈 배치 — 칩 · 낱말 조각처럼 크기가 제각각인 것을 한 줄에 놓다가 폭이 모자라면 다음 줄로(웹 flex flex-wrap gap).
/// 줄 안에서는 세로 가운데에 맞춘다. 줄마다 남는 폭은 `alignment` 대로(앞 · 가운데 · 끝 · 사이) — 버튼 묶음 · 알림 버튼 줄도 이것을 쓴다.
/// 오른쪽에서 왼쪽으로 쓰는 언어에서는 SwiftUI 가 자리를 좌우로 뒤집는다.
/// 한 줄에 하나만 들어가도 넘치는 것은 그 줄에 혼자 두고 폭에 맞춰 줄인다.
// hako-debt: cache 를 쓰지 않아 크기 묻기 · 놓기마다 자식 크기를 다시 잰다 — 칩이 수백 개라 스크롤이 버벅이면 makeCache 에 크기를 담아 둔다
public struct TFlowLayout: Layout {
  /// 줄마다 남는 폭을 둘 곳 — 앞(남는 폭은 뒤에) · 가운데 · 끝 · 사이(사이 간격으로 나눔)
  public enum RowAlignment: Sendable, CaseIterable {
    case start, center, end, between
  }

  private let spacing: CGFloat
  private let lineSpacing: CGFloat
  private let alignment: RowAlignment
  /// 양옆 안쪽 여백 — 가장 넓은 자식이 들어갈 만큼만 쓴다(패키지 안 RubyLine 이 넓은 후리가나 자리로)
  private var inset: CGFloat = 0

  /// `spacing` 은 옆 간격, `lineSpacing` 은 줄 간격(주지 않으면 spacing 과 같다) — 둘 다 TenseigoSpace 값을 넘긴다.
  /// `alignment` 가 start 가 아니면 받은 폭을 다 쓰고 그 안에서 줄마다 놓는다
  public init(spacing: CGFloat = TenseigoSpace.s2, lineSpacing: CGFloat? = nil, alignment: RowAlignment = .start) {
    self.spacing = spacing
    self.lineSpacing = lineSpacing ?? spacing
    self.alignment = alignment
  }

  init(spacing: CGFloat, lineSpacing: CGFloat, inset: CGFloat, alignment: RowAlignment = .start) {
    self.init(spacing: spacing, lineSpacing: lineSpacing, alignment: alignment)
    self.inset = inset
  }

  /// 쓸 안쪽 여백 — 정해진 폭에서 가장 넓은 자식 폭을 뺀 나머지의 반까지(큰 글자에서 여백 때문에 글자가 잘리지 않게)
  nonisolated static func usedInset(_ inset: CGFloat, width: CGFloat?, widest: CGFloat) -> CGFloat {
    guard inset > 0, let width else { return inset }
    return Swift.min(inset, Swift.max(0, (width - widest) / 2))
  }

  private func usedInset(_ subviews: Subviews, _ width: CGFloat?) -> CGFloat {
    guard inset > 0 else { return 0 }
    return Self.usedInset(inset, width: width, widest: subviews.map { $0.sizeThatFits(.unspecified).width }.max() ?? 0)
  }

  public func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    let e = usedInset(subviews, proposal.width)
    let inner = proposal.width.map { $0 - 2 * e }
    let size = Self.arrange(sizes: sizes(subviews, ProposedViewSize(width: inner, height: proposal.height)), maxWidth: inner, spacing: spacing, lineSpacing: lineSpacing, glued: subviews.map { $0[TFlowGlue.self] }).size
    return alignment == .start ? CGSize(width: size.width + 2 * e, height: size.height) : CGSize(width: proposal.width ?? size.width + 2 * e, height: size.height)
  }

  public func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    let e = usedInset(subviews, bounds.width)
    let inner = bounds.width - 2 * e
    let sizes = sizes(subviews, ProposedViewSize(width: inner, height: proposal.height))
    let arranged = Self.arrange(sizes: sizes, maxWidth: inner, spacing: spacing, lineSpacing: lineSpacing, glued: subviews.map { $0[TFlowGlue.self] })
    let frames = Self.aligned(arranged.frames, lines: arranged.lines, width: inner, spacing: spacing, alignment: alignment, hangs: subviews.map { $0[TFlowHang.self] })
    for (view, frame) in zip(subviews, frames) {
      view.place(at: CGPoint(x: bounds.minX + e + frame.minX, y: bounds.minY + frame.minY), proposal: ProposedViewSize(frame.size))
    }
  }

  /// 저마다 알맞은 크기 — 줄 폭보다 넓으면 줄 폭으로 다시 물어 줄인다(긴 낱말이 칸 밖으로 넘치지 않게)
  private func sizes(_ subviews: Subviews, _ proposal: ProposedViewSize) -> [CGSize] {
    subviews.map { view in
      let ideal = view.sizeThatFits(.unspecified)
      guard let width = proposal.width, ideal.width > width else { return ideal }
      return view.sizeThatFits(ProposedViewSize(width: width, height: nil))
    }
  }

  /// 소수점 오차 — 딱 맞는 폭인데 반올림 때문에 다음 줄로 넘어가지 않게
  nonisolated static let tolerance: CGFloat = 0.5 // tokens-only: 소수점 오차 허용(반 pt)

  /// 크기들을 줄로 나눈 자리(앞 맞춤) · 전체 크기 · 줄마다 든 번호. maxWidth 가 없으면 한 줄.
  /// `glued[i]` 면 i 는 앞 것과 같은 줄에 둔다 — 넘치면 앞 것(그 앞에 붙은 것까지)을 함께 다음 줄로(일본어 금칙). 줄에 하나는 남긴다
  nonisolated static func arrange(sizes: [CGSize], maxWidth: CGFloat?, spacing: CGFloat, lineSpacing: CGFloat, glued: [Bool] = []) -> (frames: [CGRect], size: CGSize, lines: [[Int]]) {
    var lines: [[Int]] = []
    var x: CGFloat = 0
    let isGlued = { (i: Int) in i > 0 && i < glued.count && glued[i] }
    for (i, s) in sizes.enumerated() {
      let overflows = maxWidth.map { x + spacing + s.width > $0 + tolerance } ?? false
      if let last = lines.indices.last, !overflows {
        lines[last].append(i)
        x += spacing + s.width
      } else if let last = lines.indices.last, let head = lines[last].first, isGlued(i) {
        var start = i - 1
        while start > head, isGlued(start) { start -= 1 }
        // 옮길 덩이가 한 줄을 넘으면 금칙을 지키지 않는다
        let chunk = sizes[start...i].map(\.width).reduce(0, +) + spacing * CGFloat(i - start)
        if start > head, maxWidth.map({ chunk <= $0 + tolerance }) ?? true {
          lines[last].removeAll { $0 >= start }
          lines.append(Array(start...i))
        } else {
          // 줄 전체가 한 덩이거나 옮길 덩이가 줄보다 넓으면 — 금칙보다 넘치지 않는 것이 먼저
          lines.append([i])
        }
        x = lines[lines.count - 1].map { sizes[$0].width }.reduce(0, +) + spacing * CGFloat(lines[lines.count - 1].count - 1)
      } else {
        lines.append([i])
        x = s.width
      }
    }
    var frames = Array(repeating: CGRect.zero, count: sizes.count)
    var y: CGFloat = 0
    var widest: CGFloat = 0
    for (n, line) in lines.enumerated() {
      let height = line.map { sizes[$0].height }.max() ?? 0
      var left: CGFloat = 0
      for i in line {
        let s = sizes[i]
        frames[i] = CGRect(x: left, y: y + (height - s.height) / 2, width: s.width, height: s.height)
        left += s.width + spacing
      }
      widest = Swift.max(widest, left - spacing)
      y += height + (n < lines.count - 1 ? lineSpacing : 0)
    }
    return (frames, CGSize(width: lines.isEmpty ? 0 : widest, height: y), lines)
  }

  /// 앞 맞춤 자리를 줄마다 정렬대로 옮긴다 — 남는 폭은 가운데 반 · 끝 전부 · 사이 고르게(한 개뿐인 줄은 앞).
  /// `hangs[i]` 인 것(띄어쓰기)이 줄 끝에 남으면 쓴 폭에 넣지 않는다 — 웹처럼 줄 끝 빈칸은 정렬을 밀지 않는다
  nonisolated static func aligned(_ frames: [CGRect], lines: [[Int]], width: CGFloat, spacing: CGFloat, alignment: RowAlignment, hangs: [Bool] = []) -> [CGRect] {
    guard alignment != .start else { return frames }
    var out = frames
    for line in lines {
      var shown = line[...]
      while let last = shown.last, shown.count > 1, last < hangs.count, hangs[last] { shown = shown.dropLast() }
      let used = shown.map { frames[$0].width }.reduce(0, +) + spacing * CGFloat(Swift.max(0, shown.count - 1))
      let extra = Swift.max(0, width - used)
      for (k, i) in line.enumerated() {
        let shift: CGFloat =
          switch alignment {
          case .start: 0
          case .center: extra / 2
          case .end: extra
          case .between: line.count > 1 ? extra / CGFloat(line.count - 1) * CGFloat(k) : 0
          }
        out[i].origin.x += shift
      }
    }
    return out
  }
}

/// TFlowLayout 의 자식이 앞 자식과 같은 줄에 있어야 하는가(일본어 금칙 — 줄 머리에 못 오는 작은 가나 · 닫는 괄호, 줄 끝에 못 오는 여는 괄호 뒤)
struct TFlowGlue: LayoutValueKey {
  static let defaultValue = false
}

/// 줄 끝에 남으면 정렬 폭에 넣지 않는 자식(띄어쓰기)
struct TFlowHang: LayoutValueKey {
  static let defaultValue = false
}
