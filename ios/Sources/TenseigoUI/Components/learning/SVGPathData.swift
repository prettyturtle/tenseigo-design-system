import SwiftUI

/// SVG path 의 d 글을 SwiftUI Path 로 읽는다 — 도장(stamps.json)과 따라 쓰기 획(KanjiVG 등 부르는 쪽 자료)이 같이 쓴다.
/// SVG 1.1 문법 전체: M L H V C S Q T A Z 의 절대 · 상대(소문자), 명령 없이 이어지는 좌표 묶음(M 뒤는 L), `1.5.5` · `1-2` 처럼 붙은 숫자, 지수.
/// 읽지 못하는 글자 · 모자란 좌표 · 빈 글이면 nil
enum SVGPathData {
  nonisolated static func parse(_ d: String) -> Path? {
    var scanner = Scanner(Array(d.utf8))
    var path = Path()
    var current = CGPoint.zero
    var start = CGPoint.zero
    // S · T 의 첫 제어점은 바로 앞 C · S(또는 Q · T)의 마지막 제어점을 현재 점에 대칭한 것
    var lastCubic: CGPoint?
    var lastQuad: CGPoint?
    var command: UInt8?
    var first = true

    scanner.skipSpace()
    // 빈 글 · 빈칸만은 그릴 것이 없다 — 읽지 못한 것으로(생성기 readablePath 와 같다)
    guard !scanner.atEnd else { return nil }
    while !scanner.atEnd {
      if let c = scanner.command() {
        command = c
      } else if command == nil || command == UInt8(ascii: "Z") || command == UInt8(ascii: "z") {
        // 명령 없이 숫자로 시작하거나 Z 뒤에 숫자가 오면 문법 오류
        return nil
      }
      guard let c = command else { return nil }
      // 경로는 M · m 으로 시작해야 한다
      if first, c != UInt8(ascii: "M"), c != UInt8(ascii: "m") { return nil }
      first = false
      let relative = c >= UInt8(ascii: "a")
      let base = relative ? current : .zero
      func point() -> CGPoint? {
        guard let x = scanner.number(), let y = scanner.number() else { return nil }
        return CGPoint(x: base.x + x, y: base.y + y)
      }
      var cubic: CGPoint?
      var quad: CGPoint?
      switch c | 0x20 {
      case UInt8(ascii: "m"):
        guard let p = point() else { return nil }
        path.move(to: p)
        current = p
        start = p
        // 뒤따르는 좌표 묶음은 L · l
        command = relative ? UInt8(ascii: "l") : UInt8(ascii: "L")
      case UInt8(ascii: "l"):
        guard let p = point() else { return nil }
        path.addLine(to: p)
        current = p
      case UInt8(ascii: "h"):
        guard let x = scanner.number() else { return nil }
        current = CGPoint(x: base.x + x, y: current.y)
        path.addLine(to: current)
      case UInt8(ascii: "v"):
        guard let y = scanner.number() else { return nil }
        current = CGPoint(x: current.x, y: (relative ? current.y : 0) + y)
        path.addLine(to: current)
      case UInt8(ascii: "c"):
        guard let c1 = point(), let c2 = point(), let p = point() else { return nil }
        path.addCurve(to: p, control1: c1, control2: c2)
        cubic = c2
        current = p
      case UInt8(ascii: "s"):
        let c1 = lastCubic.map { reflect($0, about: current) } ?? current
        guard let c2 = point(), let p = point() else { return nil }
        path.addCurve(to: p, control1: c1, control2: c2)
        cubic = c2
        current = p
      case UInt8(ascii: "q"):
        guard let q = point(), let p = point() else { return nil }
        path.addQuadCurve(to: p, control: q)
        quad = q
        current = p
      case UInt8(ascii: "t"):
        let q = lastQuad.map { reflect($0, about: current) } ?? current
        guard let p = point() else { return nil }
        path.addQuadCurve(to: p, control: q)
        quad = q
        current = p
      case UInt8(ascii: "a"):
        guard let rx = scanner.number(), let ry = scanner.number(), let angle = scanner.number(),
          let large = scanner.flag(), let sweep = scanner.flag(), let p = point()
        else { return nil }
        arc(&path, from: current, to: p, rx: rx, ry: ry, angle: angle, large: large, sweep: sweep)
        current = p
      case UInt8(ascii: "z"):
        path.closeSubpath()
        current = start
      default:
        return nil
      }
      lastCubic = cubic
      lastQuad = quad
      scanner.skipSeparator()
    }
    return path
  }

  /// 첫 M · m 의 점 — 뒤가 깨져 있어도 읽는다(따라 쓰기의 시작 동그라미)
  nonisolated static func start(_ d: String) -> CGPoint? {
    var scanner = Scanner(Array(d.utf8))
    scanner.skipSpace()
    guard let c = scanner.command(), c | 0x20 == UInt8(ascii: "m"), let x = scanner.number(), let y = scanner.number() else { return nil }
    return CGPoint(x: x, y: y)
  }

  private nonisolated static func reflect(_ p: CGPoint, about c: CGPoint) -> CGPoint {
    CGPoint(x: 2 * c.x - p.x, y: 2 * c.y - p.y)
  }

  /// 타원 호를 3차 곡선 조각(90° 이하씩)으로 — SVG 1.1 부록 F.6 의 끝점 → 중심 변환
  private nonisolated static func arc(_ path: inout Path, from p0: CGPoint, to p1: CGPoint, rx: CGFloat, ry: CGFloat, angle: CGFloat, large: Bool, sweep: Bool) {
    var rx = abs(rx), ry = abs(ry)
    if p0 == p1 { return }
    if rx == 0 || ry == 0 {
      path.addLine(to: p1)
      return
    }
    let phi = angle * .pi / 180
    let (cosP, sinP) = (cos(phi), sin(phi))
    let dx = (p0.x - p1.x) / 2, dy = (p0.y - p1.y) / 2
    let x1 = cosP * dx + sinP * dy
    let y1 = -sinP * dx + cosP * dy
    // 반지름이 모자라면 키운다
    let lambda = (x1 * x1) / (rx * rx) + (y1 * y1) / (ry * ry)
    if lambda > 1 {
      rx *= lambda.squareRoot()
      ry *= lambda.squareRoot()
    }
    let num = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1
    let den = rx * rx * y1 * y1 + ry * ry * x1 * x1
    var k = den == 0 ? 0 : (max(0, num) / den).squareRoot()
    if large == sweep { k = -k }
    let cx1 = k * rx * y1 / ry
    let cy1 = -k * ry * x1 / rx
    let cx = cosP * cx1 - sinP * cy1 + (p0.x + p1.x) / 2
    let cy = sinP * cx1 + cosP * cy1 + (p0.y + p1.y) / 2
    func angleOf(_ ux: CGFloat, _ uy: CGFloat, _ vx: CGFloat, _ vy: CGFloat) -> CGFloat {
      atan2(ux * vy - uy * vx, ux * vx + uy * vy)
    }
    let theta1 = angleOf(1, 0, (x1 - cx1) / rx, (y1 - cy1) / ry)
    var delta = angleOf((x1 - cx1) / rx, (y1 - cy1) / ry, (-x1 - cx1) / rx, (-y1 - cy1) / ry)
    if !sweep, delta > 0 { delta -= 2 * .pi }
    if sweep, delta < 0 { delta += 2 * .pi }
    let pieces = max(1, Int((abs(delta) / (.pi / 2)).rounded(.up)))
    let step = delta / CGFloat(pieces)
    let t = 4 / 3 * tan(step / 4)
    func on(_ a: CGFloat) -> CGPoint {
      CGPoint(x: cx + rx * cos(a) * cosP - ry * sin(a) * sinP, y: cy + rx * cos(a) * sinP + ry * sin(a) * cosP)
    }
    func slope(_ a: CGFloat) -> CGPoint {
      CGPoint(x: -rx * sin(a) * cosP - ry * cos(a) * sinP, y: -rx * sin(a) * sinP + ry * cos(a) * cosP)
    }
    var a = theta1
    for i in 0..<pieces {
      let b = a + step
      let (pa, pb, da, db) = (on(a), on(b), slope(a), slope(b))
      // 마지막 조각은 반올림 오차 없이 정확한 끝점으로
      let end = i == pieces - 1 ? p1 : pb
      path.addCurve(to: end, control1: CGPoint(x: pa.x + t * da.x, y: pa.y + t * da.y), control2: CGPoint(x: pb.x - t * db.x, y: pb.y - t * db.y))
      a = b
    }
  }

  /// 바이트 단위로 훑는다 — d 글은 ASCII 만 쓴다
  private struct Scanner {
    let bytes: [UInt8]
    var i = 0

    init(_ bytes: [UInt8]) { self.bytes = bytes }

    var atEnd: Bool { i >= bytes.count }

    private static func isSpace(_ b: UInt8) -> Bool { b == 0x20 || b == 0x09 || b == 0x0A || b == 0x0D || b == 0x0C }
    private static func isDigit(_ b: UInt8) -> Bool { b >= 0x30 && b <= 0x39 }

    mutating func skipSpace() {
      while i < bytes.count, Self.isSpace(bytes[i]) { i += 1 }
    }

    /// 빈칸, 쉼표 하나, 다시 빈칸
    mutating func skipSeparator() {
      skipSpace()
      if i < bytes.count, bytes[i] == UInt8(ascii: ",") { i += 1 }
      skipSpace()
    }

    mutating func command() -> UInt8? {
      guard i < bytes.count, "MmLlHhVvCcSsQqTtAaZz".utf8.contains(bytes[i]) else { return nil }
      defer { i += 1 }
      return bytes[i]
    }

    /// 숫자 하나 — 부호, 정수부, 소수부(점은 하나만), 지수. 다음 부호 · 두 번째 점에서 끊는다
    mutating func number() -> CGFloat? {
      skipSeparator()
      let from = i
      if i < bytes.count, bytes[i] == UInt8(ascii: "+") || bytes[i] == UInt8(ascii: "-") { i += 1 }
      var digits = 0
      while i < bytes.count, Self.isDigit(bytes[i]) { i += 1; digits += 1 }
      if i < bytes.count, bytes[i] == UInt8(ascii: ".") {
        i += 1
        while i < bytes.count, Self.isDigit(bytes[i]) { i += 1; digits += 1 }
      }
      guard digits > 0 else { i = from; return nil }
      if i < bytes.count, bytes[i] == UInt8(ascii: "e") || bytes[i] == UInt8(ascii: "E") {
        var j = i + 1
        if j < bytes.count, bytes[j] == UInt8(ascii: "+") || bytes[j] == UInt8(ascii: "-") { j += 1 }
        let expFrom = j
        while j < bytes.count, Self.isDigit(bytes[j]) { j += 1 }
        if j > expFrom { i = j }
      }
      guard let text = String(bytes: bytes[from..<i], encoding: .ascii), let v = Double(text), v.isFinite else { i = from; return nil }
      return CGFloat(v)
    }

    /// 호의 0 · 1 깃발 — 빈칸 없이 붙여 쓸 수 있다(`a1 1 0 01 5 5`)
    mutating func flag() -> Bool? {
      skipSeparator()
      guard i < bytes.count, bytes[i] == UInt8(ascii: "0") || bytes[i] == UInt8(ascii: "1") else { return nil }
      defer { i += 1 }
      return bytes[i] == UInt8(ascii: "1")
    }
  }
}
