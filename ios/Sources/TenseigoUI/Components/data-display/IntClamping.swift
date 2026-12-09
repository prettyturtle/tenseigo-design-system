extension Int {
  /// 시각 · 금액 계산 결과를 정수로 — 그냥 `Int(...)` 는 무한대 · NaN · Int 범위 밖에서 앱을 죽인다.
  /// NaN 은 0, 나머지는 ±9e15(Double 이 정수를 정확히 담는 범위 안)로 자른다
  init(clampingFinite value: Double) {
    guard !value.isNaN else {
      self = 0
      return
    }
    self = Int(Swift.min(Swift.max(value, -Self.clampLimit), Self.clampLimit))
  }

  static let clampLimit: Double = 9e15 // tokens-only: 정수 변환 상한(2^53 아래)
}
