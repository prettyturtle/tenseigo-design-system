import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct TourTests {
  let viewport = CGSize(width: 390, height: 844)
  let card = CGSize(width: 320, height: 160)

  @Test func noTargetCentersTheCard() {
    let l = TTourRules.layout(target: nil, card: card, viewport: viewport, placement: .bottom, pad: 8, gap: 8, margin: 12)
    #expect(l.spot == nil && l.card == CGPoint(x: 35, y: 342))
  }

  @Test func spotWidensTargetAndCardSitsBelow() {
    let target = CGRect(x: 300, y: 100, width: 44, height: 44)
    let l = TTourRules.layout(target: target, card: card, viewport: viewport, placement: .bottom, pad: 8, gap: 8, margin: 12)
    #expect(l.spot == CGRect(x: 292, y: 92, width: 60, height: 60))
    // 아래(뚫린 자리 끝 152 + 간격 8), 좌우는 화면 안으로 당김(390 − 12 − 320)
    #expect(l.card == CGPoint(x: 58, y: 160) && l.placement == .bottom)
  }

  @Test func flipsUpWhenBelowIsShort() {
    let target = CGRect(x: 100, y: 760, width: 44, height: 44)
    let l = TTourRules.layout(target: target, card: card, viewport: viewport, placement: .bottom, pad: 8, gap: 8, margin: 12)
    #expect(l.placement == .top && l.card.y == 752 - 8 - 160)
  }

  @Test func stepTextsComeFromTheDictionary() {
    let ui = TenseigoMessages.builtin(.ko).ui
    #expect(TenseigoMessages.fill(ui.tourStep, ["n": 1, "total": 3]) == "1/3")
    #expect(TenseigoMessages.fill(ui.tourStepOf, ["n": 1, "total": 3]) == "3단계 중 1단계")
    #expect(ui.tourSkip == "건너뛰기" && ui.ok == "확인")
    #expect(TTourRules.clamped(7, count: 3) == 2)
  }
}

@Suite struct TourOffscreen {
  let viewport = CGSize(width: 390, height: 844)
  let card = CGSize(width: 320, height: 160)

  /// 대상이 화면 밖(스크롤 아래)이면 카드는 가운데 — 대상을 따라 밖으로 나가지 않는다
  @Test func offscreenTargetCentersTheCard() {
    let below = TTourRules.layout(target: CGRect(x: 100, y: 1200, width: 44, height: 44), card: card, viewport: viewport, placement: .bottom, pad: 8, gap: 8, margin: 12)
    #expect(below.card == CGPoint(x: 35, y: 342))
    let above = TTourRules.layout(target: CGRect(x: 100, y: -300, width: 44, height: 44), card: card, viewport: viewport, placement: .top, pad: 8, gap: 8, margin: 12)
    #expect(above.card == CGPoint(x: 35, y: 342))
  }

  /// 화면에 걸친 대상이라도 카드는 위아래 화면 안(안전 영역 + margin)으로 당긴다
  @Test func cardIsPulledInsideVertically() {
    // 대상이 위 가장자리에 걸쳐 위로 열면 위가 모자라 — 뒤집지 못해도 화면 안
    let tall = CGSize(width: 320, height: 900)
    let l = TTourRules.layout(target: CGRect(x: 100, y: 400, width: 44, height: 44), card: tall, viewport: viewport, placement: .bottom, pad: 8, gap: 8, margin: 12)
    #expect(l.card.y >= 12)
    // 상태 표시줄(59) · 홈 표시줄(34) 자리를 피한다
    let safe = EdgeInsets(top: 59, leading: 0, bottom: 34, trailing: 0)
    let top = TTourRules.layout(target: CGRect(x: 100, y: 10, width: 44, height: 20), card: card, viewport: viewport, placement: .top, pad: 8, gap: 8, margin: 12, safe: safe)
    #expect(top.card.y >= 59 + 12)
    let bottom = TTourRules.layout(target: CGRect(x: 100, y: 820, width: 44, height: 20), card: card, viewport: viewport, placement: .bottom, pad: 8, gap: 8, margin: 12, safe: safe)
    #expect(bottom.card.y + card.height <= 844 - 34 - 12)
  }
}

@Suite struct TourLargeText {
  /// 카드 최대 높이 — 화면에서 안전 영역과 위아래 margin 을 뺀 만큼(넘치면 글 칸이 구른다)
  @Test func cardIsCappedInsideTheScreen() {
    let safe = EdgeInsets(top: 59, leading: 0, bottom: 34, trailing: 0)
    #expect(TTourRules.maxCardHeight(viewport: CGSize(width: 390, height: 844), margin: 12, safe: safe) == CGFloat(844 - 59 - 34 - 24))
    #expect(TTourRules.maxCardHeight(viewport: CGSize(width: 390, height: 20), margin: 12, safe: safe) == 0)
  }

  /// 카드 높이 — 내용이 들어가면 내용 높이 그대로(상한까지 늘지 않는다), 넘치면 상한
  @Test func cardHugsContentUntilTheCap() {
    #expect(TTourRules.cardHeight(content: 180, proposal: 844, max: 727) == 180)
    #expect(TTourRules.cardHeight(content: 180, proposal: nil, max: 727) == 180)
    #expect(TTourRules.cardHeight(content: 1200, proposal: 844, max: 727) == 727)
    #expect(TTourRules.cardHeight(content: 1200, proposal: 500, max: 727) == 500)
    #expect(TTourRules.cappedProposal(nil, max: 727) == 727)
  }
}
