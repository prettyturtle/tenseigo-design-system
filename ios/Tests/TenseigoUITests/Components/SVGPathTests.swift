import SwiftUI
import Testing
@testable import TenseigoUI

/// SVG path 문법 — 상대 · 이어쓰기 · 붙은 숫자 · 대칭 제어점 · 호
@Suite struct SVGPathTests {
  typealias P = CGPoint

  private func elements(_ d: String) -> [String]? {
    guard let p = SVGPathData.parse(d) else { return nil }
    var out: [String] = []
    p.forEach { e in
      switch e {
      case .move(let a): out.append("M\(a.x),\(a.y)")
      case .line(let a): out.append("L\(a.x),\(a.y)")
      case .quadCurve(let a, let c): out.append("Q\(c.x),\(c.y) \(a.x),\(a.y)")
      case .curve(let a, let c1, let c2): out.append("C\(c1.x),\(c1.y) \(c2.x),\(c2.y) \(a.x),\(a.y)")
      case .closeSubpath: out.append("Z")
      }
    }
    return out
  }

  @Test func implicitRepeatsAndRelative() {
    // M 뒤 좌표 묶음은 L, m 뒤는 l
    #expect(elements("M10 10 20 20 30 30") == ["M10.0,10.0", "L20.0,20.0", "L30.0,30.0"])
    #expect(elements("m10 10 5 5 5 5") == ["M10.0,10.0", "L15.0,15.0", "L20.0,20.0"])
    #expect(elements("M10 10 L20 20 30 30") == ["M10.0,10.0", "L20.0,20.0", "L30.0,30.0"])
    #expect(elements("M0 0h10v5H2V1z") == ["M0.0,0.0", "L10.0,0.0", "L10.0,5.0", "L2.0,5.0", "L2.0,1.0", "Z"])
    #expect(elements("M1 1l2 2zl1 1") == ["M1.0,1.0", "L3.0,3.0", "Z", "L2.0,2.0"])
  }

  @Test func packedNumbers() {
    // 붙은 음수 · 두 번째 점 · 지수
    #expect(elements("M1-2l.5.5") == ["M1.0,-2.0", "L1.5,-1.5"])
    // Path 는 좌표를 Float 로 담으므로 2 진수로 딱 떨어지는 값으로 본다
    #expect(elements("M1e1-5E-1") == ["M10.0,-0.5"])
    #expect(elements("M 1 , 2 L+3,4") == ["M1.0,2.0", "L3.0,4.0"])
  }

  @Test func smoothCurvesReflectTheLastControl() {
    #expect(elements("M0 0C0 10 10 10 10 0S20 -10 20 0") == ["M0.0,0.0", "C0.0,10.0 10.0,10.0 10.0,0.0", "C10.0,-10.0 20.0,-10.0 20.0,0.0"])
    // 앞이 곡선이 아니면 첫 제어점은 현재 점
    #expect(elements("M0 0s10 10 20 0") == ["M0.0,0.0", "C0.0,0.0 10.0,10.0 20.0,0.0"])
    #expect(elements("M0 0Q5 10 10 0t10 0") == ["M0.0,0.0", "Q5.0,10.0 10.0,0.0", "Q15.0,-10.0 20.0,0.0"])
  }

  @Test func arcsBecomeCurvesEndingOnTheTarget() throws {
    let quarter = try #require(SVGPathData.parse("M0 0a10 10 0 0110 10"))
    #expect(quarter.currentPoint == P(x: 10, y: 10))
    #expect(abs(quarter.boundingRect.width - 10) < 0.01 && abs(quarter.boundingRect.height - 10) < 0.01)
    // 반원 · 큰 호 깃발
    let half = try #require(SVGPathData.parse("M0 0A5 5 0 1 0 10 0"))
    #expect(half.currentPoint == P(x: 10, y: 0) && abs(half.boundingRect.height - 5) < 0.01)
    // 반지름 0 은 직선
    #expect(elements("M0 0A0 5 0 0 1 4 4") == ["M0.0,0.0", "L4.0,4.0"])
  }

  @Test func rejectsBrokenData() {
    for d in ["", "   ", "M10", "L1 2", "10 10", "M0 0 X1 2", "M0 0z 3 4", "M0 0C1 2 3 4", "M0 0A1 1 0 2 1 3 3", "M0 0 L. 1"] {
      #expect(SVGPathData.parse(d) == nil, "\(d)")
    }
  }
}
