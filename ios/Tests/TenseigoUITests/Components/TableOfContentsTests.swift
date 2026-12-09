import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct TableOfContentsTests {
  @Test func smallSectionsIndentOneMoreStep() {
    #expect(TTableOfContents.indent(level: 2) == TenseigoSpace.s3)
    #expect(TTableOfContents.indent(level: 3) == TenseigoSpace.s6)
    #expect(TTableOfContents.Item(id: "a", label: "인사").level == 2)
  }
}
