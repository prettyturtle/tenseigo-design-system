import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct Carousel {
  typealias C = TCarousel<EmptyView>

  @Test func peekLeavesRoomForTheNextSlide() {
    #expect(C.slideWidth(360, peek: true, count: 3) == 360 - TenseigoSpace.s8)
    #expect(C.slideWidth(360, peek: false, count: 3) == 360)
    // 장이 하나면 꽉 채운다
    #expect(C.slideWidth(360, peek: true, count: 1) == 360)
  }

  @Test func keysStopAtTheEnds() {
    #expect(C.keyTarget(.rightArrow, active: 1, count: 3) == 2)
    #expect(C.keyTarget(.rightArrow, active: 2, count: 3) == 2)
    #expect(C.keyTarget(.leftArrow, active: 0, count: 3) == 0)
    #expect(C.keyTarget(.home, active: 2, count: 3) == 0 && C.keyTarget(.end, active: 0, count: 3) == 2)
    #expect(C.keyTarget(.upArrow, active: 0, count: 3) == nil && C.keyTarget(.end, active: 0, count: 0) == nil)
    #expect(C.clamp(9, count: 3) == 2 && C.clamp(-1, count: 3) == 0)
  }

  @Test func autoplayWrapsAndPausesForPeople() {
    #expect(C.nextRotating(2, count: 3) == 0 && C.nextRotating(0, count: 3) == 1)
    #expect(!C.canRotate(nil, count: 3, reduceMotion: false))
    #expect(!C.canRotate(.seconds(5), count: 1, reduceMotion: false))
    // 동작 줄이기면 돌지 않고 멈춤 단추도 없다
    #expect(!C.canRotate(.seconds(5), count: 3, reduceMotion: true))
    #expect(C.rotating(.seconds(5), count: 3, reduceMotion: false, paused: false, hovering: false, voiceOver: false))
    #expect(!C.rotating(.seconds(5), count: 3, reduceMotion: false, paused: true, hovering: false, voiceOver: false))
    #expect(!C.rotating(.seconds(5), count: 3, reduceMotion: false, paused: false, hovering: true, voiceOver: false))
    #expect(!C.rotating(.seconds(5), count: 3, reduceMotion: false, paused: false, hovering: false, voiceOver: true))
  }

  @Test func slidesReadAsNumberOfTotal() {
    #expect(TenseigoMessages.fill(TenseigoMessages.builtin(.ko).ui.carouselSlide, ["n": 1, "total": 5]) == "1/5")
  }
}

@Suite struct CarouselFocus {
  /// 키보드 포커스가 장 묶음에 있으면 자동 재생이 멈춘다(웹 focus-within)
  @Test func focusPausesAutoplay() {
    #expect(TCarousel<EmptyView>.rotating(.seconds(5), count: 3, reduceMotion: false, paused: false, hovering: false, voiceOver: false, focused: false))
    #expect(!TCarousel<EmptyView>.rotating(.seconds(5), count: 3, reduceMotion: false, paused: false, hovering: false, voiceOver: false, focused: true))
  }
}
