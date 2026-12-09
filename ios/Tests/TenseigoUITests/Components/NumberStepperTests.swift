import Testing
@testable import TenseigoUI

@Suite struct NumberStepper {
  @Test func placesFromStepLikeTheWeb() {
    #expect([1, 0.5, 0.25, 0.1, 2].map(TNumberStepper.places) == [0, 1, 2, 1, 0])
  }

  @Test func clampRoundsToTheStepAndRange() {
    #expect(TNumberStepper.clamp(0.1 + 0.2, step: 0.1, min: 0, max: 1) == 0.3)
    #expect(TNumberStepper.clamp(31, step: 1, min: 1, max: 30) == 30)
    #expect(TNumberStepper.clamp(0, step: 1, min: 1, max: 30) == 1)
    #expect(TNumberStepper.fixed(2.5, 1) == "2.5" && TNumberStepper.fixed(3, 0) == "3")
  }

  @Test func widthFromTokens() {
    #expect(TenseigoComponent.Stepper.width == 128)
  }
}

@Suite struct NumberStepperExtremes {
  /// 지수 표기로 적히는 아주 작은 걸음도 자리 수를 바로 센다(1e-5 → "1e-05" 가 아니라 5자리)
  @Test func placesCountsTinyStepsWithoutExponentText() {
    #expect(TNumberStepper.places(1e-5) == 5)
    #expect(TNumberStepper.places(0.3) == 1)
    #expect(TNumberStepper.places(0.125) == 3)
    #expect(TNumberStepper.places(.infinity) == 0)
  }

  /// 정수 값으로 바꿀 때 무한대 · 아주 큰 값에서도 앱이 죽지 않는다
  @Test func intConversionClamps() {
    #expect(TNumberStepper.int(2.5) == 3)
    #expect(TNumberStepper.int(.infinity) == Int(Int.clampLimit))
    #expect(TNumberStepper.int(-1e20) == -Int(Int.clampLimit))
    #expect(TNumberStepper.int(.nan) == 0)
    #expect(TNumberStepper.clamp(1e20, step: 1, min: 0, max: 99) == 99)
  }
}
