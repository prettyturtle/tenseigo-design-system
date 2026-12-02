import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct LightboxTests {
  @Test func swipeIntentMatchesTheWeb() {
    let w: CGFloat = 400, h: CGFloat = 600
    // 아래로 1/4 넘게 · 빠르게 튕기면 닫기, 위로는 닫지 않는다
    #expect(TLightboxRules.swipeIntent(dx: 10, dy: 160, vx: 0, vy: 0, width: w, height: h) == .close)
    #expect(TLightboxRules.swipeIntent(dx: 0, dy: 40, vx: 0, vy: 700, width: w, height: h) == .close)
    #expect(TLightboxRules.swipeIntent(dx: 0, dy: -300, vx: 0, vy: -900, width: w, height: h) == nil)
    #expect(TLightboxRules.swipeIntent(dx: 0, dy: 100, vx: 0, vy: 0, width: w, height: h) == nil)
    // 왼쪽 = 다음 · 오른쪽 = 이전, 폭의 1/5 또는 튕김
    #expect(TLightboxRules.swipeIntent(dx: -90, dy: 0, vx: 0, vy: 0, width: w, height: h) == .next)
    #expect(TLightboxRules.swipeIntent(dx: 90, dy: 10, vx: 0, vy: 0, width: w, height: h) == .prev)
    #expect(TLightboxRules.swipeIntent(dx: -20, dy: 0, vx: -700, vy: 0, width: w, height: h) == .next)
    #expect(TLightboxRules.swipeIntent(dx: 40, dy: 0, vx: 0, vy: 0, width: w, height: h) == nil)
  }

  @Test func dragLocksToOneDirection() {
    #expect(TLightboxRules.follow(translation: CGSize(width: 10, height: 80), many: true) == CGSize(width: 0, height: 80))
    // 위로는 따라오지 않는다
    #expect(TLightboxRules.follow(translation: CGSize(width: 5, height: -80), many: true) == .zero)
    #expect(TLightboxRules.follow(translation: CGSize(width: -60, height: 10), many: true) == CGSize(width: -60, height: 0))
    // 한 장이면 옆으로 끌리지 않는다
    #expect(TLightboxRules.follow(translation: CGSize(width: -60, height: 10), many: false) == .zero)
  }

  @Test func pagingWrapsAround() {
    #expect(TLightboxRules.wrapped(5, count: 5) == 0 && TLightboxRules.wrapped(-1, count: 5) == 4 && TLightboxRules.wrapped(2, count: 5) == 2)
    #expect(TLightboxRules.clamped(9, count: 3) == 2)
  }

  @Test func announcesPositionAndAlt() {
    let ui = TenseigoMessages.builtin(.ko).ui
    let images = [TLightboxImage(src: "a", alt: "사쿠라"), TLightboxImage(src: "b", alt: "다이치")]
    #expect(TLightboxRules.announcement(index: 1, images: images, template: ui.lightboxPosition) == "2개 중 2번째 이미지 다이치")
    #expect(TLightboxRules.announcement(index: 0, images: [images[0]], template: ui.lightboxPosition) == "사쿠라")
    // 그림이 빠져 자리가 없으면 읽을 것이 없다 — 앱이 죽지 않게
    #expect(TLightboxRules.announcement(index: 3, images: images, template: ui.lightboxPosition) == "")
    #expect(TLightboxRules.announcement(index: 0, images: [], template: ui.lightboxPosition) == "")
    #expect(TenseigoMessages.fill(ui.lightboxCount, ["n": 2, "total": 5]) == "2 / 5")
  }

  @Test func openAndCloseLook() {
    #expect(TLightboxRules.look(shown: true, closing: false, reduceMotion: false) == .init(backdrop: 1, content: 1, scale: 1))
    #expect(TLightboxRules.look(shown: false, closing: false, reduceMotion: false).scale == 0.96)
    #expect(TLightboxRules.look(shown: false, closing: true, reduceMotion: false).scale == 0.97)
    // 동작 줄이기면 크기는 그대로, 투명도만
    #expect(TLightboxRules.look(shown: false, closing: true, reduceMotion: true) == .init(backdrop: 0, content: 0, scale: 1))
  }
}
