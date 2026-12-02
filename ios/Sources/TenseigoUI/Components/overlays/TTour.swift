import SwiftUI

/// 투어가 비출 자리 이름 — 앱이 `extension TTourTarget { static let listen = TTourTarget("listen") }` 처럼 정하고, 대상에 `.tourAnchor(.listen)` 을 단다
public struct TTourTarget: Hashable, Sendable {
  public let id: String

  public init(_ id: String) {
    self.id = id
  }
}

/// 투어 단계 하나 — 대상이 없으면 카드가 화면 가운데에 뜬다
public struct TTourStep: Sendable {
  /// 카드를 대상의 아래 · 위 중 어디에 둘지(자리가 모자라면 뒤집힌다)
  public enum Placement: Sendable, CaseIterable {
    case bottom, top
  }

  public let target: TTourTarget?
  public let title: String
  public let body: String?
  public let placement: Placement

  public init(target: TTourTarget? = nil, title: String, body: String? = nil, placement: Placement = .bottom) {
    self.target = target
    self.title = title
    self.body = body
    self.placement = placement
  }
}

/// 투어를 닫는 까닭 — 마지막 확인 · 건너뛰기 · 읽기 프로그램의 닫기 몸짓(Esc)
public enum TTourCloseReason: Sendable, CaseIterable {
  case done, skip, escape
}

extension View {
  /// 투어가 비출 대상 — `.tTour` 를 단 화면 안 어디에 있어도 된다
  public func tourAnchor(_ target: TTourTarget) -> some View {
    anchorPreference(key: TourAnchorKey.self, value: .bounds) { [target: $0] }
  }

  /// 처음 쓰는 사람에게 화면의 요소를 하나씩 비춰 주는 안내(코치마크). 화면 맨 위(뿌리)에 단다 — 대상만 뚫린 막 위에 카드(「1/3」 · 제목 · 설명 · 건너뛰기 · 이전 · 다음)가 붙는다.
  /// 열림과 단계는 부모가 가진다(제어만). 막은 뒤 화면 누름을 막고, 대상은 누를 수 없다 — 비춰 보여 주기만. 단계가 바뀌면 뚫린 자리가 미끄러지고 카드가 새로 떠오른다(동작 줄이기면 바로 옮기고 투명도만).
  /// 마지막 확인 · 건너뛰기 · 닫기 몸짓이면 `onClose` — 부모가 `isPresented` 를 내린다.
  /// 화면 밖(스크롤 아래)에 있는 대상은 비추지 못한다 — 단계를 바꾸기 전에 앱이 ScrollViewReader 로 대상을 화면에 들인다(대상이 화면과 겹치지 않으면 카드는 가운데에 뜬다).
  public func tTour(
    isPresented: Binding<Bool>,
    step: Binding<Int>,
    steps: [TTourStep],
    prevLabel: String? = nil,
    nextLabel: String? = nil,
    doneLabel: String? = nil,
    skipLabel: String? = nil,
    onClose: @escaping (TTourCloseReason) -> Void
  ) -> some View {
    overlayPreferenceValue(TourAnchorKey.self) { anchors in
      GeometryReader { proxy in
        if isPresented.wrappedValue, !steps.isEmpty {
          TourSurface(
            steps: steps,
            step: step,
            anchors: anchors.mapValues { proxy[$0] },
            viewport: proxy.size,
            safe: proxy.safeAreaInsets,
            labels: TourLabels(prev: prevLabel, next: nextLabel, done: doneLabel, skip: skipLabel),
            onClose: onClose
          )
          .transition(.opacity.animation(TenseigoEase.standard(TenseigoDuration.base)))
        }
      }
      .ignoresSafeArea()
    }
  }
}

struct TourAnchorKey: PreferenceKey {
  static var defaultValue: [TTourTarget: Anchor<CGRect>] { [:] }
  static func reduce(value: inout [TTourTarget: Anchor<CGRect>], nextValue: () -> [TTourTarget: Anchor<CGRect>]) {
    value.merge(nextValue()) { $1 }
  }
}

private struct TourLabels {
  let prev: String?
  let next: String?
  let done: String?
  let skip: String?
}

private struct TourSurface: View {
  let steps: [TTourStep]
  @Binding var step: Int
  let anchors: [TTourTarget: CGRect]
  let viewport: CGSize
  /// 상태 표시줄 · 홈 표시줄 자리 — 카드가 그 밑으로 들어가지 않게
  let safe: EdgeInsets
  let labels: TourLabels
  let onClose: (TTourCloseReason) -> Void
  @State private var card: CGSize = .zero
  @AccessibilityFocusState private var nextFocused: Bool
  @Environment(\.tenseigo) private var ts

  var body: some View {
    let i = TTourRules.clamped(step, count: steps.count)
    let current = steps[i]
    let target = current.target.flatMap { anchors[$0] }
    let cardWidth = min(TenseigoComponent.Popover.maxWidth, viewport.width - TenseigoSpace.s6)
    let layout = TTourRules.layout(
      target: target, card: CGSize(width: cardWidth, height: card.height), viewport: viewport,
      placement: current.placement, pad: TenseigoSpace.s2, gap: TenseigoSpace.s2, margin: TenseigoSpace.s3, safe: safe
    )
    let slide: Animation? = ts.reduceMotion ? nil : TenseigoEase.standard(TenseigoDuration.base)
    ZStack(alignment: .topLeading) {
      // 막 — 뒤 화면 누름을 막고, 대상 자리만 둥글게 뚫는다
      ts.colors.scrim
        .mask {
          Rectangle()
            .overlay(alignment: .topLeading) {
              if let spot = layout.spot {
                RoundedRectangle(cornerRadius: TenseigoRadius.md)
                  .frame(width: spot.width, height: spot.height)
                  .offset(x: spot.minX, y: spot.minY)
                  .blendMode(.destinationOut)
              }
            }
            .compositingGroup()
        }
        .animation(slide, value: layout.spot)
        .contentShape(Rectangle())
        .onTapGesture {}
        .accessibilityHidden(true)
      cardView(i: i, current: current)
        .frame(width: cardWidth)
        .onGeometryChange(for: CGSize.self) { $0.size } action: { card = $0 }
        .offset(x: layout.card.x, y: layout.card.y)
        .opacity(card == .zero ? 0 : 1)
        .id(i)
        .transition(ts.reduceMotion ? .opacity : .opacity.combined(with: .scale(scale: TTourRules.enterScale)))
    }
    .frame(width: viewport.width, height: viewport.height, alignment: .topLeading)
    .animation(ts.reduceMotion ? TenseigoEase.standard(TenseigoDuration.fast) : ts.springs.snappy, value: i)
    .onAppear { nextFocused = true }
    .onChange(of: i) { nextFocused = true }
  }

  private func cardView(i: Int, current: TTourStep) -> some View {
    let ui = ts.messages.ui
    let last = i == steps.count - 1
    return VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
      HStack(spacing: TenseigoSpace.s2) {
        Text(TenseigoMessages.fill(ui.tourStep, ["n": i + 1, "total": steps.count]))
          .tenseigoText(ts.type.caption)
          .monospacedDigit()
          .foregroundStyle(ts.colors.textSubtle)
          .accessibilityLabel(TenseigoMessages.fill(ui.tourStepOf, ["n": i + 1, "total": steps.count]))
        Spacer(minLength: 0)
        if !last {
          TButton(labels.skip ?? ui.tourSkip, variant: .ghost, size: .sm) { onClose(.skip) }
        }
      }
      Text(current.title)
        .tenseigoText(ts.type.label, weight: .semibold)
        .accessibilityAddTraits(.isHeader)
      if let body = current.body {
        Text(body).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
      HStack(spacing: TenseigoSpace.s2) {
        Spacer(minLength: 0)
        if i > 0 {
          TButton(labels.prev ?? ui.tourPrev, variant: .secondary, size: .sm) { step = i - 1 }
        }
        TButton(last ? (labels.done ?? ui.ok) : (labels.next ?? ui.tourNext), size: .sm) {
          if last { onClose(.done) } else { step = i + 1 }
        }
        .accessibilityFocused($nextFocused)
      }
      .padding(.top, TenseigoSpace.s3)
    }
    .fixedSize(horizontal: false, vertical: true)
    .padding(TenseigoSpace.s4)
    .foregroundStyle(ts.colors.text)
    .background {
      RoundedRectangle(cornerRadius: TenseigoRadius.lg).fill(ts.colors.surfaceRaised)
        .shadow(color: .black.opacity(ts.elevation[1].opacity), radius: ts.elevation[1].blur / 2, y: ts.elevation[1].y)
    }
    .overlay { RoundedRectangle(cornerRadius: TenseigoRadius.lg).strokeBorder(ts.colors.border, lineWidth: 1) }
    .accessibilityElement(children: .contain)
    .accessibilityAddTraits(.isModal)
    .accessibilityAction(.escape) { onClose(.escape) }
    .onKeyPress(.escape) { onClose(.escape); return .handled }
  }
}

/// 화면과 테스트가 같이 쓰는 규칙 — 웹 tourLayout · placeFloating 을 그대로 옮겼다
enum TTourRules {
  /// 단계가 바뀔 때 카드가 떠오르는 시작 크기 — Popover 와 같다
  static let enterScale: CGFloat = 0.96 // tokens-only: 웹 Tour · Popover 의 떠오름 시작 크기

  struct Layout: Equatable {
    /// 뚫린 자리(대상을 pad 만큼 넓힘). 대상이 없으면 nil
    let spot: CGRect?
    /// 카드 왼쪽 위
    let card: CGPoint
    let placement: TTourStep.Placement
  }

  static func clamped(_ index: Int, count: Int) -> Int {
    min(max(0, index), max(0, count - 1))
  }

  static func layout(target: CGRect?, card: CGSize, viewport: CGSize, placement: TTourStep.Placement, pad: CGFloat, gap: CGFloat, margin: CGFloat, safe: EdgeInsets = EdgeInsets()) -> Layout {
    let center = {
      let x = max(margin, (viewport.width - card.width) / 2)
      let y = max(margin + safe.top, (viewport.height - card.height) / 2)
      return CGPoint(x: x.rounded(), y: y.rounded())
    }
    guard let target else { return Layout(spot: nil, card: center(), placement: placement) }
    let spot = target.insetBy(dx: -pad, dy: -pad)
    // 대상이 화면과 겹치지 않으면(스크롤 밖) 카드를 화면 가운데에 — 화면 밖 대상을 따라 카드까지 밖으로 나가지 않게
    guard spot.intersects(CGRect(origin: .zero, size: viewport)) else { return Layout(spot: spot, card: center(), placement: placement) }
    let p = place(anchor: spot, panel: card, viewport: viewport, placement: placement, gap: gap, margin: margin, safe: safe)
    return Layout(spot: spot, card: p.origin, placement: p.placement)
  }

  /// 원하는 쪽에 자리가 모자라고 반대쪽이 더 넓으면 뒤집고, 좌우 · 위아래를 화면 안(안전 영역 + margin)으로 당긴다(가운데 맞춤)
  static func place(anchor: CGRect, panel: CGSize, viewport: CGSize, placement: TTourStep.Placement, gap: CGFloat, margin: CGFloat, safe: EdgeInsets = EdgeInsets()) -> (origin: CGPoint, placement: TTourStep.Placement) {
    let topMargin = margin + safe.top
    let bottomMargin = margin + safe.bottom
    let below = viewport.height - anchor.maxY - gap - bottomMargin
    let above = anchor.minY - gap - topMargin
    var side = placement
    if side == .bottom && panel.height > below && above > below { side = .top }
    else if side == .top && panel.height > above && below > above { side = .bottom }
    let wanted = side == .bottom ? anchor.maxY + gap : anchor.minY - gap - panel.height
    let top = min(max(wanted, topMargin), max(topMargin, viewport.height - bottomMargin - panel.height))
    let raw = anchor.minX + (anchor.width - panel.width) / 2
    let left = min(max(raw, margin), max(margin, viewport.width - margin - panel.width))
    return (CGPoint(x: left.rounded(), y: top.rounded()), side)
  }
}
