import SwiftUI

/// 한자 인 — 済(완료) · 検(검사필) · 初(처음) · 祝(축하) · 皆勤(개근) · 合格(합격) · 秀(아주 잘함). 원 · 네모 · 꽃 테두리에 붓으로 쓴 한자(글꼴 없이 path).
/// 1.3배에서 bouncy 로 찍히고 테두리 → 한자 획 순서로 그어진다(2.2초 이하). 동작 줄이기면 다 그려진 모양이 투명도로만. 찍히면 성공 진동.
public struct TSealStamp: View {
  /// 어떤 도장 — 테두리 모양은 정의에 들어 있다(済 初 合格 원 · 検 祝 皆勤 네모 · 秀 꽃)
  public enum Kind: Sendable, CaseIterable {
    case sumi, ken, hatsu, iwai, kaikin, goukaku, shu

    public var definition: TStampDefinition {
      switch self {
      case .sumi: .sumi
      case .ken: .ken
      case .hatsu: .hatsu
      case .iwai: .iwai
      case .kaikin: .kaikin
      case .goukaku: .goukaku
      case .shu: .shu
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
