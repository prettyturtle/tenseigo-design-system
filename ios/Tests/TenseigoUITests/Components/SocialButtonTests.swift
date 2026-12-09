import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct SocialButtonTests {
  @Test func colorsAreTheCompaniesFixedValues() {
    let kakao = TSocialButton.colors(.kakao)
    #expect(kakao.bg == TenseigoComponent.SocialButton.kakaoBg && kakao.fg == TenseigoComponent.SocialButton.kakaoFg && kakao.border == nil)
    let google = TSocialButton.colors(.google)
    #expect(google.bg == TenseigoComponent.SocialButton.googleBg && google.fg == TenseigoComponent.SocialButton.googleFg && google.border == TenseigoComponent.SocialButton.googleBorder)
  }

  @Test func sizesAreButtonHeightsWithRadiusMdAndMediumWeight() {
    let type = TenseigoTypeScale.resolve(.app)
    let all = TSocialButton.Size.allCases.map { TSocialButton.metrics($0, type: type) }
    #expect(all.map(\.height) == [40, 52])
    #expect(all.map(\.paddingX) == [TenseigoSpace.s4, TenseigoSpace.s6])
    #expect(all.allSatisfy { $0.radius == TenseigoRadius.md && $0.weight == .medium })
    #expect(all.map(\.text.size) == [type.label.size, type.body.size])
  }

  @Test func kakaoSymbolKeepsItsRatioCentered() {
    // 20 × 20 상자 — 높이(15)에 맞춰 늘이고 가로 가운데
    let bounds = KakaoSymbol().path(in: CGRect(x: 0, y: 0, width: 20, height: 20)).boundingRect
    #expect(bounds.minY >= 0 && bounds.maxY <= 20 && bounds.minX >= 0 && bounds.maxX <= 20)
    #expect(abs(bounds.midX - 10) < 0.1)
    // 비율을 지킨 채 상자를 거의 채운다(그린 부분은 13 × 13, 상자는 13 × 15)
    #expect(bounds.width > 16 && bounds.height > 16)
  }
}
