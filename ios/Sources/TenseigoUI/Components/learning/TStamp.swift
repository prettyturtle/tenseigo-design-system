import Foundation
import OSLog
import SwiftUI

/// 도장 색 — correct 朱色 · wrong 차분한 먹색 · accent 지금 계절 포인트 · text 본문 색 · spring~winter 그 계절 고정색(지금 계절과 무관)
public enum TStampTone: String, Sendable, CaseIterable {
  case correct, wrong, accent, text, spring, summer, autumn, winter
}

/// 도장 정의 — 100×100 좌표의 붓 획(SVG path)들. 웹 · Android 와 같은 path 원본이라 세 플랫폼 모양이 같다.
/// 내장 도장은 `.maru` · `.hanamaru` · `.yokudekimashita` · `.sakura` 처럼 이름으로 꺼낸다(TStampDefinition+Builtin).
public struct TStampDefinition: Hashable, Sendable {
  /// 붓 한 획 — 적힌 순서대로 그어진다
  public struct Stroke: Hashable, Sendable {
    public let d: String
    /// 붓 굵기(100 좌표 단위). nil 이면 stamp.stroke(fine 이면 stamp.strokeFine)
    public let width: Double?
    public let fine: Bool
    /// 긋는 시간 · 찍힌 뒤 시작까지(ms — 웹 정의 · 계약 strokes 와 같은 단위)
    public let duration: Double
    public let delay: Double

    /// 숫자가 아니거나 음수인 시간은 기본값으로, 0 이하 굵기는 nil(기본 굵기)로 — 애니메이션 시간 · 선 굵기가 nan 이 되지 않게
    public init(d: String, width: Double? = nil, fine: Bool = false, duration: Double = TStampDefinition.defaultDuration, delay: Double = 0) {
      self.d = d
      self.width = width.flatMap { $0.isFinite && $0 > 0 ? $0 : nil }
      self.fine = fine
      self.duration = duration.isFinite && duration >= 0 ? duration : TStampDefinition.defaultDuration
      self.delay = delay.isFinite && delay >= 0 ? delay : 0
    }
  }

  /// path 좌표계 — 100×100(웹 viewBox 와 같다)
  public static let canvas = CGRect(x: 0, y: 0, width: unit, height: unit)
  static let unit: CGFloat = 100 // tokens-only: 도장 path 좌표계의 한 변(웹 viewBox 0 0 100 100)

  /// 획 하나를 긋는 기본 시간(ms) — 웹 Stamp 의 560ms
  public static let defaultDuration: Double = 560 // tokens-only: 웹 Stamp 획 기본 시간(정의 자료 값, 토큰 없음)

  public let id: String
  /// 읽어 주는 이름 — 화면 언어 사전(stamps)에 같은 id 가 있으면 그것이 이긴다
  public let label: String
  public let strokes: [Stroke]
  public let tone: TStampTone
  public let tilt: Double
  /// 그릴 상자(100×100 좌표 안) — 물결 밑줄처럼 가로로 긴 도장만 다르다
  public let viewBox: CGRect

  public init(id: String, label: String, strokes: [Stroke], tone: TStampTone = .correct, tilt: Double = 0, viewBox: CGRect = TStampDefinition.canvas) {
    self.id = id
    self.label = label
    self.strokes = strokes
    self.tone = tone
    self.tilt = tilt.isFinite ? tilt : 0
    if Self.drawable(viewBox) {
      self.viewBox = viewBox
    } else {
      // 넓이 없는 상자는 그릴 비율을 0 이나 무한으로 만든다 — 기본 칸으로 그리고 알린다
      StampLibrary.log.fault("도장 viewBox 를 쓸 수 없어 100×100 으로 그립니다 — \(id, privacy: .public)")
      self.viewBox = Self.canvas
    }
  }

  /// 그릴 수 있는 상자 — 네 값이 유한하고 너비 · 높이가 0 보다 크다
  nonisolated static func drawable(_ box: CGRect) -> Bool {
    // CGRect.width 는 음수 너비를 뒤집어 돌려주므로 size 를 그대로 본다
    [box.origin.x, box.origin.y, box.size.width, box.size.height].allSatisfy(\.isFinite) && box.size.width > 0 && box.size.height > 0
  }

  /// 다 찍히기까지(초 — 획의 ms 를 모아 화면 시간으로)
  public var duration: Double { (strokes.map { $0.delay + $0.duration }.max() ?? 0) / 1000 }
}

/// 손으로 찍은 도장. 1.3배에서 bouncy 스프링으로 내려앉으며(찍힘) 획이 순서대로 그어진다(emphasized). 찍히는 순간(delay 뒤) 진동 — 오답 표시(✓)는 오류, 나머지는 성공.
/// 동작 줄이기에서는 다 그려진 모양이 투명도(base)로만 나타난다. 다시 찍으려면 `.id(…)` 를 바꿔 새로 그린다.
/// 도장은 글이 아니라 그림이라 `size`(pt) 를 따른다 — 큰 글자 설정과 상관없다.
public struct TStamp: View {
  private let stamp: TStampDefinition
  private let size: CGFloat
  private let tone: TStampTone?
  private let animate: Bool
  private let delay: Double
  private let tilt: Double?
  private let decorative: Bool
  private let onComplete: (() -> Void)?
  /// 기본 한 변 — 웹 Stamp 의 size 84
  @usableFromInline static let defaultSize: CGFloat = TenseigoSpace.s1 * 21 // tokens-only: 웹 Stamp 기본 크기 84(크기 토큰 눈금 밖)

  @State private var stamped = false
  /// 도장이 종이에 닿았는가 — delay 가 지난 순간. 진동은 이때(찍기 전에 울리지 않게)
  @State private var landed = false
  @Environment(\.tenseigo) private var ts

  /// `size` 는 한 변(pt, 가로로 긴 도장은 가로), `delay` 는 찍기 시작까지(ms — 웹과 같은 단위), `tilt` 는 기울기 덮어쓰기(deg)
  public init(stamp: TStampDefinition, size: CGFloat = TStamp.defaultSize, tone: TStampTone? = nil, animate: Bool = true, delay: Double = 0, tilt: Double? = nil, decorative: Bool = false, onComplete: (() -> Void)? = nil) {
    self.stamp = stamp
    self.size = size
    self.tone = tone
    self.animate = animate
    self.delay = TStampRules.safeDelay(delay)
    self.tilt = tilt.flatMap { $0.isFinite ? $0 : nil }
    self.decorative = decorative
    self.onComplete = onComplete
  }

  public var body: some View {
    let box = stamp.viewBox
    let scale = size / box.width
    let still = !animate
    let reduce = ts.reduceMotion
    let start = delay / 1000
    let look = TStampRules.look(stamped: stamped || still, reduceMotion: reduce)
    ZStack(alignment: .topLeading) {
      ForEach(Array(stamp.strokes.enumerated()), id: \.offset) { _, s in
        let drawn = stamped || still || reduce
        TStampRules.path(s.d, box: box, scale: scale)
          .trim(from: 0, to: drawn ? 1 : 0)
          .stroke(TStampRules.color(tone ?? stamp.tone, colors: ts.colors), style: StrokeStyle(lineWidth: TStampRules.lineWidth(s) * scale, lineCap: .round, lineJoin: .round))
          .animation(still || reduce ? nil : TenseigoEase.emphasized(s.duration / 1000).delay(start + s.delay / 1000), value: stamped)
          // 길이 0 인 둥근 끝은 점으로 보이므로 긋기 시작할 때까지 투명하게 — 시작 순간 바로 나타난다
          .opacity(drawn ? 1 : 0)
          .animation(still || reduce ? nil : TenseigoEase.standard(0).delay(start + s.delay / 1000), value: stamped)
      }
    }
    .frame(width: size, height: box.height * scale, alignment: .topLeading)
    // 투명도는 찍히는 순간 바로(웹 opacity instant) — 크기 · 기울기만 bouncy 로 내려앉는다. 가까운 .animation 이 앞 수식어를 가져간다
    .opacity(look.opacity)
    .animation(still ? nil : reduce ? TenseigoEase.standard(TenseigoDuration.base).delay(start) : TenseigoEase.standard(TenseigoDuration.instant).delay(start), value: stamped)
    .scaleEffect(look.scale)
    .rotationEffect(.degrees(tilt ?? stamp.tilt))
    .animation(still || reduce ? nil : ts.springs.bouncy.delay(start), value: stamped)
    .tenseigoHaptic(TStampRules.haptic(for: stamp), trigger: landed) { _, now in now }
    .modifier(StampReading(label: ts.messages.stamps[stamp.id] ?? stamp.label, decorative: decorative))
    .task {
      guard !still else {
        onComplete?()
        return
      }
      stamped = true
      // 찍히는 순간(delay 뒤)에 진동 — 늦춘 도장들이 등장하자마자 한꺼번에 울리지 않게
      try? await Task.sleep(for: .seconds(start))
      guard !Task.isCancelled else { return }
      landed = true
      let rest = reduce ? TenseigoDuration.base : stamp.duration
      try? await Task.sleep(for: .seconds(rest))
      if !Task.isCancelled { onComplete?() }
    }
  }
}

private struct StampReading: ViewModifier {
  let label: String
  let decorative: Bool

  func body(content: Content) -> some View {
    if decorative {
      content.accessibilityHidden(true)
    } else {
      content.accessibilityElement(children: .ignore).accessibilityLabel(label).accessibilityAddTraits(.isImage)
    }
  }
}

/// 화면과 테스트가 같이 쓰는 규칙
enum TStampRules {
  /// 찍기 전 크기 — 웹 Stamp 의 1.3배
  static let fromScale: CGFloat = 1.3 // tokens-only: 웹 Stamp 의 찍힘 시작 크기(토큰 없음)

  struct Look: Equatable {
    var scale: CGFloat
    var opacity: Double
  }

  /// 찍기 전 · 찍힘 — 동작 줄이기면 크기는 그대로 투명도만
  static func look(stamped: Bool, reduceMotion: Bool) -> Look {
    if stamped { return Look(scale: 1, opacity: 1) }
    return Look(scale: reduceMotion ? 1 : fromScale, opacity: 0)
  }

  /// 찍힐 때 진동 — 오답 표시(✓ check)는 오류, 나머지는 성공(계약 haptics). 색(tone)이 아니라 도장으로 가른다 — もうすこし 는 wrong 색이어도 성공
  /// 찍기 전 지연(초) — Task.sleep(for: .seconds(nan · inf)) 는 앱을 멈추므로 쓸 수 없는 값 · 음수는 0
  nonisolated static func safeDelay(_ d: Double) -> Double { d.isFinite ? Swift.max(0, d) : 0 }

  /// 오답 ✓ 도장의 id(생성기가 정한 값) — 그릴 때마다 자료를 찾지 않게 글자로 비교한다
  nonisolated static let checkID = "check"

  nonisolated static func haptic(for stamp: TStampDefinition) -> TenseigoHaptic {
    stamp.id == checkID ? .error : .success
  }

  static func lineWidth(_ s: TStampDefinition.Stroke) -> CGFloat {
    CGFloat(s.width ?? (s.fine ? TenseigoComponent.Stamp.strokeFine : TenseigoComponent.Stamp.stroke))
  }

  static func color(_ tone: TStampTone, colors c: TenseigoColors) -> Color {
    switch tone {
    case .correct: c.stampCorrect
    case .wrong: c.stampWrong
    case .accent: c.accentStrong
    case .text: c.text
    case .spring: c.seasonSpring
    case .summer: c.seasonSummer
    case .autumn: c.seasonAutumn
    case .winter: c.seasonWinter
    }
  }

  /// 100 좌표의 path 를 그릴 상자에 맞춘다 — 읽지 못하는 글자면 빈 모양(흔적은 남긴다)
  static func path(_ d: String, box: CGRect, scale: CGFloat) -> Path {
    let transform = CGAffineTransform(translationX: -box.minX, y: -box.minY).concatenating(CGAffineTransform(scaleX: scale, y: scale))
    guard let path = parsed(d) else {
      log.fault("도장 path 를 읽지 못했습니다")
      assertionFailure("TenseigoUI: 도장 path 를 읽지 못했습니다")
      return Path()
    }
    return path.applying(transform)
  }

  private static let log = Logger(subsystem: "TenseigoUI", category: "stamps")

  /// 도장 path — SVG path 문법 전체(SVGPathData). 모르는 글자 · 모자란 좌표면 nil
  nonisolated static func parse(_ d: String) -> Path? { SVGPathData.parse(d) }

  /// 읽은 path 를 d 글자로 기억한다 — 그릴 때마다(부모가 바뀔 때마다) 수십 KB 를 다시 읽지 않게. NSCache 는 여러 곳에서 같이 써도 된다
  nonisolated(unsafe) static let pathCache: NSCache<NSString, PathBox> = {
    let c = NSCache<NSString, PathBox>()
    c.countLimit = 1024 // tokens-only: 기억할 도장 획 수(내장 321획 + 사용자 도장)
    return c
  }()

  final class PathBox {
    let path: Path?
    init(_ path: Path?) { self.path = path }
  }

  nonisolated static func parsed(_ d: String) -> Path? {
    let key = d as NSString
    if let hit = pathCache.object(forKey: key) { return hit.path }
    let path = parse(d)
    pathCache.setObject(PathBox(path), forKey: key)
    return path
  }
}

extension TStampDefinition {
  /// 자료에서 id 로 꺼낸다 — 없으면 빈 도장(흔적은 남긴다)
  static func builtin(_ id: String) -> TStampDefinition {
    if let s = StampLibrary.all[id] { return s }
    StampLibrary.log.fault("내장 도장이 없습니다 — \(id, privacy: .public)")
    assertionFailure("TenseigoUI: 내장 도장이 없습니다 — \(id)")
    return TStampDefinition(id: id, label: "", strokes: [])
  }
}

/// 묶음에 든 stamps.json 을 처음 쓸 때 한 번 읽는다
enum StampLibrary {
  static let log = Logger(subsystem: "TenseigoUI", category: "stamps")

  static let all: [String: TStampDefinition] = {
    guard let url = Bundle.module.url(forResource: "stamps", withExtension: "json", subdirectory: "Icons"),
      let data = try? Data(contentsOf: url),
      let file = try? JSONDecoder().decode(File.self, from: data)
    else {
      log.fault("도장 자료(stamps.json)를 읽지 못했습니다")
      assertionFailure("TenseigoUI: 도장 자료(stamps.json)를 읽지 못했습니다")
      return [:]
    }
    return file.stamps.reduce(into: [:]) { out, pair in out[pair.key] = pair.value.definition(id: pair.key) }
  }()

  struct File: Decodable {
    let stamps: [String: Entry]
  }

  struct Entry: Decodable {
    let label: String
    let tone: String
    let tilt: Double
    let viewBox: [Double]
    let strokes: [StrokeEntry]

    func definition(id: String) -> TStampDefinition {
      // 조용히 바꾸지 않는다 — 자료가 이상하면 흔적을 남기고 기본값으로
      if viewBox.count != 4 { StampLibrary.log.fault("도장 viewBox 가 네 값이 아닙니다 — \(id, privacy: .public)") }
      let box = viewBox.count == 4 ? CGRect(x: viewBox[0], y: viewBox[1], width: viewBox[2], height: viewBox[3]) : TStampDefinition.canvas
      let knownTone = TStampTone(rawValue: tone)
      if knownTone == nil { StampLibrary.log.fault("도장 tone 을 모릅니다 — \(id, privacy: .public) \(tone, privacy: .public)") }
      return TStampDefinition(
        id: id, label: label,
        strokes: strokes.map { TStampDefinition.Stroke(d: $0.d, width: $0.width, fine: $0.fine ?? false, duration: $0.duration, delay: $0.delay) },
        tone: knownTone ?? .correct, tilt: tilt, viewBox: box
      )
    }
  }

  struct StrokeEntry: Decodable {
    let d: String
    let width: Double?
    let fine: Bool?
    let duration: Double
    let delay: Double
  }
}
