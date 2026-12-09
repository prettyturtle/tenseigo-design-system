import OSLog
import SwiftUI

/// 한 획의 채점 — 통과 · 방향이 반대 · 자리가 다름 · 너무 짧음, 그리고 본보기 획과의 평균 거리(그림 칸 단위)
public struct TStrokeScore: Sendable, Equatable {
  public enum Reason: Sendable, CaseIterable {
    case ok, direction, position, short
  }

  public let ok: Bool
  public let reason: Reason
  public let distance: Double
}

/// 다 썼을 때 — 획 수와 통과하지 못한 획 시도 수
public struct TStrokeResult: Sendable, Equatable {
  public let strokes: Int
  public let mistakes: Int
}

/// 따라 쓰기 칸 — 흐린 본보기 글자 위에 손가락으로 한 획씩 긋는다. 획마다 방향과 대략의 자리를 채점해
/// 통과하면 본보기 모양으로 먹 색이 들고, 아니면 그은 선이 오답 색으로 남아 이유를 알려 준다(다시 그으면 사라진다).
/// 「획순 보기」 는 획을 차례로 그려 보이고(동작 줄이기에서는 번호만 붙여 한 번에), 「다시 쓰기」 는 처음부터. 획 데이터는 부르는 쪽이 넘긴다
public struct TStrokeTrace: View {
  /// 그림 칸 좌표
  typealias Point = CGPoint

  private let char: String
  private let strokes: [String]
  private let box: CGFloat
  private let tolerance: Double
  private let showModel: Bool
  private let label: String?
  private let onStroke: ((Int, TStrokeScore) -> Void)?
  private let onComplete: ((TStrokeResult) -> Void)?
  @State private var done = 0
  @State private var ink: [Point]?
  @State private var miss: [Point]?
  @State private var message = ""
  @State private var demo = 0
  @State private var demoShown = false
  @State private var mistakes = 0
  @State private var fails = 0
  @State private var finishes = 0
  /// 긋는 중 — 제스처가 취소되면(전화 · 제어 센터 · 스크롤이 가져감) onEnded 없이 false 로 돌아온다
  @GestureState private var drawing = false
  @Environment(\.tenseigo) private var ts
  @Environment(\.legibilityWeight) private var legibility

  /// `strokes` 는 획마다 SVG 경로(d), 쓰는 순서대로 — 좌표는 0 ~ box 칸 안(기본 109, KanjiVG 와 같은 칸). `tolerance` 는 허용 거리(칸 한 변에 대한 비율).
  /// `showModel: false` 면 본보기와 시작 동그라미를 숨긴다(외워서 쓰기)
  public init(char: String, strokes: [String], box: CGFloat = 109, tolerance: Double = 0.15, showModel: Bool = true, label: String? = nil, onStroke: ((Int, TStrokeScore) -> Void)? = nil, onComplete: ((TStrokeResult) -> Void)? = nil) {
    self.char = char
    self.strokes = strokes
    self.box = box
    self.tolerance = tolerance
    self.showModel = showModel
    self.label = label
    self.onStroke = onStroke
    self.onComplete = onComplete
  }

  private var finished: Bool { done >= strokes.count }

  public var body: some View {
    let t = ts.messages.ui
    VStack(alignment: .leading, spacing: TenseigoSpace.s3) {
      GeometryReader { g in
        canvas(scale: g.size.width / box)
          .contentShape(Rectangle())
          .gesture(draw(scale: g.size.width / box))
          .swipeBackYield()
      }
      .aspectRatio(1, contentMode: .fit)
      .background(ts.colors.surface, in: RoundedRectangle(cornerRadius: TenseigoRadius.xl))
      .overlay { RoundedRectangle(cornerRadius: TenseigoRadius.xl).strokeBorder(ts.colors.border, lineWidth: 1) }
      .clipShape(RoundedRectangle(cornerRadius: TenseigoRadius.xl))
      .accessibilityHidden(true)
      HStack(spacing: TenseigoSpace.s3) {
        Text(message.isEmpty ? (showModel ? t.strokeHint : "") : message)
          .tenseigoText(ts.type.caption)
          .foregroundStyle(miss != nil ? ts.colors.wrong : finished ? ts.colors.correct : ts.colors.textMuted)
          .frame(maxWidth: .infinity, alignment: .leading)
        Text(TenseigoMessages.fill(t.strokeProgress, ["n": Swift.min(done, strokes.count), "total": strokes.count]))
          .monospacedDigit()
          .tenseigoText(ts.type.caption)
          .foregroundStyle(ts.colors.textMuted)
      }
      TFlowLayout(spacing: TenseigoSpace.s2, lineSpacing: TenseigoSpace.s2) {
        TButton(t.strokeShowOrder, variant: .secondary, size: .sm, leadingIcon: TIcon(.play)) {
          demo += 1
          demoShown = false
        }
        TButton(t.strokeRetry, variant: .ghost, size: .sm, leadingIcon: TIcon(.rotateCcw), action: retry)
      }
    }
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label.map { Text($0) } ?? Self.name(char, t.strokeTraceOf))
    .tenseigoHaptic(.error, trigger: fails)
    .tenseigoHaptic(.success, trigger: finishes)
    // 취소된 획은 채점하지 않고 버린다(웹 pointercancel) — 정상으로 뗀 획은 onEnded 가 이미 ink 를 비웠다
    .onChange(of: drawing) { _, now in if !now { ink = nil } }
    .task(id: strokes) { Self.report(strokes) }
  }

  // MARK: 그림

  private func canvas(scale: CGFloat) -> some View {
    let width = box * Self.inkRatio * scale
    let style = StrokeStyle(lineWidth: width, lineCap: .round, lineJoin: .round)
    let fit = CGAffineTransform(scaleX: scale, y: scale)
    let start = done < strokes.count && showModel && demo == 0 ? Self.pathStart(strokes[done]) : nil
    return ZStack(alignment: .topLeading) {
      guide(scale: scale)
      ForEach(Array(strokes.enumerated()), id: \.offset) { i, d in
        Self.model(d, fit)
          .stroke(modelColor(i), style: style)
          .opacity(i >= done && !showModel ? 0 : 1)
          .animation(TenseigoEase.standard(TenseigoDuration.fast), value: done)
      }
      if let start {
        Circle().fill(ts.colors.accentStrong)
          .frame(width: box * Self.dotRatio * 2 * scale, height: box * Self.dotRatio * 2 * scale)
          .position(x: start.x * scale, y: start.y * scale)
      }
      if let miss { Self.polyline(miss).applying(fit).stroke(ts.colors.wrong, style: style).opacity(Self.missOpacity) }
      if let ink { Self.polyline(ink).applying(fit).stroke(ts.colors.accentStrong, style: style) }
      if demo > 0 { demoLayer(scale: scale, style: style).id(demo) }
    }
  }

  private func guide(scale: CGFloat) -> some View {
    let mid = box / 2 * scale, side = box * scale
    return Path { p in
      p.move(to: CGPoint(x: mid, y: 0)); p.addLine(to: CGPoint(x: mid, y: side))
      p.move(to: CGPoint(x: 0, y: mid)); p.addLine(to: CGPoint(x: side, y: mid))
    }
    .stroke(ts.colors.border, style: StrokeStyle(lineWidth: box * Self.guideRatio * scale, dash: [box * Self.dashRatio * scale, box * Self.dashRatio * scale]))
  }

  /// 획순 보기 — 획마다 deliberate 로 그리고 fast 만큼 쉰다. 시작점에 번호. 동작 줄이기에서는 한 번에
  private func demoLayer(scale: CGFloat, style: StrokeStyle) -> some View {
    let fit = CGAffineTransform(scaleX: scale, y: scale)
    let per = TenseigoDuration.deliberate + TenseigoDuration.fast
    let drawn = demoShown || ts.reduceMotion
    return ZStack(alignment: .topLeading) {
      ForEach(Array(strokes.enumerated()), id: \.offset) { i, d in
        Self.model(d, fit)
          .trim(from: 0, to: drawn ? 1 : 0)
          .stroke(ts.colors.accentStrong, style: style)
          .animation(ts.reduceMotion ? nil : TenseigoEase.standard(TenseigoDuration.deliberate).delay(Double(i) * per), value: demoShown)
        if let s = Self.pathStart(d) {
          // 웹 SVG <text x y> 처럼 그 점이 글자의 왼쪽 기준선
          Text(verbatim: "\(i + 1)")
            .font(Font(TenseigoTextMetrics.font(family: .sans, size: box * Self.numberRatio * scale, weight: TenseigoTextMetrics.legibleWeight(Font.Weight.semibold.tenseigoValue, bold: legibility == .bold))))
            .foregroundStyle(ts.colors.textMuted)
            .alignmentGuide(.leading) { _ in -(s.x - box * Self.numberOffset.x) * scale }
            .alignmentGuide(.top) { d in d[.firstTextBaseline] - (s.y - box * Self.numberOffset.y) * scale }
        }
      }
    }
    .onAppear { demoShown = true }
  }

  private func modelColor(_ i: Int) -> Color {
    if i < done { return ts.colors.text }
    return i == done && showModel ? ts.colors.textSubtle : ts.colors.borderStrong
  }

  // MARK: 긋기

  private func draw(scale: CGFloat) -> some Gesture {
    DragGesture(minimumDistance: 0)
      .updating($drawing) { _, state, _ in state = true }
      .onChanged { v in
        guard !finished, scale > 0 else { return }
        let p = CGPoint(x: v.location.x / scale, y: v.location.y / scale)
        guard var pts = ink else {
          demo = 0
          miss = nil
          ink = [p]
          return
        }
        // 아주 가까운 점은 버린다 — 칸의 1% 보다 가까우면 같은 자리
        if let last = pts.last, Self.gap(last, p) < box * Self.minStepRatio { return }
        pts.append(p)
        ink = pts
      }
      .onEnded { _ in end() }
  }

  private func end() {
    let t = ts.messages.ui
    guard let pts = ink else { return }
    ink = nil
    guard done < strokes.count else { return }
    // 읽지 못하는 획은 채점할 수 없다 — report 가 이미 알렸으니 그 획을 건너뛰어 끝까지 쓸 수 있게
    guard let model = Self.parsed(strokes[done]) else {
      advance()
      return
    }
    let score = Self.score(pts, Self.sample(model), box: box, tolerance: tolerance)
    onStroke?(done, score)
    if score.ok {
      advance()
    } else {
      mistakes += 1
      fails += 1
      miss = pts
      message = switch score.reason {
      case .ok: t.strokeOk
      case .direction: t.strokeDirection
      case .position: t.strokePosition
      case .short: t.strokeShort
      }
      announce()
    }
  }

  private func advance() {
    let t = ts.messages.ui
    done += 1
    if done >= strokes.count {
      finishes += 1
      message = t.strokeDone
      onComplete?(TStrokeResult(strokes: strokes.count, mistakes: mistakes))
    } else {
      message = t.strokeOk
    }
    announce()
  }

  /// 획마다 결과를 알린다 — 같은 문구가 이어져도(두 번 연속 실패 · 통과) 매번
  private func announce() {
    AccessibilityNotification.Announcement(message).post()
  }

  private func retry() {
    done = 0
    miss = nil
    message = ""
    demo = 0
    mistakes = 0
  }

  // MARK: 규칙 — 웹 StrokeTrace 의 resample · scoreStroke · pathStart 와 같다

  static let inkRatio: CGFloat = 0.07 // tokens-only: 웹 획 굵기 = 칸의 7%
  static let dotRatio: CGFloat = 0.035 // tokens-only: 웹 다음 획 시작 동그라미 반지름 = 칸의 3.5%
  static let guideRatio: CGFloat = 0.008 // tokens-only: 웹 십자 보조선 굵기 = 칸의 0.8%
  static let dashRatio: CGFloat = 0.03 // tokens-only: 웹 보조선 점선 = 칸의 3%
  static let numberRatio: CGFloat = 0.09 // tokens-only: 웹 획순 번호 글자 = 칸의 9%(칸 비율이라 글자 단계를 쓰지 않는다)
  nonisolated static let numberOffset = CGPoint(x: 0.06, y: 0.03) // tokens-only: 웹 획순 번호 자리(dx −6% · dy −3%)
  static let minStepRatio: CGFloat = 0.01 // tokens-only: 웹 점 버리기 = 칸의 1%
  static let missOpacity = 0.6 // tokens-only: 웹 실패 획 opacity-60

  static func name(_ char: String, _ template: String) -> Text {
    let parts = template.components(separatedBy: "{char}")
    return Text(parts.first ?? "") + Text(TRubyText.japanese(char)) + Text(parts.count > 1 ? parts[1] : "")
  }

  nonisolated static func gap(_ a: Point, _ b: Point) -> CGFloat { hypot(a.x - b.x, a.y - b.y) }

  nonisolated static func length(_ pts: [Point]) -> CGFloat {
    zip(pts, pts.dropFirst()).reduce(0) { $0 + gap($1.0, $1.1) }
  }

  /// 선을 길이 기준으로 고르게 n 점으로 다시 찍는다 — 빨리 그은 곳과 천천히 그은 곳의 점 수 차이를 없앤다
  nonisolated static func resample(_ points: [Point], _ n: Int) -> [Point] {
    guard let first = points.first else { return [] }
    let total = length(points)
    if total == 0 { return Array(repeating: first, count: n) }
    var out: [Point] = []
    var seg = 1
    var walked: CGFloat = 0
    for k in 0..<n {
      let want = total * CGFloat(k) / CGFloat(n - 1)
      while seg < points.count - 1, walked + gap(points[seg - 1], points[seg]) < want {
        walked += gap(points[seg - 1], points[seg])
        seg += 1
      }
      let a = points[seg - 1], b = points[Swift.min(seg, points.count - 1)]
      let len = gap(a, b)
      let f = len > 0 ? Swift.min(1, Swift.max(0, (want - walked) / len)) : 0
      out.append(CGPoint(x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f))
    }
    return out
  }

  /// 그은 획을 본보기 획과 견준다 — 같은 수의 점으로 다시 찍어 같은 차례끼리 평균 거리. 거꾸로 짝지은 쪽이 가깝고 허용 안이면 방향 반대, 바로 짝지은 거리가 허용 밖이면 자리 다름
  // hako-debt: 점 평균 거리만 본다(꺾임 · 삐침 · 모양 비교 없음 — 웹과 같다). 실제 한자 데이터로 가짜 통과 · 실패가 보고되면 DTW 같은 모양 비교로
  nonisolated static func score(_ drawn: [Point], _ expected: [Point], box: CGFloat = 109, tolerance: Double = 0.15) -> TStrokeScore {
    // 점(、) 같은 짧은 획도 받도록 본보기 길이의 3할 또는 칸의 3% 중 큰 쪽
    if drawn.count < 2 || length(drawn) < Swift.max(length(expected) * 0.3, box * 0.03) { return TStrokeScore(ok: false, reason: .short, distance: .infinity) }
    let n = 24
    let a = resample(drawn, n), b = resample(expected, n)
    let forward = Double((0..<n).reduce(CGFloat(0)) { $0 + gap(a[$1], b[$1]) } / CGFloat(n))
    let backward = Double((0..<n).reduce(CGFloat(0)) { $0 + gap(a[$1], b[n - 1 - $1]) } / CGFloat(n))
    let limit = tolerance * Double(box)
    if backward < forward && backward <= limit { return TStrokeScore(ok: false, reason: .direction, distance: backward) }
    if forward > limit { return TStrokeScore(ok: false, reason: .position, distance: forward) }
    return TStrokeScore(ok: true, reason: .ok, distance: forward)
  }

  /// 획 경로의 첫 점(첫 명령 M · m 의 좌표 — 웹처럼 뒤는 보지 않는다). 없으면 nil
  nonisolated static func pathStart(_ d: String) -> Point? {
    SVGPathData.start(d)
  }

  /// 그릴 수 있는 획 — 읽지 못하거나 빈 경로면 nil
  nonisolated static func parsed(_ d: String) -> Path? {
    guard let p = TStampRules.parse(d), !p.isEmpty else { return nil }
    return p
  }

  /// 읽지 못하는 획을 시끄럽게 알린다 — 그대로 두면 본보기가 비고 그 획을 끝내 통과할 수 없다
  nonisolated static func report(_ strokes: [String]) {
    for (i, d) in strokes.enumerated() where parsed(d) == nil {
      log.fault("따라 쓰기 획 \(i + 1, privacy: .public) 의 경로를 읽지 못했습니다 — \(d, privacy: .public)")
      assertionFailure("TenseigoUI: 따라 쓰기 획 \(i + 1) 의 경로를 읽지 못했습니다 — \(d)")
    }
  }

  private nonisolated static let log = Logger(subsystem: "TenseigoUI", category: "strokes")

  /// 본보기 획을 길이 기준 32 점으로(웹 getPointAtLength 와 같은 몫)
  nonisolated static func sample(_ path: Path) -> [Point] {
    (0..<32).compactMap { i in
      i == 0 ? path.trimmedPath(from: 0, to: 0.0001).cgPath.firstPoint : path.trimmedPath(from: 0, to: CGFloat(i) / 31).currentPoint
    }
  }

  nonisolated static func model(_ d: String, _ fit: CGAffineTransform) -> Path {
    // 읽지 못하는 획은 report 가 알리고 빈 모양으로 둔다
    (parsed(d) ?? Path()).applying(fit)
  }

  nonisolated static func polyline(_ pts: [Point]) -> Path {
    Path { p in p.addLines(pts) }
  }
}

private extension CGPath {
  /// 첫 move 점
  var firstPoint: CGPoint? {
    var out: CGPoint?
    applyWithBlock { e in
      if out == nil, e.pointee.type == .moveToPoint { out = e.pointee.points[0] }
    }
    return out
  }
}
