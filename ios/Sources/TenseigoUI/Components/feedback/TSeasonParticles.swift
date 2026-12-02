import SwiftUI

/// 칸 위에 계절 조각을 계속 내리는 장식 층 — 봄 꽃잎 · 여름 반딧불 · 가을 단풍 · 겨울 눈. 감싼 칸을 가득 덮고, 읽어 주지 않으며 누름을 가로막지 않는다.
/// 동작 줄이기에서는 그리지 않는다. 색은 지금 모드의 강조색 토큰. 조각 자리는 시드와 시각만으로 정해져(난수 없음) 같은 시각엔 늘 같은 그림이다.
public struct TSeasonParticles: View {
  /// 빽빽함 — 칸 넓이에 비례해 조각 수가 정해진다
  public enum Density: Sendable, CaseIterable {
    case sparse, normal, dense
  }

  private let season: TenseigoSeason?
  private let density: Density
  private let seed: UInt64
  @State private var visible = true
  @Environment(\.tenseigo) private var ts

  /// `season` 을 주지 않으면 지금 모드의 계절. `seed` 를 바꾸면 조각 배치가 달라진다(같은 화면에 둘을 겹칠 때)
  public init(season: TenseigoSeason? = nil, density: Density = .normal, seed: UInt64 = 1) {
    self.season = season
    self.density = density
    self.seed = seed
  }

  public var body: some View {
    if !ts.reduceMotion {
      let season = season ?? ts.season
      let palette = ParticlePalette(accent: ts.colors.accent, strong: ts.colors.accentStrong, soft: ts.colors.accentSoft, text: ts.colors.text, dark: ts.theme == .dark)
      // 시각은 TimelineView 가 넘긴다. 스크롤해 화면 밖으로 나가면 멈춘다
      // 60fps 로 묶는다 — 120Hz 화면에서 조각마다 매 프레임 다시 그리는 비용을 반으로
      TimelineView(.animation(minimumInterval: Self.frameInterval, paused: !visible)) { context in
        Canvas { g, size in
          let t = context.date.timeIntervalSinceReferenceDate
          let count = Self.count(width: size.width, height: size.height, density: density)
          for bit in Self.bits(count: count, season: season, width: size.width, height: size.height, time: t, seed: seed) {
            Self.draw(bit, season: season, palette: palette, time: t, in: g)
          }
        }
      }
      // 웹 캔버스처럼 칸 밖으로 나간 조각은 보이지 않게
      .clipped()
      .allowsHitTesting(false)
      .accessibilityHidden(true)
      // 조금이라도 보이면 돈다 — 기본(절반 보임)이면 가장자리에 걸친 장식이 멈춰 보인다
      .onScrollVisibilityChange(threshold: Self.visibleThreshold) { visible = $0 }
    }
  }

  // MARK: 규칙 — 웹 overlays/particles.ts 의 fallParticles 와 같은 값

  /// 10만 pt² 마다 조각 수 — 칸이 커져도 빽빽함이 같다. 아무리 커도 80 까지
  /// 그리는 간격 — 60fps
  nonisolated static let frameInterval: Double = 1.0 / 60 // tokens-only: 장식 조각을 다시 그리는 간격(60fps)
  /// 이만큼만 보여도 돈다
  nonisolated static let visibleThreshold: Double = 0.01 // tokens-only: 「조금이라도 보이면」의 문턱(1%)

  nonisolated static func count(width: CGFloat, height: CGFloat, density: Density) -> Int {
    guard width > 0, height > 0 else { return 0 }
    let perArea: Double =
      switch density {
      case .sparse: 3
      case .normal: 6
      case .dense: 12
      }
    return Swift.min(80, Swift.max(1, Int(((Double(width * height) / 100_000) * perArea).rounded())))
  }

  /// 계절마다 떨어지는 빠르기(초당 pt)와 좌우로 흔들리는 폭 — 반딧불은 떨어지지 않고 떠다닌다
  nonisolated static func fall(_ season: TenseigoSeason) -> (vy: ClosedRange<Double>, sway: Double) {
    switch season {
    case .spring: (24...44, 18)
    case .summer: (-6...6, 14)
    case .autumn: (30...55, 24)
    case .winter: (14...30, 8)
    }
  }

  /// 계절마다 조각 크기 — 눈 · 반딧불은 작은 점, 단풍은 크게
  nonisolated static func size(_ season: TenseigoSeason, _ r: Double) -> Double {
    switch season {
    case .winter: 1.4 + r * 2.4
    case .summer: 1.6 + r * 1.6
    case .autumn: 8 + r * 6
    case .spring: 4.5 + r * 3.5
    }
  }

  struct Bit: Equatable {
    var x: Double
    var y: Double
    var rot: Double
    var flip: Double
    var size: Double
    var alpha: Double
    var tone: Double
    var phase: Double
  }

  /// 시각 t 의 조각들 — 흔들리며 내려가고, 칸 아래로 빠지면 다른 가로 자리로 위에서 다시(반딧불은 위아래 어느 쪽이든 넘어가면 반대쪽에서)
  nonisolated static func bits(count: Int, season: TenseigoSeason, width w: Double, height h: Double, time t: Double, seed: UInt64) -> [Bit] {
    let (range, sway) = fall(season)
    return (0..<count).map { i in
      var r = SeededRandom(seed: seed &* 0x9E37_79B9_7F4A_7C15 &+ UInt64(i))
      let vy = range.lowerBound + r.next() * (range.upperBound - range.lowerBound)
      let size = Self.size(season, r.next())
      let vr = (r.next() * 2 - 1) * 1.2
      let alpha = 0.5 + r.next() * 0.4
      let tone = r.next()
      let phase = r.next() * .pi * 2
      let rot0 = r.next() * .pi * 2
      let flip0 = r.next() * .pi * 2
      let x0 = r.next() * w
      let y0 = r.next() * h
      // 칸 위아래로 조각 두 개만큼 넘어가면 한 바퀴 — 몇 번째 바퀴인지로 새 가로 자리를 정한다
      let out = size * 2
      let travel = h + out * 2
      let along = y0 + out + vy * t
      let lap = (along / travel).rounded(.down)
      let y = along - lap * travel - out
      var lapRandom = SeededRandom(seed: (seed &+ UInt64(i) &* 0x2545_F491_4F6C_DD1D) ^ UInt64(bitPattern: Int64(lap)))
      let xBase = lap == 0 ? x0 : lapRandom.next() * w
      // 웹 vx = sin(0.9t + phase) × sway 를 시각에 대해 적분한 자리
      let span = w + out * 2
      let raw = xBase - sway / 0.9 * cos(0.9 * t + phase)
      let x = (raw + out).truncatingRemainder(dividingBy: span)
      return Bit(x: (x < 0 ? x + span : x) - out, y: y, rot: rot0 + vr * t, flip: flip0 + 2 * t, size: size, alpha: alpha, tone: tone, phase: phase)
    }
  }

  /// 조각 하나 — 웹 drawBit 과 같은 모양 · 색
  static func draw(_ p: Bit, season: TenseigoSeason, palette c: ParticlePalette, time t: Double, in context: GraphicsContext) {
    var g = context
    g.translateBy(x: p.x, y: p.y)
    g.opacity = p.alpha
    let s = p.size
    switch season {
    case .spring:
      g.rotate(by: .radians(p.rot))
      g.scaleBy(x: cos(p.flip) * 0.8 + 0.2, y: 1)
      var petal = Path()
      petal.move(to: CGPoint(x: 0, y: s))
      petal.addCurve(to: CGPoint(x: -s * 0.2, y: -s * 0.95), control1: CGPoint(x: -s * 1.1, y: s * 0.2), control2: CGPoint(x: -s * 0.75, y: -s * 0.9))
      petal.addLine(to: CGPoint(x: 0, y: -s * 0.68))
      petal.addLine(to: CGPoint(x: s * 0.2, y: -s * 0.95))
      petal.addCurve(to: CGPoint(x: 0, y: s), control1: CGPoint(x: s * 0.75, y: -s * 0.9), control2: CGPoint(x: s * 1.1, y: s * 0.2))
      g.fill(petal, with: .color(p.tone > 0.8 ? c.soft : p.tone > 0.4 ? c.accent : c.strong))
    case .autumn:
      g.rotate(by: .radians(p.rot))
      g.scaleBy(x: cos(p.flip) * 0.7 + 0.3, y: 1)
      var leaf = Path()
      for k in 0..<10 {
        let ang = -Double.pi / 2 + Double(k) * .pi / 5
        let rr = k % 2 == 1 ? s * 0.48 : s * (k == 0 ? 1.05 : 0.9)
        let pt = CGPoint(x: cos(ang) * rr, y: sin(ang) * rr)
        if k == 0 { leaf.move(to: pt) } else { leaf.addLine(to: pt) }
      }
      leaf.closeSubpath()
      g.fill(leaf, with: .color(p.tone > 0.5 ? c.strong : c.accent))
    case .summer:
      let pulse = 0.35 + 0.65 * pow(Swift.max(0, sin(t * 1.6 + p.phase)), 2)
      let glow = 10 + s * 3
      g.opacity = pulse * 0.35
      g.fill(Path(ellipseIn: CGRect(x: -glow, y: -glow, width: glow * 2, height: glow * 2)), with: .radialGradient(Gradient(colors: [c.accent, c.accent.opacity(0)]), center: .zero, startRadius: 0, endRadius: glow))
      g.opacity = pulse
      g.fill(Path(ellipseIn: CGRect(x: -s, y: -s, width: s * 2, height: s * 2)), with: .color(c.dark ? c.accent : c.strong))
    case .winter:
      g.fill(Path(ellipseIn: CGRect(x: -s, y: -s, width: s * 2, height: s * 2)), with: .color(c.dark ? c.text : c.accent))
    }
  }
}

/// 조각 색 — 지금 모드의 강조색 토큰
struct ParticlePalette {
  let accent: Color
  let strong: Color
  let soft: Color
  let text: Color
  let dark: Bool
}

/// 시드가 같으면 늘 같은 수열(SplitMix64) — 그리는 중에 시스템 난수를 쓰지 않는다
struct SeededRandom {
  private var state: UInt64

  init(seed: UInt64) { state = seed }

  /// 0 이상 1 미만
  mutating func next() -> Double {
    state &+= 0x9E37_79B9_7F4A_7C15
    var z = state
    z = (z ^ (z >> 30)) &* 0xBF58_476D_1CE4_E5B9
    z = (z ^ (z >> 27)) &* 0x94D0_49BB_1331_11EB
    z ^= z >> 31
    return Double(z >> 11) / Double(UInt64(1) << 53)
  }
}
