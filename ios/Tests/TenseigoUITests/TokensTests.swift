import SwiftUI
import Testing
import TenseigoUI

/// 토큰 빌드가 새로 내는 값이 모양대로 들어오는지 — 값 자체는 tokens/ 의 JSON 이 정본이라 범위만 본다
@Suite struct ComponentTokens {
  @Test func stateOpacitiesAreFractions() {
    for v in [TenseigoState.hover, TenseigoState.pressed, TenseigoState.disabled, TenseigoState.dimmed] { #expect(v > 0 && v < 1) }
  }

  @Test func sizesGrowWithStep() {
    #expect(TenseigoComponent.Button.heightSm < TenseigoComponent.Button.heightMd)
    #expect(TenseigoComponent.Button.heightMd < TenseigoComponent.Button.heightLg)
    #expect(TenseigoIcon.sizeSm < TenseigoIcon.sizeMd && TenseigoIcon.sizeMd < TenseigoIcon.sizeLg)
    #expect(TenseigoSize.touch >= 44)
  }

  @Test func densityTokensFollowDensity() {
    // 입력칸 높이는 글자 크기 묶음의 control 과 같은 값(textField.height 는 size.control 을 가리킨다)
    for d in TenseigoDensity.allCases { #expect(TenseigoComponent.TextField.height(d) == TenseigoTypeScale.resolve(d).control) }
  }

  // 부품 색이 의미 색과 모든 조합에서 같은지는 토큰 빌드가 확인한다 — 여기서는 후리가나 값이 글자 묶음에 들어왔는지만
  @Test func rubyMetricsArePresent() {
    for d in TenseigoDensity.allCases {
      let t = TenseigoTypeScale.resolve(d)
      #expect(t.rubyScale > 0 && t.rubyScale < 1)
      #expect(t.rubyGap >= 0 && t.rubyTop >= 0)
    }
  }

  @Test func hapticsNameUIKitFeedback() {
    for h in TenseigoHaptic.allCases { #expect(h.iosAPI.hasPrefix("UI")) }
  }

  @Test func fontFamiliesListNames() {
    #expect(TenseigoFontFamily.allCases.map(\.rawValue) == ["sans", "jp", "mono"])
    #expect(TenseigoFontFamily.allCases.allSatisfy { !$0.names.isEmpty })
  }
}
