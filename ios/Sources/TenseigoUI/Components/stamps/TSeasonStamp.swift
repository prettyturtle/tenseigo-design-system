import SwiftUI

/// 계절 도장 — 봄 벚꽃 · 여름 불꽃놀이 · 가을 단풍 · 겨울 눈 결정. 계절 이벤트를 끝냈을 때 · 스탬프 랠리 칸에 쓴다.
/// 기본 색은 그 계절의 고정색이라 넷을 나란히 둬도 각자 제 색 — `tone: .accent` 면 지금 계절 포인트를 따른다. 찍힘 움직임 · 진동은 TStamp 와 같다.
public struct TSeasonStamp: View {
  /// 어떤 계절
  public enum Kind: Sendable, CaseIterable {
    case sakura, hanabi, momiji, yuki

    public var definition: TStampDefinition {
      switch self {
      case .sakura: .sakura
      case .hanabi: .hanabi
      case .momiji: .momiji
      case .yuki: .yuki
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
