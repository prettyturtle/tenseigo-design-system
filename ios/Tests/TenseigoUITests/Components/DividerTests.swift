import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct DividerTests {
  @Test func insetOnlyForHorizontal() {
    #expect(TDivider.leadingInset(orientation: .horizontal, inset: true) == TenseigoSpace.s4)
    #expect(TDivider.leadingInset(orientation: .horizontal, inset: false) == 0)
    // 세로에는 inset 이 없다
    #expect(TDivider.leadingInset(orientation: .vertical, inset: true) == 0)
  }
}
