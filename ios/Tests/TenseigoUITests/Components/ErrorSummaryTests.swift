import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct ErrorSummaryTests {
  @Test func headingCountsTheFieldsUnlessGiven() {
    let template = TenseigoMessages.builtin(.ko).ui.errorSummaryTitle
    #expect(TErrorSummary<String>.heading(template, count: 2, title: nil) == "2개 항목을 확인해 주세요")
    #expect(TErrorSummary<String>.heading(template, count: 2, title: "고칠 곳") == "고칠 곳")
  }
}
