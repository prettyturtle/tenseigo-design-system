import SwiftUI

/// 기다림 표시 — 옅은 고리 위 짧은 호가 0.7초에 한 바퀴씩 돈다. 얼마나 남았는지 알면 Progress, 내용 모양을 알면 TSkeleton 을 쓴다.
/// 동작 줄이기에서는 돌지 않고 투명도만 숨 쉰다.
public struct TSpinner: View {
  /// 16 · 24 · 40pt — 크기는 고정이라 옆 글자에 맞추려면 부모가 고른다
  public enum Size: Sendable, CaseIterable {
    case sm, md, lg
  }

  /// current 는 둘레 글자색(버튼 안), accent 는 강조, muted 는 흐린 글자색
  public enum Tone: Sendable, CaseIterable {
    case current, accent, muted
  }

  private let size: Size
  private let tone: Tone
  private let label: String?
  private let decorative: Bool
  @Environment(\.tenseigo) private var ts

  /// `label` 을 주지 않으면 화면 언어의 「불러오는 중」. 옆에 같은 뜻의 글자가 있으면 `decorative` 로 숨긴다
  public init(size: Size = .md, tone: Tone = .accent, label: String? = nil, decorative: Bool = false) {
    self.size = size
    self.tone = tone
    self.label = label
    self.decorative = decorative
  }

  /// 상자 한 변과 선 굵기 — 선은 상자 안쪽에 그린다(웹 r = (상자 − 굵기) / 2)
  nonisolated static func metrics(_ size: Size) -> (side: CGFloat, stroke: CGFloat) {
    switch size {
    case .sm: (TenseigoIcon.sizeSm, 2) // tokens-only: 웹 Spinner 의 선 굵기(토큰 없음)
    case .md: (TenseigoSpace.s6, 2.5) // tokens-only: 웹 Spinner 의 선 굵기(토큰 없음)
    case .lg: (TenseigoSpace.s10, 3.5) // tokens-only: 웹 Spinner 의 선 굵기(토큰 없음)
    }
  }

  /// 옅은 고리는 글자색의 이 비율, 도는 호는 둘레의 이만큼 — 웹 strokeOpacity · strokeDasharray 와 같다
  nonisolated static let trackOpacity = 0.18 // tokens-only: 웹 Spinner 의 옅은 고리 투명도(토큰 없음)
  nonisolated static let arcLength: CGFloat = 0.28 // tokens-only: 웹 Spinner 의 호 길이(둘레 비율)
  /// 동작 줄이기의 숨쉬기 바닥 — 웹 opacity [1, 0.35, 1]
  nonisolated static let reducedFloor = 0.35 // tokens-only: 웹 Spinner 의 동작 줄이기 숨쉬기 값

  /// 색 — nil 이면 둘레 글자색을 그대로 쓴다
  nonisolated static func color(_ tone: Tone, in colors: TenseigoColors) -> Color? {
    switch tone {
    case .current: nil
    case .accent: colors.accentStrong
    case .muted: colors.textMuted
    }
  }

  public var body: some View {
    let m = Self.metrics(size)
    let ring = ZStack {
      Circle().inset(by: m.stroke / 2).stroke(.foreground.opacity(Self.trackOpacity), lineWidth: m.stroke)
      Circle().inset(by: m.stroke / 2).trim(from: 0, to: Self.arcLength)
        .stroke(.foreground, style: StrokeStyle(lineWidth: m.stroke, lineCap: .round))
    }
    .frame(width: m.side, height: m.side)
    .modifier(SpinnerMotion(reduceMotion: ts.reduceMotion))
    let colored = Group {
      if let c = Self.color(tone, in: ts.colors) { ring.foregroundStyle(c) } else { ring }
    }
    if decorative {
      colored.accessibilityHidden(true)
    } else {
      // 16pt 고리라도 읽기 요소의 칸은 최소 44(TProgress 와 같은 규칙)
      colored.modifier(ProgressSemantics(label: label ?? ts.messages.ui.loading))
    }
  }
}

/// 돌기 — 동작 줄이기면 돌지 않고 숨쉬기
private struct SpinnerMotion: ViewModifier {
  let reduceMotion: Bool

  func body(content: Content) -> some View {
    if reduceMotion {
      // 1 → 0.35 → 1 을 1.4초에 — 단계마다 deliberate 로
      content.phaseAnimator([1, TSpinner.reducedFloor]) { view, opacity in
        view.opacity(opacity)
      } animation: { _ in
        TenseigoEase.standard(TenseigoDuration.deliberate)
      }
    } else {
      // 회전만은 곡선 없이 일정한 속도 — 직선 구간 키프레임을 되풀이한다(계약 platform.notes)
      content.keyframeAnimator(initialValue: Angle.zero, repeating: true) { view, angle in
        view.rotationEffect(angle)
      } keyframes: { _ in
        LinearKeyframe(Angle.degrees(360), duration: TenseigoDuration.deliberate)
      }
    }
  }
}
