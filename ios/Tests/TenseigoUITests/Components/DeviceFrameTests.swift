import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct DeviceFrameTests {
  @Test func phoneWidthsAndRatios() {
    #expect(TDeviceFrameSize.allCases.map { TDeviceFrameSize.phone($0).width } == [320, 390, 768])
    #expect(abs(TDeviceFrameSize.phone(.md).aspect - 320.0 / 568) < 0.0001)
    #expect(TDeviceFrameSize.phone(.lg).aspect == 768.0 / 1024)
    #expect(TDeviceFrameSize.allCases.map(TDeviceFrameSize.browserWidth) == [640, 768, 1024])
  }

  @Test func safeAreaImitation() {
    #expect(TDeviceFrameSize.safeInsets(true) == (32, 24))
    #expect(TDeviceFrameSize.safeInsets(false) == (0, 0))
  }

  @Test func realisticProportions() {
    let r = TDeviceFrameRealistic.self
    #expect(r.outerW == 440)
    #expect(r.bodyH == 906)
    // 화면 폭이 size 의 폭이 되게 — md 390 → 전체 390 × 440 / 402
    #expect(abs(r.outerWidth(screen: 390) - 390 * 440.0 / 402) < 0.0001)
    // 칸이 넓으면 최대 폭, 1pt = 1 이면 화면 874 + 둘레 32
    #expect(r.size(proposed: 1000, maxWidth: 440, screenHeight: nil) == CGSize(width: 440, height: 906))
    // 칸이 좁으면 모든 치수가 같은 비율로 — 반 폭이면 높이도 반
    #expect(r.size(proposed: 220, maxWidth: 440, screenHeight: nil) == CGSize(width: 220, height: 453))
    // 제안이 없으면 최대 폭
    #expect(r.size(proposed: nil, maxWidth: 440, screenHeight: nil).width == 440)
    // height 를 주면 화면 높이는 그 값, 둘레만 비율로
    #expect(r.size(proposed: 220, maxWidth: 440, screenHeight: 300) == CGSize(width: 220, height: 316))
  }

  @Test func realisticOnlyForPhoneSmallAndMedium() {
    let r = TDeviceFrameRealistic.self
    #expect(r.applies(device: .phone, variant: .realistic, size: .sm))
    #expect(r.applies(device: .phone, variant: .realistic, size: .md))
    #expect(!r.applies(device: .phone, variant: .realistic, size: .lg))
    #expect(!r.applies(device: .browser, variant: .realistic, size: .md))
    #expect(!r.applies(device: .phone, variant: .default, size: .md))
  }

  @Test func sideButtonsFollowBodyHeight() {
    let r = TDeviceFrameRealistic.self
    // 1pt = 1 이면 pt 그대로, 화면을 height 로 줄여 몸체가 반이 되면 자리 · 길이도 반
    #expect(r.buttonSpan(top: 150, length: 52, bodyHeight: 906) == (150, 52))
    #expect(r.buttonSpan(top: 560, length: 60, bodyHeight: 453) == (280, 30))
  }

  @Test func metalGrainFollowsCss135Degrees() {
    // 정사각형이면 대각선과 같다
    let square = TDeviceFrameRealistic.diagonal135(CGSize(width: 100, height: 100))
    #expect(square.start == .topLeading && square.end == .bottomTrailing)
    // 세로로 긴 몸체에서는 45° 축이라 대각선보다 바깥에서 시작한다
    let body = TDeviceFrameRealistic.diagonal135(CGSize(width: 434, height: 906))
    #expect(body.start.x < 0 && abs(body.start.y - (0.5 - 1340.0 / 3624)) < 0.0001)
    #expect(abs(body.start.x + body.end.x - 1) < 0.0001)
  }
}
