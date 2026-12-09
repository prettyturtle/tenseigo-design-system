import Foundation
import Testing
@testable import TenseigoUI

// 조각 수 · 빠르기 · 크기는 웹 overlays/particles.ts 와 같은 표
@Suite struct SeasonParticles {
  @Test func countScalesWithAreaLikeTheWeb() {
    #expect(TSeasonParticles.count(width: 390, height: 844, density: .normal) == 20)
    #expect(TSeasonParticles.count(width: 390, height: 844, density: .sparse) == 10)
    #expect(TSeasonParticles.count(width: 390, height: 844, density: .dense) == 39)
    #expect(TSeasonParticles.count(width: 2000, height: 2000, density: .dense) == 80)
    #expect(TSeasonParticles.count(width: 10, height: 10, density: .normal) == 1)
    #expect(TSeasonParticles.count(width: 0, height: 100, density: .normal) == 0)
  }

  @Test func sameSeedAndTimeDrawTheSamePicture() {
    let a = TSeasonParticles.bits(count: 20, season: .spring, width: 390, height: 300, time: 1234.5, seed: 7)
    let b = TSeasonParticles.bits(count: 20, season: .spring, width: 390, height: 300, time: 1234.5, seed: 7)
    let c = TSeasonParticles.bits(count: 20, season: .spring, width: 390, height: 300, time: 1234.5, seed: 8)
    #expect(a == b)
    #expect(a != c)
  }

  @Test(arguments: TenseigoSeason.allCases)
  func bitsStayAroundTheBox(_ season: TenseigoSeason) {
    for t in stride(from: 0.0, through: 600, by: 37.3) {
      for p in TSeasonParticles.bits(count: 30, season: season, width: 320, height: 200, time: t, seed: 3) {
        let out = p.size * 2
        #expect(p.x >= -out - 1e-6 && p.x <= 320 + out + 1e-6)
        #expect(p.y >= -out - 1e-6 && p.y <= 200 + out + 1e-6)
        #expect(p.alpha >= 0.5 && p.alpha <= 0.9)
      }
    }
  }

  @Test func fallingMovesDownOverTime() {
    let a = TSeasonParticles.bits(count: 1, season: .autumn, width: 300, height: 2000, time: 10, seed: 1)[0]
    let b = TSeasonParticles.bits(count: 1, season: .autumn, width: 300, height: 2000, time: 10.1, seed: 1)[0]
    #expect(b.y > a.y)
  }

  @Test func sizesAndSpeedsPerSeason() {
    #expect(TSeasonParticles.size(.winter, 0) == 1.4 && TSeasonParticles.size(.autumn, 1) == 14)
    #expect(TSeasonParticles.fall(.summer).vy == -6...6 && TSeasonParticles.fall(.autumn).sway == 24)
  }

  @Test func seededRandomIsInUnitRange() {
    var r = SeededRandom(seed: 42)
    for _ in 0..<1000 {
      let v = r.next()
      #expect(v >= 0 && v < 1)
    }
  }
}
