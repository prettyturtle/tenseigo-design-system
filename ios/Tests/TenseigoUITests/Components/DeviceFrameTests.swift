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
}
