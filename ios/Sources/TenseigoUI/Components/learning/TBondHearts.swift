import SwiftUI

/// 인연 하트 — 인연이 깊어지면 새 하트가 bouncy 스프링으로 안에서부터 차오르고 고리가 한 번 퍼진다(성공 진동). 빈 하트는 선만.
/// 동작 줄이기면 채움이 투명도로 나타나고 고리가 없다. 값이 바뀌는 순간은 부모(인연 화면)가 알린다 — 하트는 그림.
public struct TBondHearts: View {
  /// 16 · 24
  public enum Size: Sendable, CaseIterable {
    case sm, md
  }

  private let value: Int
  private let max: Int
  private let size: Size
  private let label: String?
  /// 방금 채운 하트 — 고리가 한 번 퍼진다
  @State private var popped: Set<Int> = []
  @Environment(\.tenseigo) private var ts

  /// `label` 은 읽는 이름 앞부분(기본 「인연」) → 「인연 3/5」
  public init(value: Int, max: Int = 5, size: Size = .md, label: String? = nil) {
    self.value = value
    self.max = max
    self.size = size
    self.label = label
  }

  nonisolated static func side(_ size: Size) -> CGFloat {
    size == .sm ? TenseigoComponent.BondHearts.sizeSm : TenseigoComponent.BondHearts.sizeMd
  }

  /// 새로 채운 하트 번호들 — 줄어든 것은 없다
  nonisolated static func newlyFilled(from old: Int, to new: Int) -> [Int] {
    new > old ? Array(old..<new) : []
  }

  public var body: some View {
    let n = Swift.max(0, Swift.min(max, value))
    let side = Self.side(size)
    HStack(spacing: size == .sm ? TenseigoSpace.s1 / 2 : TenseigoSpace.s1) {
      ForEach(0..<Swift.max(max, 0), id: \.self) { i in
        let on = i < n
        ZStack {
          HeartShape().fill(ts.colors.accent)
            .scaleEffect(ts.reduceMotion || on ? 1 : 0)
            .opacity(on ? 1 : 0)
            .animation(ts.reduceMotion ? TenseigoEase.standard(TenseigoDuration.base) : ts.springs.bouncy, value: on)
          HeartShape().stroke(on ? ts.colors.accent : ts.colors.textSubtle, style: StrokeStyle(lineWidth: side * TBondHeartsStyle.stroke / 24, lineJoin: .round))
          if popped.contains(i), !ts.reduceMotion {
            Circle().strokeBorder(ts.colors.accent, lineWidth: TBondHeartsStyle.ring)
              .padding(-TenseigoSpace.s2)
              .keyframeAnimator(initialValue: RingPose(), repeating: false) { view, pose in
                view.scaleEffect(pose.scale).opacity(pose.opacity)
              } keyframes: { _ in
                KeyframeTrack(\.scale) { CubicKeyframe(TBondHeartsStyle.ringTo, duration: TenseigoDuration.slow * 1.5) }
                KeyframeTrack(\.opacity) { CubicKeyframe(0, duration: TenseigoDuration.slow * 1.5) }
              }
              // 고리 뷰의 수명에 묶는다 — 뷰가 사라지면 같이 취소되어 다시 찬 하트의 새 고리를 지우지 않는다
              .task {
                try? await Task.sleep(for: .seconds(TenseigoDuration.slow * 1.5))
                guard !Task.isCancelled else { return }
                popped.remove(i)
              }
          }
        }
        .frame(width: side, height: side)
      }
    }
    .onChange(of: n) { old, new in
      // 줄어들면 고리를 모두 지운다(웹 setPopped([])) — 다시 차면 새 고리로 처음부터
      if new < old { popped.removeAll() } else { popped.formUnion(Self.newlyFilled(from: old, to: new)) }
    }
    .tenseigoHaptic(.success, trigger: n) { old, new in new > old }
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(TenseigoMessages.fill(ts.messages.learn.ofMax, ["label": label ?? ts.messages.learn.bond, "n": n, "max": max]))
    .accessibilityAddTraits(.isImage)
  }
}

private struct RingPose {
  var scale: CGFloat = TBondHeartsStyle.ringFrom
  var opacity: Double = 1
}

/// 하트 원본 경로(24 × 24, 웹 HEART_PATH 의 호를 곡선으로 옮김) — 세 플랫폼 공용 모양
struct HeartShape: Shape {
  nonisolated func path(in rect: CGRect) -> Path {
    var p = Path()
    p.move(to: CGPoint(x: 12, y: 20.2))
    p.addCurve(to: CGPoint(x: 4.4, y: 9.9), control1: CGPoint(x: 12, y: 20.2), control2: CGPoint(x: 4.4, y: 15.6))
    p.addCurve(to: CGPoint(x: 7.3054, y: 5.985), control1: CGPoint(x: 4.4636, y: 8.119), control2: CGPoint(x: 5.6192, y: 6.5619))
    p.addCurve(to: CGPoint(x: 12, y: 7.3), control1: CGPoint(x: 8.9916, y: 5.4082), control2: CGPoint(x: 10.8588, y: 5.9312))
    p.addCurve(to: CGPoint(x: 16.6946, y: 5.985), control1: CGPoint(x: 13.1412, y: 5.9312), control2: CGPoint(x: 15.0084, y: 5.4082))
    p.addCurve(to: CGPoint(x: 19.6, y: 9.9), control1: CGPoint(x: 18.3808, y: 6.5619), control2: CGPoint(x: 19.5364, y: 8.119))
    p.addCurve(to: CGPoint(x: 12, y: 20.2), control1: CGPoint(x: 19.6, y: 15.6), control2: CGPoint(x: 12, y: 20.2))
    p.closeSubpath()
    return p.applying(CGAffineTransform(a: rect.width / 24, b: 0, c: 0, d: rect.height / 24, tx: rect.minX, ty: rect.minY))
  }
}

/// 하트 값 — 웹과 같다(토큰 없음)
enum TBondHeartsStyle {
  static let stroke: CGFloat = 1.8 // tokens-only: 웹 BondHearts 선 굵기(24 좌표)
  static let ring: CGFloat = 2 // tokens-only: 웹 BondHearts 고리 border-2
  static let ringFrom: CGFloat = 0.4 // tokens-only: 웹 BondHearts 고리 시작 크기
  static let ringTo: CGFloat = 1.3 // tokens-only: 웹 BondHearts 고리 끝 크기
}
