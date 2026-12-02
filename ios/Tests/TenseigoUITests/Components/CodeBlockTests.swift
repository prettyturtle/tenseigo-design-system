import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct CodeBlockTests {
  @Test func plainLinesKeepEmptyLines() {
    let lines = TCodeBlock.plainLines("a\n\nb")
    #expect(lines.count == 3)
    #expect(lines[0] == [TCodeBlock.Token("a")] && lines[1].isEmpty && lines[2] == [TCodeBlock.Token("b")])
  }

  @Test func lineNumbersAlignToTheWidestNumber() {
    #expect(TCodeBlock.lineNumber(0, of: 9) == "1")
    #expect(TCodeBlock.lineNumber(0, of: 12) == " 1")
    #expect(TCodeBlock.lineNumber(11, of: 12) == "12")
    #expect(TCodeBlock.lineNumber(4, of: 120) == "  5")
  }
}

@Suite struct CodeBlockFollow {
  /// 기록 따라가기는 끝의 followTail 줄만 그린다 — 줄 번호는 원래 자리 그대로
  @Test func followDrawsOnlyTheTail() {
    #expect(TCodeBlock.firstShown(count: 10, follow: true) == 0)
    #expect(TCodeBlock.firstShown(count: TCodeBlock.followTail + 50, follow: true) == 50)
    #expect(TCodeBlock.firstShown(count: TCodeBlock.followTail + 50, follow: false) == 0)
  }

  /// 줄 나눔은 한 번 — 색 없는 줄도 같은 나눔에서
  @Test func plainLinesComeFromTheRawSplit() {
    let raw = TCodeBlock.rawLines("a\n\nb")
    #expect(raw == ["a", "", "b"])
    #expect(TCodeBlock.plainLines(raw) == TCodeBlock.plainLines("a\n\nb"))
  }
}
