import SwiftUI

/// 선생님 도장 — よくできました · たいへんよくできました · がんばりました · もうすこし. 꽃 · 동그라미 테두리 안에 손글씨 히라가나를 오른쪽 줄부터 세로로 쓴다.
/// 1.3배에서 bouncy 로 찍히고 테두리 → 글자 획 순서로 그어진다(2.2초 이하). 동작 줄이기면 다 그려진 모양이 투명도로만. 찍히면 성공 진동.
public struct TSchoolStamp: View {
  /// 어떤 도장 — もうすこし 는 꾸중이 아니라 격려라 차분한 먹색(stamp.wrong)
  public enum Kind: Sendable, CaseIterable {
    case yokudekimashita, taihenYokudekimashita, ganbarimashita, mousukoshi

    public var definition: TStampDefinition {
      switch self {
      case .yokudekimashita: .yokudekimashita
      case .taihenYokudekimashita: .taihenYokudekimashita
      case .ganbarimashita: .ganbarimashita
      case .mousukoshi: .mousukoshi
      }
    }
  }

  private let kind: Kind
  private let size: CGFloat
  private let tone: TStampTone?
  private let animate: Bool
  private let delay: Double
  private let tilt: Double?
  private let decorative: Bool
  private let onComplete: (() -> Void)?

  /// `delay` 는 찍기 시작까지(ms), `tilt` 는 기울기 덮어쓰기(deg), `decorative` 는 옆 글자가 같은 뜻일 때
  public init(kind: Kind, size: CGFloat = TStamp.defaultSize, tone: TStampTone? = nil, animate: Bool = true, delay: Double = 0, tilt: Double? = nil, decorative: Bool = false, onComplete: (() -> Void)? = nil) {
    self.kind = kind
    self.size = size
    self.tone = tone
    self.animate = animate
    self.delay = delay
    self.tilt = tilt
    self.decorative = decorative
    self.onComplete = onComplete
  }

  public var body: some View {
    TStamp(stamp: kind.definition, size: size, tone: tone, animate: animate, delay: delay, tilt: tilt, decorative: decorative, onComplete: onComplete)
  }
}
